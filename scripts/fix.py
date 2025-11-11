import json
import csv
import re

# === Configuration ===
GEOJSON_PATH = "public/data/garda-subdivisions.geojson"
CRIME_CSV_PATH = "public/data/CJA07.20251109T121133.csv"
OUTPUT_PATH = "public/data/garda-subdivisions-with-station-nums.geojson"

# === Load crime station data ===
print("[INFO] Loading crime station records...")
station_id_map = {}  # maps normalized name -> station ID

with open(CRIME_CSV_PATH, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        location = row.get("Garda Station", "")
        match = re.match(r"(\d+)\s+([^\d,]+)", location)
        if match:
            station_id = match.group(1).strip()
            station_name = match.group(2).strip().lower()
            if station_name not in station_id_map:
                station_id_map[station_name] = station_id

print(f"[INFO] Total unique station name keys: {len(station_id_map)}")

# === Load GeoJSON ===
print(f"[INFO] Loading GeoJSON: {GEOJSON_PATH}")
with open(GEOJSON_PATH, "r", encoding="utf-8") as f:
    geojson = json.load(f)

# === Match and assign STATION_NUM ===
matched, unmatched = 0, 0

for feature in geojson["features"]:
    props = feature.get("properties", {})
    subdivision = props.get("sub_dstric", "").strip().lower()
    key = subdivision.split()[0]  # Use first word
    match_id = station_id_map.get(key)

    if match_id:
        props["STATION_NUM"] = match_id
        matched += 1
        print(f"✅ Matched {subdivision} ➜ {match_id}")
    else:
        props["STATION_NUM"] = ""
        unmatched += 1
        print(f"❌ No match for {subdivision}")

print(f"\n[SUMMARY]")
print(f"Matched:   {matched}")
print(f"Unmatched: {unmatched}")
print(f"Total:     {len(geojson['features'])}")

# === Save updated GeoJSON ===
with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    json.dump(geojson, f, indent=2)

print(f"\n✅ Saved updated GeoJSON to {OUTPUT_PATH}")
