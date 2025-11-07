import type { FeatureCollection, Geometry } from "geojson";

export interface DwaparProperties {
  id?: string;
  name: string;
  category?: string;
  eraRole?: string;
  modernEquivalent?: string;
  notes?: string;
}

export type DwaparFeatureCollection = FeatureCollection<Geometry, DwaparProperties>;
