import type { Feature, Polygon } from 'geojson';
import type { PolityId } from './geopoliticsData';

export interface AlternateOverlay {
  id: string;
  name: string;
  polity: PolityId;
  minBook: number;
  maxBook?: number;
  feature: Feature<Polygon>;
}

export interface OceanRegionLabel {
  id: string;
  name: string;
  sublabel?: string;
  coords: [number, number];
  kind: 'ocean' | 'region';
  minBook?: number;
  maxBook?: number;
}

function poly(id: string, rings: [number, number][][]): Feature<Polygon> {
  return {
    type: 'Feature',
    id,
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: rings,
    },
  };
}

/**
 * Sub-national alternate-history polygons layered over base country geometry
 * so that historical spheres (Fangzhang on the Pacific coast, Hodenosaunee around
 * the Great Lakes, Baraka in southern Firanja, the Gansu Long War front) are not
 * distorted by 21st-century national borders.
 */
export const ALTERNATE_POLITY_OVERLAYS: AlternateOverlay[] = [
  {
    id: 'ov-fangzhang',
    name: 'Western Yingzhou / Fangzhang',
    polity: 'chinese',
    minBook: 3,
    maxBook: 9,
    feature: poly('ov-fangzhang', [
      [
        [-125.0, 48.0],
        [-119.5, 48.0],
        [-117.5, 41.0],
        [-114.5, 33.0],
        [-117.2, 32.2],
        [-121.0, 34.5],
        [-124.2, 40.5],
        [-125.0, 48.0],
      ],
    ]),
  },
  {
    id: 'ov-fangzhang-coop',
    name: 'Fangzhang Pacific Commons',
    polity: 'global_commons',
    minBook: 10,
    feature: poly('ov-fangzhang-coop', [
      [
        [-125.0, 48.0],
        [-119.5, 48.0],
        [-117.5, 41.0],
        [-114.5, 33.0],
        [-117.2, 32.2],
        [-121.0, 34.5],
        [-124.2, 40.5],
        [-125.0, 48.0],
      ],
    ]),
  },
  {
    id: 'ov-hodenosaunee',
    name: 'Hodenosaunee Confederacy',
    polity: 'hodenosaunee',
    minBook: 5,
    feature: poly('ov-hodenosaunee', [
      [
        [-92.0, 48.5],
        [-82.0, 49.0],
        [-70.5, 47.2],
        [-66.5, 44.5],
        [-71.0, 40.5],
        [-76.5, 37.0],
        [-84.5, 36.5],
        [-91.0, 39.5],
        [-93.5, 44.5],
        [-92.0, 48.5],
      ],
    ]),
  },
  {
    id: 'ov-gansu-front',
    name: 'Gansu–Tarim Asura Front',
    polity: 'contested_front',
    minBook: 8,
    maxBook: 8,
    feature: poly('ov-gansu-front', [
      [
        [75.5, 43.0],
        [88.0, 44.5],
        [103.5, 41.2],
        [104.2, 35.2],
        [94.0, 35.0],
        [80.0, 36.2],
        [74.0, 39.5],
        [75.5, 43.0],
      ],
    ]),
  },
];

export const OCEAN_REGION_LABELS: OceanRegionLabel[] = [
  {
    id: 'lbl-dahai',
    name: 'DAHAI',
    sublabel: 'Great Ocean',
    coords: [-158, 12],
    kind: 'ocean',
  },
  {
    id: 'lbl-indian-sea',
    name: 'BAHR AL-HIND',
    sublabel: 'Indian Sea',
    coords: [74, -14],
    kind: 'ocean',
  },
  {
    id: 'lbl-atlantic',
    name: 'SEA OF DARKNESS',
    coords: [-36, 28],
    kind: 'ocean',
    maxBook: 5,
  },
  {
    id: 'lbl-atlantic-modern',
    name: 'WESTERN OCEAN',
    coords: [-36, 28],
    kind: 'ocean',
    minBook: 6,
  },
  {
    id: 'lbl-firanja',
    name: 'FIRANJA',
    coords: [12, 51],
    kind: 'region',
  },
  {
    id: 'lbl-dar-al-islam',
    name: 'DAR AL-ISLAM',
    coords: [46, 28],
    kind: 'region',
  },
  {
    id: 'lbl-yingzhou',
    name: 'YINGZHOU',
    coords: [-103, 39],
    kind: 'region',
    minBook: 3,
  },
  {
    id: 'lbl-tawantinsuyu',
    name: 'TAWANTINSUYU',
    coords: [-64, -15],
    kind: 'region',
    minBook: 3,
  },
];
