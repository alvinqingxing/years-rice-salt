import { useMemo, useState } from 'react';
import type { EraRelationship, Incarnation, SoulId } from '../data/types';
import { ALL_SOUL_ORDER, CORE_SOUL_ORDER, SOULS } from '../data/atlasData';
import { BOND_STYLES } from '../data/bondStyles';

interface RelationshipArcsProps {
  relationships: EraRelationship[];
  incarnations: Incarnation[];
  activeSoul?: SoulId | null;
  includeExtended?: boolean;
  onSelectSoul?: (soulId: SoulId) => void;
}

export function RelationshipArcs({
  relationships,
  incarnations,
  activeSoul,
  includeExtended = false,
  onSelectSoul,
}: RelationshipArcsProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const visibleSouls = useMemo(
    () => (includeExtended ? ALL_SOUL_ORDER : CORE_SOUL_ORDER),
    [includeExtended]
  );

  const visibleRels = useMemo(
    () =>
      relationships.filter(
        (r) => visibleSouls.includes(r.from) && visibleSouls.includes(r.to)
      ),
    [relationships, visibleSouls]
  );

  const positions = useMemo<Record<SoulId, { x: number; y: number }>>(() => {
    if (!includeExtended) {
      return {
        B: { x: 80, y: 56 },
        K: { x: 240, y: 56 },
        I: { x: 240, y: 158 },
        P: { x: 80, y: 158 },
        S: { x: 160, y: 34 },
        Z: { x: 160, y: 180 },
      };
    }
    // Regular hexagon layout for 6-soul extended jati
    const cx = 160;
    const cy = 108;
    const rx = 98;
    const ry = 66;
    const map = {} as Record<SoulId, { x: number; y: number }>;
    ALL_SOUL_ORDER.forEach((id, idx) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / ALL_SOUL_ORDER.length;
      map[id] = {
        x: Math.round(cx + Math.cos(angle) * rx),
        y: Math.round(cy + Math.sin(angle) * ry),
      };
    });
    return map;
  }, [includeExtended]);

  const selectedRel =
    visibleRels.find((r) => `${r.from}-${r.to}` === hoveredKey) ??
    (activeSoul
      ? visibleRels.find((r) => r.from === activeSoul || r.to === activeSoul)
      : visibleRels[0]);

  return (
    <div className="space-y-3">
      <div className="relative w-full bg-[var(--color-paper-soft)] border border-[var(--color-hairline)]">
        <svg
          viewBox="0 0 320 216"
          className="w-full h-auto block"
          role="img"
          aria-label="Soul relationship constellation diagram"
        >
          <circle
            cx="160"
            cy="108"
            r="74"
            fill="none"
            stroke="var(--color-hairline)"
            strokeWidth="0.8"
            strokeDasharray="2 4"
          />

          {/* Relationship links */}
          {visibleRels.map((rel) => {
            const key = `${rel.from}-${rel.to}`;
            const p1 = positions[rel.from];
            const p2 = positions[rel.to];
            const style = BOND_STYLES[rel.kind];
            const isHighlighted =
              hoveredKey === key ||
              (!hoveredKey &&
                selectedRel &&
                selectedRel.from === rel.from &&
                selectedRel.to === rel.to);
            const isDimmed =
              hoveredKey !== null
                ? hoveredKey !== key
                : activeSoul
                  ? rel.from !== activeSoul && rel.to !== activeSoul
                  : false;

            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const dx = 160 - mx;
            const dy = 108 - my;
            const cx = mx + dx * 0.25;
            const cy = my + dy * 0.25;

            return (
              <g
                key={key}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${rel.from} to ${rel.to}: ${rel.label} (${style.label})`}
                onMouseEnter={() => setHoveredKey(key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(key)}
                onClick={() => setHoveredKey(key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setHoveredKey(key);
                  } else if (e.key === ' ') {
                    e.preventDefault();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === ' ') {
                    setHoveredKey(key);
                  }
                }}
              >
                <path
                  d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="16"
                />
                <path
                  d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth={isHighlighted ? 2.4 : 1.35}
                  strokeDasharray={style.dash}
                  opacity={isDimmed ? 0.18 : isHighlighted ? 1 : 0.65}
                  className="arc-fade"
                />
              </g>
            );
          })}

          {/* Soul nodes */}
          {visibleSouls.map((id) => {
            const soul = SOULS[id];
            const pos = positions[id];
            const inc = incarnations.find((i) => i.soulId === id);
            const isSelected = activeSoul === id;
            const hasPresence = Boolean(inc);
            const labelAbove = pos.y < 108;

            return (
              <g
                key={id}
                className={hasPresence ? 'cursor-pointer' : 'cursor-default'}
                role={hasPresence && onSelectSoul ? 'button' : undefined}
                tabIndex={hasPresence && onSelectSoul ? 0 : undefined}
                aria-label={
                  inc
                    ? `${inc.name}, ${soul.archetype} (${id})`
                    : `${soul.archetype} (${id}) — unrecorded in this era`
                }
                onClick={() => hasPresence && onSelectSoul?.(id)}
                onKeyDown={(e) => {
                  if (!hasPresence || !onSelectSoul) return;
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onSelectSoul(id);
                  } else if (e.key === ' ') {
                    e.preventDefault();
                  }
                }}
                onKeyUp={(e) => {
                  if (hasPresence && onSelectSoul && e.key === ' ') {
                    onSelectSoul(id);
                  }
                }}
                opacity={hasPresence || isSelected ? 1 : 0.35}
              >
                {isSelected && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="20"
                    fill="none"
                    stroke={soul.color}
                    strokeWidth="1"
                    opacity="0.45"
                  />
                )}
                {soul.shape === 'circle' && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="13"
                    fill={soul.color}
                    stroke="var(--color-glyph-halo)"
                    strokeWidth="2"
                  />
                )}
                {soul.shape === 'diamond' && (
                  <polygon
                    points={`${pos.x},${pos.y - 15} ${pos.x + 15},${pos.y} ${pos.x},${pos.y + 15} ${pos.x - 15},${pos.y}`}
                    fill={soul.color}
                    stroke="var(--color-glyph-halo)"
                    strokeWidth="2"
                  />
                )}
                {soul.shape === 'square' && (
                  <rect
                    x={pos.x - 12}
                    y={pos.y - 12}
                    width="24"
                    height="24"
                    fill={soul.color}
                    stroke="var(--color-glyph-halo)"
                    strokeWidth="2"
                  />
                )}
                {soul.shape === 'triangle' && (
                  <polygon
                    points={`${pos.x},${pos.y - 15} ${pos.x + 15},${pos.y + 11} ${pos.x - 15},${pos.y + 11}`}
                    fill={soul.color}
                    stroke="var(--color-glyph-halo)"
                    strokeWidth="2"
                  />
                )}
                {soul.shape === 'hexagon' && (
                  <polygon
                    points={`${pos.x},${pos.y - 14} ${pos.x + 12},${pos.y - 7} ${pos.x + 12},${pos.y + 7} ${pos.x},${pos.y + 14} ${pos.x - 12},${pos.y + 7} ${pos.x - 12},${pos.y - 7}`}
                    fill={soul.color}
                    stroke="var(--color-glyph-halo)"
                    strokeWidth="2"
                  />
                )}
                {soul.shape === 'pentagon' && (
                  <polygon
                    points={`${pos.x},${pos.y - 14} ${pos.x + 13},${pos.y - 4} ${pos.x + 8},${pos.y + 12} ${pos.x - 8},${pos.y + 12} ${pos.x - 13},${pos.y - 4}`}
                    fill={soul.color}
                    stroke="var(--color-glyph-halo)"
                    strokeWidth="2"
                  />
                )}
                <text
                  x={pos.x}
                  y={soul.shape === 'triangle' ? pos.y + 5.5 : pos.y + 4}
                  textAnchor="middle"
                  fill="var(--color-glyph-text)"
                  fontSize="11"
                  fontWeight="500"
                  fontFamily="var(--font-mono)"
                >
                  {soul.letter}
                </text>
                <text
                  x={pos.x}
                  y={labelAbove ? pos.y - 21 : pos.y + 27}
                  textAnchor="middle"
                  fill="var(--color-ink)"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="var(--font-display)"
                >
                  {inc ? inc.name.split(' ')[0] : 'Unrecorded'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active relationship note */}
      {selectedRel && (
        <div className="pt-1 border-t border-[var(--color-hairline)]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-ink-muted)] mt-2">
            <span className="font-mono font-medium text-[var(--color-ink)]">
              {selectedRel.from} &harr; {selectedRel.to}
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedRel.label}</span>
            <span aria-hidden="true">·</span>
            <span>{BOND_STYLES[selectedRel.kind].label}</span>
          </div>
          <p className="text-[13px] leading-relaxed text-[var(--color-ink-muted)] mt-1.5">
            {selectedRel.summary}
          </p>
        </div>
      )}
    </div>
  );
}
