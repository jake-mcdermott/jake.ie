import csv
import json
from collections import defaultdict

# --- File paths ---
crime_csv_path = "public/data/CJA07.20251109T231148.csv"
geojson_path = "public/data/garda-subdivisions-with-crimes-fixed.geojson"
output_path = "public/data/garda-subdivisions-with-crimes-fixed2.geojson"

# --- Step 1: Load GeoJSON ---
with open(geojson_path, "r", encoding="utf-8") as f:
    geojson = json.load(f)

# Build lookup: station_num -> feature
station_to_feature = {}
for feature in geojson.get("features", []):
    props = feature.get("properties", {})
    station_num = str(props.get("STATION_NUM", "")).strip()
    if station_num:
        station_to_feature[station_num] = feature

# --- Step 2: Parse CSV crime data ---
crime_by_station_num = defaultdict(list)

with open(crime_csv_path, newline="", encoding="utf-8-sig") as f:
    reader = csv.DictReader(f)
    for row in reader:
        station_field = row.get("Garda Station", "").strip()
        if not station_field:
            continue

        # Extract station number from front of field
        parts = station_field.split(" ", 1)
        if not parts:
            continue
        station_num = parts[0].strip()

        year = row.get("Year", "").strip()
        offence = row.get("Type of Offence", "").strip()
        value_str = row.get("VALUE", "").strip()

        try:
            value = int(value_str)
        except ValueError:
            continue

        crime_by_station_num[station_num].append({
            "year": year,
            "offence": offence,
            "value": value
        })

# --- Step 3: Attach crime data ---
found, missing = 0, 0
for feature in geojson["features"]:
    props = feature.get("properties", {})
    station_num = str(props.get("STATION_NUM", "")).strip()

    if station_num in crime_by_station_num:
        props["CRIMES"] = crime_by_station_num[station_num]
        found += 1
    else:
        props["CRIMES"] = []
        missing += 1

    if "pop_by_sub" not in props or not props["pop_by_sub"]:
        props["pop_by_sub"] = 1  # fallback to prevent division by 0

# --- Step 4: Save output ---
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(geojson, f, indent=2)

print(f"✅ Crime data attached to {found} subdivisions")
print(f"⚠️ {missing} subdivisions had no matching crime data")
print(f"📦 Output written to: {output_path}")
