#!/usr/bin/env python3
"""
Look up address details + coordinates for Irish Eircodes via the
Eircode.ie finder API (no API key required).

As a module:
    from eircode_lookup import EircodeClient
    client = EircodeClient()
    info = client.lookup("K78X079")
    # {"eircode": "K78X079", "line1": "...", "lat": 53.3, "lon": -6.4, ...}

As a CLI:
    python eircode_lookup.py K78X079
    python eircode_lookup.py K78X079 D02XY55 A94X7P2
"""

import json
import re
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

BASE    = "https://api-finder3.eircode.ie"
VERSION = "3.1.71"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Referer": "https://finder.eircode.ie/",
    "Origin":  "https://finder.eircode.ie",
}


def _get(url, params=None):
    if params:
        url = f"{url}?{urlencode(params)}"
    req = Request(url, headers=HEADERS)
    with urlopen(req, timeout=10) as r:
        return json.loads(r.read())


def _parse_result(lu):
    addr  = lu["address"]
    loc   = lu.get("data", {}).get("location", {})
    lines = {item["key"]: item["value"] for item in addr.get("lines", [])}
    return {
        "eircode": re.sub(r"\s+", "", (addr.get("postcode") or {}).get("value", "") or "").upper(),
        "line1":   lines.get("AddressLine1"),
        "line2":   lines.get("AddressLine2"),
        "city":    (addr.get("city")    or {}).get("value"),
        "county":  (addr.get("region")  or {}).get("value"),
        "postcode":(addr.get("postcode") or {}).get("value"),
        "lat":     loc.get("latitude"),
        "lon":     loc.get("longitude"),
    }


class EircodeClient:
    """
    Handles token lifecycle automatically.
    Each token has 15 lookups; a full eircode lookup costs ~3 calls
    (autocomplete + optional drilldown + lookup), so we get ~5 per token.
    Tokens are refreshed transparently.
    """

    def __init__(self, delay: float = 0.3):
        self.delay = delay
        self._token     = None
        self._remaining = 0

    def _refresh(self):
        data = _get(f"{BASE}/createtoken")
        self._token     = data["token"]
        self._remaining = int(data.get("lookups", 15))

    def _ensure(self):
        if not self._token or self._remaining <= 3:
            self._refresh()

    def _inject(self, href: str) -> str:
        """Swap the token embedded in a pre-signed href with the current one."""
        return re.sub(r"token=[^&]+", f"token={self._token}", href)

    def _call(self, url, params=None):
        result = _get(url, params)
        self._remaining -= 1
        time.sleep(self.delay)
        return result

    def lookup(self, eircode: str) -> dict | None:
        """
        Full three-step lookup for a single eircode.
        Returns a dict with eircode, line1, line2, city, county, postcode, lat, lon
        or None if not found.
        """
        self._ensure()
        ec = re.sub(r"\s+", "", eircode).upper()

        # Step 1: autocomplete
        ac = self._call(f"{BASE}/autocomplete", {
            "address": ec, "language": "en", "country": "IE",
            "token": self._token, "version": VERSION,
        })
        options = (ac or {}).get("options", [])
        if not options:
            return None

        link = options[0].get("link", {})
        href = link.get("href", "")
        rel  = link.get("rel", "")
        if not href:
            return None

        # Step 2: drilldown (multiple dwellings at one eircode)
        if rel == "drilldown":
            self._ensure()
            dd = self._call(self._inject(href))
            drill = (dd or {}).get("options", [])
            if not drill:
                return None
            link = drill[0].get("link", {})
            href = link.get("href", "")
            if not href:
                return None

        # Step 3: lookup
        self._ensure()
        lu = self._call(self._inject(href))
        if lu and lu.get("address"):
            return _parse_result(lu)

        return None


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    eircodes = sys.argv[1:]
    if not eircodes:
        print("Usage: python eircode_lookup.py <eircode> [eircode ...]")
        sys.exit(1)

    client = EircodeClient()
    results = {}

    for ec in eircodes:
        norm = re.sub(r"\s+", "", ec).upper()
        try:
            info = client.lookup(norm)
        except (HTTPError, URLError) as e:
            print(f"  {norm}: ERROR — {e}", file=sys.stderr)
            info = None

        results[norm] = info
        if info:
            print(f"  {info['eircode']}  {info['line1']}, {info['city']}, {info['county']}  "
                  f"({info['lat']}, {info['lon']})")
        else:
            print(f"  {norm}: not found")

    print()
    print(json.dumps(results, indent=2))
