# preprocess_crime_data.py

import csv
import json
from collections import defaultdict

# === Configuration ===
CRIME_CSV_PATH = "public/data/CJA07.20251109T121133.csv"
GEOJSON_PATH = "public/data/geojson_with_crime_data2.json"
OUTPUT_PATH = "public/data/geojson_with_crime_data3.json"

# === Load GeoJSON ===
print("[INFO] Loading GeoJSON...")
with open(GEOJSON_PATH, "r") as f:
    geojson = json.load(f)

# Create lookup based on STATION_NUM
feature_map = {}
for feature in geojson["features"]:
    station_num = feature["properties"].get("STATION_NUM", "").strip()
    if station_num:
        feature_map[station_num] = feature
        print(f"[MAP] STATION_NUM added: {station_num}")
    else:
        print(f"[WARN] Missing STATION_NUM for feature: {feature['properties'].get('STATION_NA')}")

# === Process Crime Data ===
crime_by_station_num = defaultdict(lambda: defaultdict(int))

print("[INFO] Processing CSV rows...")
with open(CRIME_CSV_PATH, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        station_field = row["Garda Station"]
        offence = row["Type of Offence"]
        try:
            station_num = station_field.split()[0]  # E.g. '41212' from '41212 Portlaoise, Laois/Offaly Division'
        except Exception as e:
            print(f"[ERROR] Failed to extract STATION_NUM from '{station_field}': {e}")
            continue

        try:
            value = int(row["VALUE"])
        except ValueError:
            print(f"[SKIP] Invalid crime value: {row['VALUE']} for station {station_num}")
            continue

        crime_by_station_num[station_num][offence] += value
        print(f"[AGGREGATE] +{value} {offence} -> {station_num}")

# === Merge Crimes into GeoJSON ===
print("[INFO] Merging crime stats into GeoJSON features...")
for station_num, crimes in crime_by_station_num.items():
    if station_num in feature_map:
        feature_map[station_num]["properties"]["crimes"] = crimes
        print(f"[MERGED] {station_num}: {len(crimes)} crime categories added")
    else:
        print(f"[MISS] No matching GeoJSON feature for STATION_NUM {station_num}")

# === Save Updated GeoJSON ===
with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    json.dump(geojson, f, indent=2)
print(f"✅ Output written to {OUTPUT_PATH}")
