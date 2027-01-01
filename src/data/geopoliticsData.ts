export type PolityId =
  | 'depopulated'
  | 'islamic'
  | 'chinese'
  | 'mughal_travancore'
  | 'hodenosaunee'
  | 'indigenous_americas'
  | 'nippon'
  | 'firanja_reborn'
  | 'contested_front'
  | 'global_commons';

export interface PolityStyle {
  id: PolityId;
  label: string;
  fill: string;
  stroke: string;
  pattern?: 'plague' | 'front';
}

export const POLITY_STYLES: Record<PolityId, PolityStyle> = {
  depopulated: {
    id: 'depopulated',
    label: 'Plague-Emptied Firanja',
    fill: 'var(--polity-depopulated-fill)',
    stroke: 'var(--polity-depopulated-stroke)',
    pattern: 'plague',
  },
  islamic: {
    id: 'islamic',
    label: 'Islamic Sphere / Dar al-Islam',
    fill: 'var(--polity-islamic-fill)',
    stroke: 'var(--polity-islamic-stroke)',
  },
  firanja_reborn: {
    id: 'firanja_reborn',
    label: 'Islamic Firanja (Europe)',
    fill: 'var(--polity-firanja-fill)',
    stroke: 'var(--polity-firanja-stroke)',
  },
  chinese: {
    id: 'chinese',
    label: 'Chinese Dynastic / Republic Sphere',
    fill: 'var(--polity-chinese-fill)',
    stroke: 'var(--polity-chinese-stroke)',
  },
  mughal_travancore: {
    id: 'mughal_travancore',
    label: 'Mughal / Travancori League',
    fill: 'var(--polity-mughal-fill)',
    stroke: 'var(--polity-mughal-stroke)',
  },
  hodenosaunee: {
    id: 'hodenosaunee',
    label: 'Hodenosaunee Confederacy',
    fill: 'var(--polity-hodenosaunee-fill)',
    stroke: 'var(--polity-hodenosaunee-stroke)',
  },
  indigenous_americas: {
    id: 'indigenous_americas',
    label: 'Indigenous Nations & Tawantinsuyu',
    fill: 'var(--polity-americas-fill)',
    stroke: 'var(--polity-americas-stroke)',
  },
  nippon: {
    id: 'nippon',
    label: 'Nippon (Japan)',
    fill: 'var(--polity-nippon-fill)',
    stroke: 'var(--polity-nippon-stroke)',
  },
  contested_front: {
    id: 'contested_front',
    label: 'Long War Front (Asura Zone)',
    fill: 'var(--polity-front-fill)',
    stroke: 'var(--polity-front-stroke)',
    pattern: 'front',
  },
  global_commons: {
    id: 'global_commons',
    label: 'Post-War Cooperative Regions',
    fill: 'var(--polity-commons-fill)',
    stroke: 'var(--polity-commons-stroke)',
  },
};

// Exact ISO-3166 numeric strings from world-atlas/countries-110m.json
const EUROPE_CORE = [
  '250', '276', '380', '724', '620', '826', '372', '528', '056', '442', '756',
  '040', '203', '703', '616', '348', '642', '100', '300', '008', '191', '705',
  '070', '807', '688', '499', '208', '578', '752', '246', '352', '233', '428',
  '440', '112', '804', '498',
];
const EUROPE_SOUTH_WEST = ['724', '620', '250', '380'];
const EUROPE_WEST_REBORN = ['250', '724', '620', '380', '056', '528', '442', '756', '826', '372'];
const EUROPE_NORTH_EAST = [
  '276', '040', '203', '703', '616', '348', '642', '100', '300', '008', '191',
  '705', '070', '807', '688', '499', '208', '578', '752', '246', '352', '233',
  '428', '440', '112', '804', '498',
];

const ISLAMIC_CORE = [
  '792', '364', '368', '760', '422', '400', '275', '682', '887', '512', '784',
  '634', '414', '818', '434', '788', '012', '504', '732', '860', '795', '762',
  '417', '398', '004', '031', '268', '051', '196', '376', '729', '478', '466',
  '562', '148', '706', '262',
];
const CHINA_CORE = ['156', '158', '496', '408', '410'];
const SOUTHEAST_ASIA = ['704', '116', '418', '764', '104', '458', '360', '096', '626', '608'];
const INDIA_REGION = ['356', '144', '050', '524', '064'];
const PAKISTAN_AFGHAN = ['586', '004'];
const AMERICAS_INDIGENOUS = [
  '484', '320', '084', '340', '222', '558', '188', '591', '170', '862', '218',
  '604', '068', '152', '032', '076', '600', '858', '328', '740',
];
const NORTH_AMERICA = ['840', '124'];

export interface MajorCity {
  id: string;
  name: string;
  coords: [number, number];
  development: string;
  polity: PolityId;
  minBook: number;
  maxBook?: number;
  tier: 1 | 2;
}

export interface CulturalMarker {
  id: string;
  bookNumber: number;
  coords: [number, number];
  label: string;
  sublabel: string;
}

export interface EraGeopolitics {
  bookNumber: number;
  headline: string;
  borderShiftNote: string;
  activeLegend: PolityId[];
  countryPolities: Record<string, PolityId>;
  culturalMarkers: CulturalMarker[];
}

export const MAJOR_CITIES: MajorCity[] = [
  {
    id: 'city-samarkand',
    name: 'Samarqand',
    coords: [66.9, 39.6],
    development: 'Observatory & early experimental physics revolution',
    polity: 'islamic',
    minBook: 1,
    tier: 1,
  },
  {
    id: 'city-beijing',
    name: 'Beijing',
    coords: [116.4, 39.9],
    development: 'Imperial court, treasure fleet administration & later uprising',
    polity: 'chinese',
    minBook: 1,
    tier: 1,
  },
  {
    id: 'city-hangzhou',
    name: 'Hangzhou',
    coords: [120.1, 30.2],
    development: 'Scholarly gardens, printshops & Buddhist sanctuary',
    polity: 'chinese',
    minBook: 1,
    tier: 2,
  },
  {
    id: 'city-konst',
    name: 'Konstantiniyye',
    coords: [29.0, 41.0],
    development: 'Ottoman metropolis linking Islamic Mediterranean & Eurasia',
    polity: 'islamic',
    minBook: 1,
    tier: 1,
  },
  {
    id: 'city-mecca',
    name: 'Mecca',
    coords: [39.8, 21.4],
    development: 'Heart of the hajj connecting India, Africa & Firanja',
    polity: 'islamic',
    minBook: 1,
    tier: 2,
  },
  {
    id: 'city-andalus',
    name: 'Córdoba',
    coords: [-4.7, 37.9],
    development: 'Gateway for pioneer resettlement of abandoned Europe',
    polity: 'firanja_reborn',
    minBook: 1,
    tier: 1,
  },
  {
    id: 'city-baraka',
    name: 'Baraka',
    coords: [4.8, 43.9],
    development: 'Sufi pioneer settlement established in depopulated Firanja',
    polity: 'firanja_reborn',
    minBook: 2,
    tier: 2,
  },
  {
    id: 'city-agra',
    name: 'Agra',
    coords: [78.0, 27.2],
    development: 'Mughal court of Akbar fostering interfaith debate',
    polity: 'mughal_travancore',
    minBook: 2,
    maxBook: 6,
    tier: 2,
  },
  {
    id: 'city-lanzhou',
    name: 'Lanzhou',
    coords: [103.8, 36.1],
    development: 'Hui-Confucian print culture & proto-feminist essays',
    polity: 'chinese',
    minBook: 6,
    tier: 1,
  },
  {
    id: 'city-travancore',
    name: 'Travancore',
    coords: [76.9, 8.5],
    development: 'Industrial steamships, secular universities & diplomatic hub',
    polity: 'mughal_travancore',
    minBook: 7,
    tier: 1,
  },
  {
    id: 'city-kyoto',
    name: 'Kyoto / Nippon',
    coords: [135.7, 35.0],
    development: 'Samurai heritage, occupation resistance & modern philosophy',
    polity: 'nippon',
    minBook: 1,
    tier: 2,
  },
  {
    id: 'city-fangzhang',
    name: 'Fangzhang',
    coords: [-122.4, 37.8],
    development: 'Chinese-Miwok harbor & peaceful valleys of the First Years',
    polity: 'chinese',
    minBook: 3,
    tier: 1,
  },
  {
    id: 'city-onondaga',
    name: 'Onondaga',
    coords: [-76.0, 43.0],
    development: 'Council longhouse of the sovereign Hodenosaunee Confederacy',
    polity: 'hodenosaunee',
    minBook: 5,
    tier: 1,
  },
  {
    id: 'city-cusco',
    name: 'Cusco',
    coords: [-72.0, -13.5],
    development: 'Highland capital of Tawantinsuyu in southern Yingzhou',
    polity: 'indigenous_americas',
    minBook: 3,
    tier: 2,
  },
  {
    id: 'city-nsara',
    name: 'Nsara',
    coords: [-2.2, 47.3],
    development: 'Atlantic port of feminist resistance & alactin physics',
    polity: 'firanja_reborn',
    minBook: 9,
    tier: 1,
  },
  {
    id: 'city-algiers',
    name: 'Algiers',
    coords: [3.1, 36.8],
    development: 'Maghrebi scholarly center sending thinkers across the sea',
    polity: 'islamic',
    minBook: 2,
    tier: 2,
  },
  {
    id: 'city-shanghai',
    name: 'Shanghai',
    coords: [121.5, 31.2],
    development: 'Pacific port & flashpoint of the twenty-first-century uprising',
    polity: 'chinese',
    minBook: 8,
    tier: 2,
  },
];

function assign(map: Record<string, PolityId>, ids: string[], polity: PolityId) {
  for (const id of ids) {
    map[id] = polity;
  }
}

export function getEraGeopolitics(bookNumber: number): EraGeopolitics {
  const m: Record<string, PolityId> = {};

  if (bookNumber === 1) {
    assign(m, EUROPE_CORE, 'depopulated');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, PAKISTAN_AFGHAN, 'islamic');
    assign(m, CHINA_CORE, 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, INDIA_REGION, 'mughal_travancore');
    assign(m, ['392'], 'nippon');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 1,
      headline: 'The Great Silence in Firanja',
      borderShiftNote:
        'Ninety-nine percent of Europe vanishes after the Black Death. Timurid Islam, Ming China, and South Asian polities shape the entire Eurasian hemisphere.',
      activeLegend: ['depopulated', 'islamic', 'chinese', 'mughal_travancore', 'nippon'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c1-1', bookNumber: 1, coords: [12, 50], label: 'Plague Silence', sublabel: 'Forests reclaim Europe' },
        { id: 'c1-2', bookNumber: 1, coords: [115, 22], label: 'Treasure Fleets', sublabel: 'Indian Ocean voyages' },
        { id: 'c1-3', bookNumber: 1, coords: [64, 41], label: 'Timurid Roads', sublabel: 'Silk Road hub' },
      ],
    };
  }

  if (bookNumber === 2) {
    assign(m, EUROPE_NORTH_EAST, 'depopulated');
    assign(m, EUROPE_SOUTH_WEST, 'firanja_reborn');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, ['586', '004'], 'mughal_travancore');
    assign(m, INDIA_REGION, 'mughal_travancore');
    assign(m, CHINA_CORE, 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, ['392'], 'nippon');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 2,
      headline: 'Sufi Synthesis & Pioneer Europe',
      borderShiftNote:
        'Mughal India flourishes under Akbar while settlers from Al-Andalus and North Africa repopulate Mediterranean and southern Firanja.',
      activeLegend: ['firanja_reborn', 'depopulated', 'islamic', 'mughal_travancore', 'chinese'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c2-1', bookNumber: 2, coords: [2, 43], label: 'Baraka Pioneers', sublabel: 'Resettling Firanja' },
        { id: 'c2-2', bookNumber: 2, coords: [77, 25], label: 'Akbar’s Court', sublabel: 'Interfaith tolerance' },
        { id: 'c2-3', bookNumber: 2, coords: [40, 22], label: 'Hajj Corridors', sublabel: 'Global pilgrimage' },
      ],
    };
  }

  if (bookNumber === 3) {
    assign(m, EUROPE_NORTH_EAST, 'depopulated');
    assign(m, EUROPE_SOUTH_WEST, 'firanja_reborn');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, INDIA_REGION, 'mughal_travancore');
    assign(m, ['586'], 'mughal_travancore');
    assign(m, CHINA_CORE, 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, ['392'], 'nippon');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 3,
      headline: 'Chinese Contact Across the Great Ocean',
      borderShiftNote:
        'Admiral Kheim’s storm-driven Ming fleet reaches Yingzhou from the west—opening trans-Pacific exchange centuries ahead of Atlantic contact.',
      activeLegend: ['chinese', 'indigenous_americas', 'firanja_reborn', 'islamic', 'nippon'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c3-1', bookNumber: 3, coords: [-148, 28], label: 'Dahai Crossing', sublabel: 'Ming Pacific route' },
        { id: 'c3-2', bookNumber: 3, coords: [-122, 38], label: 'Miwok Encounter', sublabel: 'First contact' },
        { id: 'c3-3', bookNumber: 3, coords: [-72, -13], label: 'Tawantinsuyu', sublabel: 'Andean empire' },
      ],
    };
  }

  if (bookNumber === 4) {
    assign(m, EUROPE_NORTH_EAST, 'depopulated');
    assign(m, EUROPE_WEST_REBORN, 'firanja_reborn');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, INDIA_REGION, 'mughal_travancore');
    assign(m, ['586'], 'mughal_travancore');
    assign(m, CHINA_CORE, 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, ['392'], 'nippon');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 4,
      headline: 'The Samarqand Scientific Revolution',
      borderShiftNote:
        'Central Asian Islamic workshops ignite experimental physics, lens optics, and quantitative law—reshaping the balance against expanding Ming-Qing China.',
      activeLegend: ['islamic', 'chinese', 'firanja_reborn', 'mughal_travancore', 'depopulated'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c4-1', bookNumber: 4, coords: [67, 40], label: 'Optics & Gravity', sublabel: 'Experimental method' },
        { id: 'c4-2', bookNumber: 4, coords: [89, 32], label: 'Glassmaking Guild', sublabel: 'Tibetan craft' },
      ],
    };
  }

  if (bookNumber === 5) {
    assign(m, EUROPE_WEST_REBORN, 'firanja_reborn');
    assign(m, EUROPE_NORTH_EAST, 'islamic');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, INDIA_REGION, 'mughal_travancore');
    assign(m, ['586'], 'mughal_travancore');
    assign(m, [...CHINA_CORE, '392'], 'chinese'); // China annexes Nippon
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 5,
      headline: 'Rise of the Hodenosaunee Confederacy',
      borderShiftNote:
        'As China absorbs Nippon, displaced samurai join indigenous nations to consolidate the Great Law into a sovereign North American federation.',
      activeLegend: ['hodenosaunee', 'chinese', 'islamic', 'firanja_reborn', 'indigenous_americas'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c5-1', bookNumber: 5, coords: [-78, 43], label: 'Great Law of Peace', sublabel: 'Sovereign League' },
        { id: 'c5-2', bookNumber: 5, coords: [137, 36], label: 'Nippon Annexed', sublabel: 'Exiles flee east' },
      ],
    };
  }

  if (bookNumber === 6) {
    assign(m, EUROPE_WEST_REBORN, 'firanja_reborn');
    assign(m, EUROPE_NORTH_EAST, 'islamic');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, INDIA_REGION, 'mughal_travancore');
    assign(m, ['586'], 'mughal_travancore');
    assign(m, [...CHINA_CORE, '392'], 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 6,
      headline: 'Borderlands of Philosophy & Print',
      borderShiftNote:
        'Along the Hexi frontier between Qing China and Dar al-Islam, print culture ignites cross-religious dialogue, historical critique, and early feminist thought.',
      activeLegend: ['chinese', 'islamic', 'mughal_travancore', 'hodenosaunee', 'firanja_reborn'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c6-1', bookNumber: 6, coords: [104, 36], label: 'Hexi Printshops', sublabel: 'Hui-Confucian debate' },
        { id: 'c6-2', bookNumber: 6, coords: [120, 30], label: 'Widow Kang', sublabel: 'Early feminist essays' },
      ],
    };
  }

  if (bookNumber === 7) {
    assign(m, EUROPE_WEST_REBORN, 'firanja_reborn');
    assign(m, EUROPE_NORTH_EAST, 'islamic');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, [...INDIA_REGION, '586'], 'mughal_travancore');
    assign(m, [...CHINA_CORE, '392'], 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 7,
      headline: 'The Travancori Industrial Century',
      borderShiftNote:
        'Southern India unifies into an industrializing scientific league, balancing the giant Chinese and Islamic blocs through diplomacy, rail, and steamships.',
      activeLegend: ['mughal_travancore', 'chinese', 'islamic', 'hodenosaunee', 'firanja_reborn'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c7-1', bookNumber: 7, coords: [77, 10], label: 'Steam & Universities', sublabel: 'Travancori League' },
        { id: 'c7-2', bookNumber: 7, coords: [29, 41], label: 'Ottoman Crisis', sublabel: 'Exiles flee south' },
      ],
    };
  }

  if (bookNumber === 8) {
    assign(m, EUROPE_WEST_REBORN, 'firanja_reborn');
    assign(m, EUROPE_NORTH_EAST, 'islamic');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, ['398', '417', '762', '004', '496'], 'contested_front');
    assign(m, [...INDIA_REGION, '586'], 'mughal_travancore');
    assign(m, ['156', '158', '408', '410', '392'], 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 8,
      headline: 'The Long War Across Central Asia',
      borderShiftNote:
        'A nearly half-century mechanized trench conflict tears open the steppe frontier between the Islamic coalition and the Chinese-led alliance.',
      activeLegend: ['contested_front', 'chinese', 'islamic', 'mughal_travancore', 'hodenosaunee'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c8-1', bookNumber: 8, coords: [86, 41], label: 'Asura Front', sublabel: 'Decades of stalemate' },
        { id: 'c8-2', bookNumber: 8, coords: [110, 34], label: 'Mass Mobilization', sublabel: 'Industrialized war' },
      ],
    };
  }

  if (bookNumber === 9) {
    assign(m, EUROPE_WEST_REBORN, 'firanja_reborn');
    assign(m, EUROPE_NORTH_EAST, 'global_commons');
    assign(m, ISLAMIC_CORE, 'islamic');
    assign(m, [...INDIA_REGION, '586'], 'mughal_travancore');
    assign(m, [...CHINA_CORE, '392'], 'chinese');
    assign(m, SOUTHEAST_ASIA, 'chinese');
    assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

    return {
      bookNumber: 9,
      headline: 'Reconstruction, Feminism & the Atomic Threshold',
      borderShiftNote:
        'Post-war Islamic Europe (Nsara) becomes the focal point of women’s emancipation and an international scientific effort to restrain radioactive alactin weapons.',
      activeLegend: ['firanja_reborn', 'islamic', 'chinese', 'mughal_travancore', 'global_commons'],
      countryPolities: m,
      culturalMarkers: [
        { id: 'c9-1', bookNumber: 9, coords: [-2, 47], label: 'Alactin Restraint', sublabel: 'No atomic arms' },
        { id: 'c9-2', bookNumber: 9, coords: [3, 37], label: 'Feminist Wave', sublabel: 'Maghreb to Nsara' },
      ],
    };
  }

  // Book 10 — The First Years
  assign(m, [...EUROPE_CORE], 'global_commons');
  assign(m, [...CHINA_CORE, ...SOUTHEAST_ASIA], 'global_commons');
  assign(m, ['392'], 'nippon');
  assign(m, [...INDIA_REGION, '586'], 'mughal_travancore');
  assign(m, ISLAMIC_CORE, 'islamic');
  assign(m, [...NORTH_AMERICA, ...AMERICAS_INDIGENOUS], 'indigenous_americas');

  return {
    bookNumber: 10,
    headline: 'Democratic Horizon & The First Years',
    borderShiftNote:
      'Popular revolutions topple China’s military regime and Nippon regains autonomy, opening an era of global cooperation across Eurasia and the Pacific Rim.',
    activeLegend: ['global_commons', 'hodenosaunee', 'mughal_travancore', 'islamic', 'nippon'],
    countryPolities: m,
    culturalMarkers: [
      { id: 'c10-1', bookNumber: 10, coords: [118, 35], label: 'Democratic Charter', sublabel: 'Post-junta China' },
      { id: 'c10-2', bookNumber: 10, coords: [-122, 38], label: 'First Years Schools', sublabel: 'Shared history' },
    ],
  };
}
