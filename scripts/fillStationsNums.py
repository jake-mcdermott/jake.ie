import json
import os

INPUT_FILE = "public/data/garda-subdivisions-with-station-nums.geojson"
OUTPUT_FILE = "garda-subdivs-with-all-stations"

def load_geojson(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def save_geojson(data, path):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def prompt_station_number(feature):
    name = feature["properties"].get("sub_dstric", "Unknown")
    county = feature["properties"].get("county_1", "Unknown County")
    has_substation = feature["properties"].get("sub_statio", "No") == "Yes"
    print(f"\n🔎 Missing STATION_NUM for: {name} ({county}){' [Substation]' if has_substation else ''}")
    station_num = input("Please enter STATION_NUM: ").strip()
    return station_num

def process_features(features):
    for feature in features:
        station_num = feature["properties"].get("STATION_NUM", "").strip()
        if not station_num:
            feature["properties"]["STATION_NUM"] = prompt_station_number(feature)
    return features

def main():
    if not os.path.exists(INPUT_FILE):
        print(f"❌ Input file '{INPUT_FILE}' not found.")
        return

    print(f"📂 Loading GeoJSON from {INPUT_FILE}...")
    data = load_geojson(INPUT_FILE)

    print("🔄 Processing features...")
    updated_features = process_features(data.get("features", []))
    data["features"] = updated_features

    print(f"\n💾 Saving updated GeoJSON to {OUTPUT_FILE}...")
    save_geojson(data, OUTPUT_FILE)
    print("✅ Done!")

if __name__ == "__main__":
    main()
