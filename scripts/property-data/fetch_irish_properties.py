#!/usr/bin/env python3
"""
Irish Property Dataset Builder
================================
PPR-first architecture:
  1. Load the Property Price Register (PPR) CSV into a local SQLite database.
     Only rows that include an Eircode are kept — the Eircode is our primary key.

  2. For each unique Eircode in the DB, query the Daft sold-listings API directly
     using that Eircode. This returns exact property details (bedrooms, BER, etc.)
     and listing/sold prices for each sale event Daft knows about.

  3. Each Daft listing is matched to the corresponding PPR transaction (same Eircode,
     closest sale date within a configurable tolerance window).

  4. Export a nested JSON file: one object per property, with a "transactions" array
     containing every known sale, enriched with both PPR and Daft data where available.

Usage
-----
  # Step 1 — load PPR (download PPR-ALL.csv from propertypriceregister.ie first)
  python fetch_irish_properties.py --load-ppr PPR-ALL.csv

  # Step 2 — enrich with Daft (resumable; picks up where it left off)
  python fetch_irish_properties.py --fetch-daft

  # Step 3 — export nested JSON
  python fetch_irish_properties.py --export

  # Do all three steps in one go
  python fetch_irish_properties.py --load-ppr PPR-ALL.csv --fetch-daft --export

  # Limit Daft fetching to N eircodes (useful for testing)
  python fetch_irish_properties.py --fetch-daft --limit 50

  # Re-query eircodes that previously returned no Daft results
  python fetch_irish_properties.py --fetch-daft --retry-empty

  # Custom DB / output paths
  python fetch_irish_properties.py --db my.db --output my_properties.json ...

Requirements: Python 3.7+, no third-party packages needed.
"""

import argparse
import csv
import gzip
import io
import json
import os
import re
import sqlite3
import sys
import time
from datetime import datetime, timedelta
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

# ---------------------------------------------------------------------------
# CONFIGURATION
# ---------------------------------------------------------------------------

DAFT_URL = (
    "https://gateway.daft.ie/api/v2/ads/listings"
    "?&mediaSizes=size720x480&mediaSizes=size72x52"
)

DAFT_HEADERS = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-IE,en;q=0.9",
    "Accept-Encoding": "gzip, deflate",
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Origin": "https://www.daft.ie",
    "Referer": "https://www.daft.ie/sold-properties/ireland",
    "brand": "daft",
    "platform": "web",
    "Connection": "keep-alive",
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-site",
}

PPR_CSV_URL = (
    "https://www.propertypriceregister.ie/website/npsra/pprweb.nsf/"
    "Downloads/$File/PPR-ALL.csv"
)

DEFAULT_DB     = "irish_properties.db"
DEFAULT_OUTPUT = "irish_properties.json"

DATE_TOLERANCE_DAYS = 90


# ---------------------------------------------------------------------------
# DATABASE SETUP
# ---------------------------------------------------------------------------

SCHEMA = """
CREATE TABLE IF NOT EXISTS properties (
    eircode          TEXT PRIMARY KEY,
    address          TEXT,   -- best address string known (from PPR or Daft)
    county           TEXT,
    -- Daft-enriched fields (populated during --fetch-daft)
    property_type    TEXT,
    num_bedrooms     TEXT,
    num_bathrooms    TEXT,
    property_size    TEXT,
    year_built       TEXT,
    ber_rating       TEXT,
    ber_code         TEXT,
    ber_epi          TEXT,
    -- Coordinates (populated during --enrich-coords)
    lat              REAL,
    lon              REAL,
    -- Daft query state
    daft_status      TEXT DEFAULT 'pending'
                         CHECK(daft_status IN ('pending','done','empty','error')),
    daft_queried_at  TEXT,
    -- Eircode.ie coordinate query state
    coords_status    TEXT DEFAULT 'pending'
                         CHECK(coords_status IN ('pending','done','empty','error')),
    coords_queried_at TEXT
);

CREATE TABLE IF NOT EXISTS transactions (
    id                     INTEGER PRIMARY KEY AUTOINCREMENT,
    eircode                TEXT NOT NULL REFERENCES properties(eircode),
    -- PPR data (authoritative)
    ppr_sale_date          TEXT,
    ppr_sold_price         REAL,
    ppr_not_full_mkt_price TEXT,
    ppr_vat_exclusive      TEXT,
    ppr_description        TEXT,
    ppr_size_description   TEXT,
    ppr_address            TEXT,
    -- Daft data (may be null if no matching listing found)
    daft_id                TEXT UNIQUE,
    daft_url               TEXT,
    daft_title             TEXT,
    listing_price          REAL,
    daft_sold_price        REAL,
    daft_sold_date         TEXT,
    agent_name             TEXT,
    agent_branch           TEXT,
    agent_licence          TEXT
);

CREATE INDEX IF NOT EXISTS idx_tx_eircode   ON transactions(eircode);
CREATE INDEX IF NOT EXISTS idx_tx_daft_id   ON transactions(daft_id);
CREATE INDEX IF NOT EXISTS idx_prop_coords  ON properties(coords_status);
CREATE INDEX IF NOT EXISTS idx_prop_daft    ON properties(daft_status);
"""


def open_db(path):
    con = sqlite3.connect(path)
    con.row_factory = sqlite3.Row
    con.executescript(SCHEMA)
    con.commit()
    return con


# ---------------------------------------------------------------------------
# HELPERS
# ---------------------------------------------------------------------------

def _norm_eircode(ec):
    return re.sub(r"\s+", "", (ec or "").strip()).upper()


def _parse_date(s):
    for fmt in ("%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime((s or "").strip(), fmt)
        except ValueError:
            continue
    return None


def _parse_price(s):
    cleaned = re.sub(r"[^\d.]", "", s or "")
    try:
        return float(cleaned)
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# PPR LOADER
# ---------------------------------------------------------------------------

PPR_CSV_URL = (
    "https://www.propertypriceregister.ie/website/npsra/pprweb.nsf/"
    "Downloads/$File/PPR-ALL.csv"
)


def download_ppr(dest_path):
    """Stream-download the PPR CSV to dest_path. Shows progress."""
    print(f"  Downloading PPR from {PPR_CSV_URL}")
    print(f"  Saving to: {dest_path}")
    req = Request(PPR_CSV_URL, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urlopen(req, timeout=120) as resp:
            total = int(resp.headers.get("Content-Length") or 0)
            written = 0
            with open(dest_path, "wb") as f:
                while True:
                    chunk = resp.read(1 << 16)  # 64 KB
                    if not chunk:
                        break
                    f.write(chunk)
                    written += len(chunk)
                    if total:
                        pct = written / total * 100
                        print(f"  {written/1e6:.1f} MB / {total/1e6:.1f} MB  ({pct:.0f}%)", end="\r")
        print(f"  Downloaded {written/1e6:.1f} MB                    ")
        return dest_path
    except (HTTPError, URLError) as exc:
        print(f"  ERROR downloading PPR: {exc}", file=sys.stderr)
        return None


def load_ppr(con, csv_path):
    """
    Parse the PPR CSV and insert rows that have an Eircode into the DB.
    Properties table gets one row per unique eircode.
    Transactions table gets one row per PPR sale.
    Skips rows already present (safe to re-run).
    """
    print(f"  Loading PPR from: {csv_path}")

    rows = None
    for enc in ("utf-8-sig", "latin-1", "utf-8"):
        try:
            with open(csv_path, encoding=enc, newline="") as f:
                reader = csv.DictReader(f)
                rows = [{k.strip(): v.strip() for k, v in row.items()} for row in reader]
            print(f"  {len(rows):,} rows read (encoding: {enc})")
            break
        except (UnicodeDecodeError, KeyError):
            continue

    if rows is None:
        print("  ERROR: could not parse PPR file.", file=sys.stderr)
        return 0, 0

    inserted_props = 0
    inserted_tx    = 0
    skipped        = 0
    cur = con.cursor()

    for row in rows:
        eircode = _norm_eircode(row.get("Eircode", ""))
        if not eircode:
            skipped += 1
            continue

        address = row.get("Address", "").strip()
        county  = row.get("County", "").strip()

        # Upsert property (ignore if already exists)
        cur.execute(
            """
            INSERT OR IGNORE INTO properties (eircode, address, county)
            VALUES (?, ?, ?)
            """,
            (eircode, address, county),
        )
        if cur.rowcount:
            inserted_props += 1

        sold_price = _parse_price(row.get("Price (\u20ac)", ""))

        cur.execute(
            """
            INSERT OR IGNORE INTO transactions
                (eircode, ppr_sale_date, ppr_sold_price,
                 ppr_not_full_mkt_price, ppr_vat_exclusive,
                 ppr_description, ppr_size_description, ppr_address)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                eircode,
                row.get("Date of Sale (dd/mm/yyyy)", "").strip(),
                sold_price,
                row.get("Not Full Market Price", "").strip(),
                row.get("VAT Exclusive", "").strip(),
                row.get("Description of Property", "").strip(),
                row.get("Property Size Description", "").strip(),
                address,
            ),
        )
        if cur.rowcount:
            inserted_tx += 1

    con.commit()
    print(f"  Inserted: {inserted_props:,} properties, {inserted_tx:,} transactions")
    print(f"  Skipped (no eircode): {skipped:,}")
    return inserted_props, inserted_tx


# ---------------------------------------------------------------------------
# DAFT FETCHER (eircode-keyed)
# ---------------------------------------------------------------------------

def _post_json(url, payload, headers, timeout=30):
    data = json.dumps(payload).encode("utf-8")
    req = Request(url, data=data, headers=headers, method="POST")
    try:
        with urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
            if resp.headers.get("Content-Encoding") == "gzip":
                raw = gzip.decompress(raw)
            return json.loads(raw)
    except (HTTPError, URLError) as exc:
        print(f"    WARNING  HTTP error: {exc}", file=sys.stderr)
        return None
    except json.JSONDecodeError as exc:
        print(f"    WARNING  JSON parse error: {exc}", file=sys.stderr)
        return None


def fetch_daft_by_eircode(eircode, page_from=0, page_size=20):
    payload = {
        "section": "residential-sold",
        "filters": [], "andFilters": [], "ranges": [],
        "paging": {"from": str(page_from), "pageSize": str(page_size)},
        "geoFilter": {
            "geoSearchType": "POINT_AND_EIRCODE",
            "lat": None,
            "lon": None,
            "eircode": eircode,
            "rad": 500,
        },
        "terms": "",
    }
    return _post_json(DAFT_URL, payload, DAFT_HEADERS)


def fetch_all_daft_for_eircode(eircode):
    """Paginate through all Daft sold listings for a given eircode."""
    listings = {}
    page_from = 0
    page_size = 20
    total = None

    while True:
        resp = fetch_daft_by_eircode(eircode, page_from, page_size)
        if resp is None:
            return None  # network/server error — caller marks as 'error'

        if total is None:
            total = resp.get("totalAds", 0)

        batch = resp.get("listings", [])
        if not batch:
            break

        for item in batch:
            lst = item.get("listing", {})
            ad_id = lst.get("adId") or str(lst.get("id", ""))
            if ad_id:
                listings[ad_id] = lst

        page_from += page_size
        if total is not None and page_from >= total:
            break

    return list(listings.values())


# ---------------------------------------------------------------------------
# MATCHING: Daft listing ↔ PPR transaction
# ---------------------------------------------------------------------------

def match_daft_to_ppr(daft_listing, ppr_rows, tolerance_days=DATE_TOLERANCE_DAYS):
    """
    Given a Daft listing and a list of PPR transaction rows for the same eircode,
    return the PPR row whose sale date is closest to the Daft soldDate, within tolerance.
    Returns None if no match found.
    """
    daft_date = _parse_date(daft_listing.get("soldDate", ""))
    if not daft_date:
        return None

    tolerance = timedelta(days=tolerance_days)
    best, best_delta = None, None

    for row in ppr_rows:
        ppr_date = _parse_date(row["ppr_sale_date"])
        if ppr_date is None:
            continue
        delta = abs(ppr_date - daft_date)
        if delta > tolerance:
            continue
        if best is None or delta < best_delta:
            best, best_delta = row, delta

    return best


# ---------------------------------------------------------------------------
# DAFT ENRICHMENT (main loop)
# ---------------------------------------------------------------------------

def enrich_from_daft(con, limit=None, retry_empty=False, delay=0.5):
    """
    For each 'pending' property in the DB (or 'empty' if retry_empty=True),
    query Daft by eircode, upsert property details, and link/create transactions.
    """
    statuses = ("'pending'",)
    if retry_empty:
        statuses = ("'pending'", "'error'", "'empty'")

    cur = con.cursor()
    cur.execute(
        f"SELECT eircode FROM properties WHERE daft_status IN ({','.join(statuses)}) ORDER BY eircode"
    )
    eircodes = [r["eircode"] for r in cur.fetchall()]

    if limit:
        eircodes = eircodes[:limit]

    total = len(eircodes)
    print(f"  Eircodes to query: {total:,}")

    done = error = empty = matched_tx = new_tx = 0

    for i, eircode in enumerate(eircodes, 1):
        if i % 100 == 0 or i == total:
            print(
                f"  [{i:>6}/{total}]  done={done} empty={empty} error={error} "
                f"matched_tx={matched_tx} new_tx={new_tx}"
            )

        listings = fetch_all_daft_for_eircode(eircode)

        if listings is None:
            # Network/server error
            cur.execute(
                "UPDATE properties SET daft_status='error', daft_queried_at=? WHERE eircode=?",
                (datetime.now().isoformat(), eircode),
            )
            con.commit()
            error += 1
            time.sleep(delay * 2)
            continue

        if not listings:
            cur.execute(
                "UPDATE properties SET daft_status='empty', daft_queried_at=? WHERE eircode=?",
                (datetime.now().isoformat(), eircode),
            )
            con.commit()
            empty += 1
            time.sleep(delay)
            continue

        # Fetch existing PPR transactions for this eircode (for date-matching)
        cur.execute(
            "SELECT id, ppr_sale_date FROM transactions WHERE eircode=?", (eircode,)
        )
        ppr_rows = [dict(r) for r in cur.fetchall()]

        # Use the first listing to update the property's physical details
        # (beds/BER/type shouldn't change across sales; use most recent listing)
        listings_sorted = sorted(
            listings,
            key=lambda l: _parse_date(l.get("soldDate", "")) or datetime.min,
            reverse=True,
        )
        ref = listings_sorted[0]
        ber = ref.get("ber") or {}
        cur.execute(
            """
            UPDATE properties SET
                address        = COALESCE(NULLIF(address,''), ?),
                property_type  = ?,
                num_bedrooms   = ?,
                num_bathrooms  = ?,
                property_size  = ?,
                year_built     = ?,
                ber_rating     = ?,
                ber_code       = ?,
                ber_epi        = ?,
                daft_status    = 'done',
                daft_queried_at = ?
            WHERE eircode = ?
            """,
            (
                ref.get("title"),
                ref.get("propertyType"),
                ref.get("numBedrooms"),
                ref.get("numBathrooms"),
                ref.get("propertySize"),
                ref.get("dateOfConstruction"),
                ber.get("rating"),
                ber.get("code"),
                ber.get("epi"),
                datetime.now().isoformat(),
                eircode,
            ),
        )

        # For each Daft listing, try to match a PPR transaction
        for lst in listings:
            daft_id  = lst.get("adId") or str(lst.get("id", ""))
            seller   = lst.get("seller") or {}
            daft_url = "https://www.daft.ie" + lst.get("seoFriendlyPath", "")

            ppr_match = match_daft_to_ppr(lst, ppr_rows)

            if ppr_match:
                # Update the existing PPR transaction row with Daft data
                cur.execute(
                    """
                    UPDATE transactions SET
                        daft_id         = ?,
                        daft_url        = ?,
                        daft_title      = ?,
                        listing_price   = ?,
                        daft_sold_price = ?,
                        daft_sold_date  = ?,
                        agent_name      = ?,
                        agent_branch    = ?,
                        agent_licence   = ?
                    WHERE id = ?
                    """,
                    (
                        daft_id,
                        daft_url,
                        lst.get("title"),
                        _parse_price(lst.get("price", "")),
                        _parse_price(lst.get("soldPrice", "")),
                        lst.get("soldDate"),
                        seller.get("name"),
                        seller.get("branch"),
                        seller.get("licenceNumber"),
                        ppr_match["id"],
                    ),
                )
                matched_tx += 1
            else:
                # No PPR match — insert a Daft-only transaction row
                cur.execute(
                    """
                    INSERT OR IGNORE INTO transactions
                        (eircode, daft_id, daft_url, daft_title,
                         listing_price, daft_sold_price, daft_sold_date,
                         agent_name, agent_branch, agent_licence)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        eircode,
                        daft_id,
                        daft_url,
                        lst.get("title"),
                        _parse_price(lst.get("price", "")),
                        _parse_price(lst.get("soldPrice", "")),
                        lst.get("soldDate"),
                        seller.get("name"),
                        seller.get("branch"),
                        seller.get("licenceNumber"),
                    ),
                )
                if cur.rowcount:
                    new_tx += 1

        con.commit()
        done += 1
        time.sleep(delay)

    print(
        f"\n  Complete — done={done} empty={empty} error={error} "
        f"matched_tx={matched_tx} new_tx={new_tx}"
    )



# ---------------------------------------------------------------------------
# COORDINATE ENRICHMENT
# ---------------------------------------------------------------------------

def _enrich_coords(con, limit=None, delay=0.4):
    """
    For each property with coords_status='pending', look up lat/lon via
    the Eircode.ie finder API and store the result.
    Imports EircodeClient from eircode_lookup.py.
    """
    from eircode_lookup import EircodeClient

    cur = con.cursor()
    cur.execute(
        "SELECT eircode FROM properties WHERE coords_status='pending' ORDER BY eircode"
    )
    eircodes = [r["eircode"] for r in cur.fetchall()]
    if limit:
        eircodes = eircodes[:limit]

    total = len(eircodes)
    print(f"  Properties to geocode: {total:,}")

    client = EircodeClient(delay=delay)
    done = empty = error = 0

    for i, ec in enumerate(eircodes, 1):
        if i % 500 == 0 or i == total:
            print(f"  [{i:>7}/{total}]  done={done} empty={empty} error={error}")

        try:
            info = client.lookup(ec)
        except Exception as exc:
            print(f"  WARNING {ec}: {exc}", file=sys.stderr)
            info = None
            error += 1
            cur.execute(
                "UPDATE properties SET coords_status='error', coords_queried_at=? WHERE eircode=?",
                (datetime.now().isoformat(), ec),
            )
            con.commit()
            continue

        if info and info.get("lat") is not None:
            cur.execute(
                """UPDATE properties SET
                       lat=?, lon=?, coords_status='done', coords_queried_at=?
                   WHERE eircode=?""",
                (info["lat"], info["lon"], datetime.now().isoformat(), ec),
            )
            done += 1
        else:
            cur.execute(
                "UPDATE properties SET coords_status='empty', coords_queried_at=? WHERE eircode=?",
                (datetime.now().isoformat(), ec),
            )
            empty += 1

        con.commit()

    print(f"\n  Complete — done={done} empty={empty} error={error}")


# ---------------------------------------------------------------------------
# EXPORT
# ---------------------------------------------------------------------------

def export_json(con, output_path, min_transactions=1):
    """
    Export the DB as a nested JSON file:
    {
      "metadata": {...},
      "properties": [
        {
          "eircode": "K36AW62",
          "address": "...",
          ...property fields...,
          "transactions": [
            {
              "ppr_sale_date": "02/04/2026",
              "ppr_sold_price": 900000,
              "listing_price": 995000,
              "daft_sold_price": 900000,
              ...
            }
          ]
        }
      ]
    }
    """
    cur = con.cursor()
    cur.execute("SELECT COUNT(*) as n FROM properties")
    total_props = cur.fetchone()["n"]

    cur.execute("SELECT COUNT(*) as n FROM transactions")
    total_tx = cur.fetchone()["n"]

    cur.execute(
        "SELECT COUNT(*) as n FROM transactions WHERE daft_id IS NOT NULL"
    )
    daft_matched = cur.fetchone()["n"]

    cur.execute(
        """
        SELECT p.*
        FROM properties p
        WHERE EXISTS (SELECT 1 FROM transactions t WHERE t.eircode = p.eircode)
        ORDER BY p.eircode
        """
    )
    props = [dict(r) for r in cur.fetchall()]

    output = []
    for prop in props:
        ec = prop.pop("daft_queried_at", None) and prop  # keep all fields
        prop.pop("daft_queried_at", None)
        prop.pop("daft_status", None)

        cur.execute(
            """
            SELECT * FROM transactions WHERE eircode = ? ORDER BY
                COALESCE(ppr_sale_date, daft_sold_date) ASC
            """,
            (prop["eircode"],),
        )
        txs = []
        for row in cur.fetchall():
            tx = dict(row)
            tx.pop("id", None)
            tx.pop("eircode", None)
            txs.append(tx)

        prop["transactions"] = txs
        output.append(prop)

    result = {
        "metadata": {
            "generated_at": datetime.now().isoformat(),
            "total_properties": total_props,
            "properties_with_transactions": len(output),
            "total_transactions": total_tx,
            "daft_matched_transactions": daft_matched,
            "daft_match_rate_pct": round(daft_matched / total_tx * 100, 1) if total_tx else 0,
        },
        "properties": output,
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2, ensure_ascii=False)

    print(f"  Exported {len(output):,} properties, {total_tx:,} transactions")
    print(f"  Daft match rate: {result['metadata']['daft_match_rate_pct']}%")
    print(f"  Saved -> {os.path.abspath(output_path)}")


# ---------------------------------------------------------------------------
# MAIN
# ---------------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser(
        description="Build Irish property dataset from PPR + Daft.ie",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Full pipeline
  python fetch_irish_properties.py --load-ppr PPR-ALL.csv --fetch-daft --export

  # Just load PPR, check what's in the DB
  python fetch_irish_properties.py --load-ppr PPR-ALL.csv --stats

  # Enrich a small batch from Daft (good for testing)
  python fetch_irish_properties.py --fetch-daft --limit 20

  # Export to JSON whenever you want a snapshot
  python fetch_irish_properties.py --export
""",
    )
    ap.add_argument("--db", default=DEFAULT_DB,
                    help=f"SQLite database path (default: {DEFAULT_DB})")
    ap.add_argument("--load-ppr", metavar="FILE", nargs="?", const="__auto__",
                    help="Load PPR into DB. Omit FILE to auto-download from propertypriceregister.ie.")
    ap.add_argument("--fetch-daft", action="store_true",
                    help="Query Daft API for all pending eircodes in the DB.")
    ap.add_argument("--limit", type=int, metavar="N",
                    help="Only query N eircodes from Daft (useful for testing).")
    ap.add_argument("--retry-empty", action="store_true",
                    help="Re-query eircodes that previously returned no Daft results.")
    ap.add_argument("--delay", type=float, default=0.5,
                    help="Seconds between Daft API requests (default: 0.5).")
    ap.add_argument("--export", action="store_true",
                    help="Export the DB to a nested JSON file.")
    ap.add_argument("--enrich-coords", action="store_true",
                    help="Look up lat/lon for all properties via eircode.ie API.")
    ap.add_argument("--output", default=DEFAULT_OUTPUT,
                    help=f"Output JSON path (default: {DEFAULT_OUTPUT})")
    ap.add_argument("--stats", action="store_true",
                    help="Print DB stats and exit.")
    args = ap.parse_args()

    if not any([args.load_ppr, args.fetch_daft, args.export, args.stats, args.enrich_coords]):
        ap.print_help()
        sys.exit(0)

    con = open_db(args.db)
    print(f"Database: {os.path.abspath(args.db)}")

    # ---- Stats ----
    if args.stats:
        cur = con.cursor()
        for table in ("properties", "transactions"):
            cur.execute(f"SELECT COUNT(*) as n FROM {table}")
            print(f"  {table}: {cur.fetchone()['n']:,} rows")
        cur.execute(
            "SELECT daft_status, COUNT(*) as n FROM properties GROUP BY daft_status"
        )
        print("  Daft query status:")
        for r in cur.fetchall():
            print(f"    {r['daft_status']}: {r['n']:,}")
        cur.execute(
            "SELECT COUNT(*) as n FROM transactions WHERE daft_id IS NOT NULL"
        )
        print(f"  Transactions with Daft data: {cur.fetchone()['n']:,}")
        con.close()
        return

    # ---- Load PPR ----
    if args.load_ppr:
        print("\n" + "=" * 60)
        print("STEP 1  Loading PPR into database")
        print("=" * 60)
        ppr_path = args.load_ppr
        if ppr_path == "__auto__":
            ppr_path = "PPR-ALL.csv"
            if not os.path.isfile(ppr_path):
                ppr_path = download_ppr(ppr_path)
            else:
                print(f"  Using cached PPR file: {ppr_path}")
        if not ppr_path or not os.path.isfile(ppr_path):
            print(f"  ERROR: PPR file not found: {ppr_path}", file=sys.stderr)
            sys.exit(1)
        load_ppr(con, ppr_path)

    # ---- Fetch Daft ----
    if args.fetch_daft:
        print("\n" + "=" * 60)
        print("STEP 2  Enriching from Daft API (eircode-keyed)")
        print("=" * 60)
        enrich_from_daft(
            con,
            limit=args.limit,
            retry_empty=args.retry_empty,
            delay=args.delay,
        )

    # ---- Enrich coordinates ----
    if args.enrich_coords:
        print("\n" + "=" * 60)
        print("STEP 3b  Enriching coordinates via eircode.ie")
        print("=" * 60)
        try:
            from eircode_lookup import EircodeClient
        except ImportError:
            print("  ERROR: eircode_lookup.py not found in the same directory.", file=sys.stderr)
            sys.exit(1)
        _enrich_coords(con, limit=args.limit)
 
    # ---- Export ----
    if args.export:
        print("\n" + "=" * 60)
        print("STEP 3  Exporting to JSON")
        print("=" * 60)
        export_json(con, args.output)

    con.close()


if __name__ == "__main__":
    main()
