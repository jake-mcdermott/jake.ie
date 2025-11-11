export interface CrimeEntry {
    year: string;
    offence: string;
    value: number;
  }
  
  export interface FeatureProps {
    sub_dstric: string;
    division: string;
    county_1: string;
    pop_by_sub?: number;
    CRIMES?: CrimeEntry[];
  }
  
  export interface Feature {
    type: string;
    properties: FeatureProps;
    geometry: any;
  }
  
  export interface GeoJSONData {
    type: string;
    features: Feature[];
  }

export type CountyProps = {
  county_1: string;
  pop_total: number;
  crimes_agg: { year: string; offence: string; value: number }[];
  totals_by_year: { year: string; total: number }[];
  centroid?: { lat: number; lng: number };
};

export type CountyFeature = {
  type: "Feature";
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  properties: CountyProps;
};

export type CountyGeoJSON = {
  type: "FeatureCollection";
  features: CountyFeature[];
};
