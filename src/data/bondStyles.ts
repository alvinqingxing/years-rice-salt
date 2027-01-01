import type { BondKind } from './types';

export interface BondStyleMeta {
  label: string;
  stroke: string;
  dash?: string;
}

export const BOND_STYLES: Record<BondKind, BondStyleMeta> = {
  comrades: { label: 'Comrades', stroke: 'var(--bond-comrades)' },
  collaborators: { label: 'Collaborators', stroke: 'var(--bond-collaborators)' },
  lovers: { label: 'Kindred / Lovers', stroke: 'var(--bond-lovers)' },
  kinship: { label: 'Kinship / Shelter', stroke: 'var(--bond-kinship)' },
  mentors: { label: 'Mentor / Bond', stroke: 'var(--bond-mentors)' },
  adversaries: { label: 'Estranged / Tension', stroke: 'var(--bond-adversaries)', dash: '4 3' },
  witness: { label: 'Unspoken Recognition', stroke: 'var(--bond-witness)', dash: '2 3' },
};
