import { useMemo, useState } from 'react';
import type { Incarnation, SoulId, WorldviewAxes } from '../data/types';
import {
  ALL_SOUL_ORDER,
  BOOKS,
  CORE_SOUL_ORDER,
  SOULS,
  getIncarnationsForSoul,
} from '../data/atlasData';

type AxisKey = keyof WorldviewAxes;

const AXIS_META: Record<AxisKey, { label: string; color: string; dash?: string }> = {
  empiricism: { label: 'Empiricism', color: 'var(--color-soul-i)' },
  solidarity: { label: 'Solidarity', color: 'var(--color-soul-b)' },
  agency: { label: 'Reform Agency', color: 'var(--color-soul-k)', dash: '5 3' },
  compassion: { label: 'Compassion', color: 'var(--color-soul-p)', dash: '2 2.5' },
};

const AXIS_KEYS: AxisKey[] = ['empiricism', 'solidarity', 'agency', 'compassion'];

interface WorldviewTrajectoryChartProps {
  selectedSoulId: SoulId;
  includeExtended?: boolean;
  spoilerMaxBook?: number;
  onLocateIncarnation: (inc: Incarnation) => void;
}

const W = 680;
const H = 230;
const PAD_L = 38;
const PAD_R = 20;
const PAD_T = 18;
const PAD_B = 34;

export function WorldviewTrajectoryChart({
  selectedSoulId,
  includeExtended = false,
  spoilerMaxBook = 10,
  onLocateIncarnation,
}: WorldviewTrajectoryChartProps) {
  const [chartMode, setChartMode] = useState<'single-soul' | 'compare-souls'>('single-soul');
  const [compareAxis, setCompareAxis] = useState<AxisKey>('compassion');

  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const xForOrder = (order: number) => {
    const clamped = Math.max(1, Math.min(10, order));
    return PAD_L + ((clamped - 1) / 9) * plotW;
  };
  const yForVal = (val: number) => PAD_T + (1 - val / 100) * plotH;

  const singleSoulSeq = useMemo(
    () =>
      getIncarnationsForSoul(selectedSoulId).filter((i) => i.bookNumber <= spoilerMaxBook),
    [selectedSoulId, spoilerMaxBook]
  );

  const soulList = includeExtended ? ALL_SOUL_ORDER : CORE_SOUL_ORDER;

  const compareSeries = useMemo(
    () =>
      soulList.map((sid) => ({
        soulId: sid,
        soul: SOULS[sid],
        points: getIncarnationsForSoul(sid).filter((i) => i.bookNumber <= spoilerMaxBook),
      })),
    [soulList, spoilerMaxBook]
  );

  return (
    <div className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            Seven-Century Trajectory
          </h3>
          <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
            {chartMode === 'single-soul'
              ? `All four worldview axes across ${SOULS[selectedSoulId].archetype}’s recorded lives.`
              : `Comparing ${AXIS_META[compareAxis].label.toLowerCase()} across recurring souls from Book I to Book X.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-[var(--color-limestone)] p-0.5 border border-[var(--color-hairline)] text-xs">
            <button
              type="button"
              onClick={() => setChartMode('single-soul')}
              className={`min-h-[40px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 cursor-pointer transition-colors ${
                chartMode === 'single-soul'
                  ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] font-medium'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {SOULS[selectedSoulId].letter} · 4 Axes
            </button>
            <button
              type="button"
              onClick={() => setChartMode('compare-souls')}
              className={`min-h-[40px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 cursor-pointer transition-colors ${
                chartMode === 'compare-souls'
                  ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] font-medium'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              Compare Souls
            </button>
          </div>

          {chartMode === 'compare-souls' && (
            <select
              value={compareAxis}
              onChange={(e) => setCompareAxis(e.target.value as AxisKey)}
              aria-label="Choose worldview axis to compare"
              className="min-h-[40px] sm:min-h-0 bg-[var(--color-paper)] border border-[var(--color-hairline)] px-2.5 py-1 text-xs text-[var(--color-ink)] cursor-pointer"
            >
              {AXIS_KEYS.map((k) => (
                <option key={k} value={k}>
                  {AXIS_META[k].label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Multi-century worldview evolution line chart"
      >
        {/* Horizontal gridlines */}
        {[0, 25, 50, 75, 100].map((v) => {
          const y = yForVal(v);
          return (
            <g key={v}>
              <line
                x1={PAD_L}
                y1={y}
                x2={W - PAD_R}
                y2={y}
                stroke={v === 50 ? 'var(--chart-midline)' : 'var(--chart-grid)'}
                strokeWidth={v === 50 ? 1 : 0.7}
                strokeDasharray={v === 50 ? '3 3' : undefined}
              />
              <text
                x={PAD_L - 8}
                y={y + 3}
                textAnchor="end"
                fontFamily="var(--font-mono)"
                fontSize="8.5"
                fill="var(--color-ink-faint)"
              >
                {v}
              </text>
            </g>
          );
        })}

        {/* Vertical book ticks */}
        {BOOKS.map((b) => {
          const x = xForOrder(b.number);
          const locked = b.number > spoilerMaxBook;
          return (
            <g key={b.number} opacity={locked ? 0.35 : 1}>
              <line
                x1={x}
                y1={PAD_T}
                x2={x}
                y2={H - PAD_B}
                stroke="var(--chart-grid)"
                strokeWidth="0.7"
              />
              <text
                x={x}
                y={H - 14}
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontSize="11.5"
                fontWeight="600"
                fill="var(--color-ink)"
              >
                {b.roman}
              </text>
              <text
                x={x}
                y={H - 3}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="7.5"
                fill="var(--color-ink-faint)"
              >
                {b.startYear}
              </text>
            </g>
          );
        })}

        {/* Series lines + clickable data points */}
        {chartMode === 'single-soul'
          ? AXIS_KEYS.map((axisKey) => {
              const meta = AXIS_META[axisKey];
              if (singleSoulSeq.length === 0) return null;
              const d = singleSoulSeq
                .map(
                  (inc, idx) =>
                    `${idx === 0 ? 'M' : 'L'} ${xForOrder(inc.order)} ${yForVal(inc.axes[axisKey])}`
                )
                .join(' ');
              return (
                <g key={axisKey}>
                  <path
                    d={d}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth="1.9"
                    strokeDasharray={meta.dash}
                    opacity="0.9"
                  />
                  {singleSoulSeq.map((inc) => (
                    <circle
                      key={`${axisKey}-${inc.id}`}
                      cx={xForOrder(inc.order)}
                      cy={yForVal(inc.axes[axisKey])}
                      r="3.6"
                      fill="var(--color-paper-soft)"
                      stroke={meta.color}
                      strokeWidth="1.8"
                      className="cursor-pointer"
                      onClick={() => onLocateIncarnation(inc)}
                    >
                      <title>
                        {inc.name} (Book {BOOKS[inc.bookNumber - 1]?.roman}): {meta.label}{' '}
                        {inc.axes[axisKey]}
                      </title>
                    </circle>
                  ))}
                </g>
              );
            })
          : compareSeries.map(({ soulId, soul, points }) => {
              if (points.length === 0) return null;
              const isFocus = soulId === selectedSoulId;
              const d = points
                .map(
                  (inc, idx) =>
                    `${idx === 0 ? 'M' : 'L'} ${xForOrder(inc.order)} ${yForVal(inc.axes[compareAxis])}`
                )
                .join(' ');
              return (
                <g key={soulId} opacity={isFocus ? 1 : 0.6}>
                  <path
                    d={d}
                    fill="none"
                    stroke={soul.color}
                    strokeWidth={isFocus ? 2.5 : 1.5}
                  />
                  {points.map((inc) => (
                    <circle
                      key={`${soulId}-${inc.id}`}
                      cx={xForOrder(inc.order)}
                      cy={yForVal(inc.axes[compareAxis])}
                      r={isFocus ? 4 : 3}
                      fill={isFocus ? soul.color : 'var(--color-paper-soft)'}
                      stroke={soul.color}
                      strokeWidth="1.6"
                      className="cursor-pointer"
                      onClick={() => onLocateIncarnation(inc)}
                    >
                      <title>
                        {inc.name} ({soul.archetype}, Book {BOOKS[inc.bookNumber - 1]?.roman}):{' '}
                        {AXIS_META[compareAxis].label} {inc.axes[compareAxis]}
                      </title>
                    </circle>
                  ))}
                </g>
              );
            })}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-[var(--color-hairline)] text-[11px] text-[var(--color-ink-muted)]">
        {chartMode === 'single-soul'
          ? AXIS_KEYS.map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <svg width="16" height="6" aria-hidden="true">
                  <line
                    x1="0"
                    y1="3"
                    x2="16"
                    y2="3"
                    stroke={AXIS_META[k].color}
                    strokeWidth="2"
                    strokeDasharray={AXIS_META[k].dash}
                  />
                </svg>
                <span>{AXIS_META[k].label}</span>
              </span>
            ))
          : soulList.map((sid) => (
              <span key={sid} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: SOULS[sid].color }}
                  aria-hidden="true"
                />
                <span>
                  {sid} · {SOULS[sid].archetype}
                </span>
              </span>
            ))}
      </div>
    </div>
  );
}
