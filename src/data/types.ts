export type SoulId = 'B' | 'K' | 'I' | 'P' | 'S' | 'Z';

export type MarkerShape =
  | 'circle'
  | 'diamond'
  | 'square'
  | 'triangle'
  | 'hexagon'
  | 'pentagon';

export type ViewMode = 'atlas' | 'graph' | 'timeline' | 'souls' | 'bardo';

export type BondKind =
  | 'comrades'
  | 'lovers'
  | 'kinship'
  | 'collaborators'
  | 'adversaries'
  | 'mentors'
  | 'witness';

export interface SoulProfile {
  id: SoulId;
  letter: string;
  tier: 'core' | 'extended';
  archetype: string;
  epithet: string;
  color: string;
  softTint: string;
  shape: MarkerShape;
  karmicQuestion: string;
  evolutionSummary: string;
  startingStance: string;
  endingStance: string;
}

export interface WorldviewAxes {
  /** 0 = Devotion / Tradition, 100 = Empiricism / Science */
  empiricism: number;
  /** 0 = Solitude / Autonomy, 100 = Collective Solidarity */
  solidarity: number;
  /** 0 = Acceptance / Endurance, 100 = Radical Reform */
  agency: number;
  /** 0 = Detachment / Vengeance, 100 = Active Compassion */
  compassion: number;
}

export interface Incarnation {
  id: string;
  soulId: SoulId;
  bookNumber: number;
  /** Sequence order within the novel for drawing chronological migration arcs (supports mid-book rebirths like 2.1, 2.2) */
  order: number;
  /** Optional link to an earlier incarnation within the very same book */
  rebornFromId?: string;
  name: string;
  secondaryName?: string;
  yearsLabel: string;
  placeName: string;
  modernPlaceName: string;
  region: string;
  coords: [number, number]; // [lon, lat]
  form: string; // e.g., "Male · Human", "Female · Tiger"
  station: string;
  worldviewTitle: string;
  worldviewNote: string;
  bio: string;
  turningPoint: string;
  axes: WorldviewAxes;
  /** Optional secondary stop inside the same lifetime for migration trace */
  journeyCoords?: [number, number][];
}

export interface EraRelationship {
  from: SoulId;
  to: SoulId;
  kind: BondKind;
  label: string;
  summary: string;
}

export interface BookPlate {
  src: string;
  caption: string;
  alt: string;
  credit: string;
}

export interface BookEra {
  number: number;
  roman: string;
  title: string;
  dateRange: string;
  /** Hijri / dynastic / alternate-calendar framing */
  calendarLabel: string;
  /** One-line anchor comparing with our own world's history */
  realWorldParallel: string;
  startYear: number;
  endYear: number;
  primaryRegions: string;
  civilizationalCenter: string;
  mapCenter: [number, number];
  mapZoom: number;
  summary: string;
  divergenceNote: string;
  themeQuote: string;
  worldShift: string;
  plate?: BookPlate;
  relationships: EraRelationship[];
}

export interface BardoInterlude {
  id: string;
  /** 0 = Opening Bardo before Book I; 1..10 = after Book N */
  afterBook: number;
  title: string;
  settingLabel: string;
  coreDebate: string;
  participants: SoulId[];
  summary: string;
  philosophicalShift: string;
  keyInsight: string;
}
