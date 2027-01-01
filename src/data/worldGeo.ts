import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import countriesAtlas from 'world-atlas/countries-110m.json';

/**
 * Module-level cached country features decoded once from world-atlas TopoJSON
 * so multiple map views or re-mounts never re-parse the geometry.
 */
const topology = countriesAtlas as unknown as Topology<{ countries: GeometryCollection }>;

export const WORLD_COUNTRY_FEATURES: Feature<Geometry>[] = feature(
  topology,
  topology.objects.countries
).features;

export const WORLD_COUNTRY_ISO_IDS: Set<string> = new Set(
  WORLD_COUNTRY_FEATURES.map((f) => (f.id !== undefined ? String(f.id) : '')).filter(Boolean)
);
