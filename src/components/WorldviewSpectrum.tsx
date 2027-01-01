import type { WorldviewAxes } from '../data/types';

interface AxisDef {
  key: keyof WorldviewAxes;
  left: string;
  right: string;
}

const AXES: AxisDef[] = [
  { key: 'empiricism', left: 'Devotion', right: 'Empiricism' },
  { key: 'solidarity', left: 'Solitude', right: 'Solidarity' },
  { key: 'agency', left: 'Endurance', right: 'Reform' },
  { key: 'compassion', left: 'Detachment', right: 'Compassion' },
];

interface WorldviewSpectrumProps {
  axes: WorldviewAxes;
  color: string;
  compareAxes?: WorldviewAxes;
  compareColor?: string;
  compact?: boolean;
}

export function WorldviewSpectrum({
  axes,
  color,
  compareAxes,
  compareColor = 'var(--color-ink-faint)',
  compact = false,
}: WorldviewSpectrumProps) {
  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3.5'}>
      {AXES.map((axis) => {
        const value = Math.max(0, Math.min(100, axes[axis.key]));
        const compareVal = compareAxes
          ? Math.max(0, Math.min(100, compareAxes[axis.key]))
          : null;

        return (
          <div key={axis.key} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-[12px] text-[var(--color-ink-muted)]">
              <span>{axis.left}</span>
              <span>{axis.right}</span>
            </div>
            <div className="relative h-3 flex items-center">
              <div className="w-full h-px bg-[var(--color-hairline)]" />
              {/* Center equilibrium tick */}
              <div className="absolute left-1/2 -translate-x-1/2 h-2 w-px bg-[var(--color-parchment)]" />
              {/* Delta connector if comparing */}
              {compareVal !== null && (
                <div
                  className="absolute h-[2px] opacity-35 transition-all duration-300"
                  style={{
                    left: `${Math.min(value, compareVal)}%`,
                    width: `${Math.abs(value - compareVal)}%`,
                    backgroundColor: color,
                  }}
                />
              )}
              {compareVal !== null && (
                <span
                  className="absolute -translate-x-1/2 w-2 h-2 rounded-full bg-[var(--color-paper)] transition-all duration-300"
                  style={{
                    left: `${compareVal}%`,
                    border: `1.5px solid ${compareColor}`,
                  }}
                  title={`Earlier era stance: ${compareVal}`}
                />
              )}
              <span
                className="absolute -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300"
                style={{
                  left: `${value}%`,
                  backgroundColor: color,
                  boxShadow: '0 0 0 2px var(--color-paper)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
