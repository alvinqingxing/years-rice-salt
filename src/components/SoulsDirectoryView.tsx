import { useMemo, useState } from 'react';
import { ArrowRight, Lock, MapPin, Shield } from 'lucide-react';
import type { Incarnation, SoulId } from '../data/types';
import {
  ALL_SOUL_ORDER,
  BOOKS,
  CORE_SOUL_ORDER,
  SOULS,
  getIncarnationsForSoul,
} from '../data/atlasData';
import { SoulGlyph } from './SoulGlyph';
import { WorldviewSpectrum } from './WorldviewSpectrum';
import { WorldviewTrajectoryChart } from './WorldviewTrajectoryChart';

interface SoulsDirectoryViewProps {
  selectedSoulId: SoulId;
  onSelectSoul: (soulId: SoulId) => void;
  onLocateIncarnation: (inc: Incarnation) => void;
  includeExtended?: boolean;
  onToggleExtended?: () => void;
  spoilerMaxBook?: number;
  onUnlockSpoilers?: () => void;
}

export function SoulsDirectoryView({
  selectedSoulId,
  onSelectSoul,
  onLocateIncarnation,
  includeExtended = false,
  onToggleExtended,
  spoilerMaxBook = 10,
  onUnlockSpoilers,
}: SoulsDirectoryViewProps) {
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(-1);

  const visibleSoulOrder = includeExtended ? ALL_SOUL_ORDER : CORE_SOUL_ORDER;
  const effectiveSoulId: SoulId = visibleSoulOrder.includes(selectedSoulId)
    ? selectedSoulId
    : 'B';
  const soul = SOULS[effectiveSoulId];

  const allIncarnations = useMemo(
    () => getIncarnationsForSoul(effectiveSoulId),
    [effectiveSoulId]
  );
  const visibleIncarnations = useMemo(
    () => allIncarnations.filter((i) => i.bookNumber <= spoilerMaxBook),
    [allIncarnations, spoilerMaxBook]
  );
  const hiddenCount = allIncarnations.length - visibleIncarnations.length;

  const safeFromIdx = Math.min(Math.max(0, fromIdx), Math.max(0, visibleIncarnations.length - 1));
  const safeToIdx =
    toIdx < 0 || toIdx >= visibleIncarnations.length
      ? Math.max(0, visibleIncarnations.length - 1)
      : toIdx;

  const startInc = visibleIncarnations[safeFromIdx] ?? visibleIncarnations[0];
  const endInc = visibleIncarnations[safeToIdx] ?? visibleIncarnations[visibleIncarnations.length - 1];

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-8 md:py-10 space-y-10">
      {/* Header & lineage switcher */}
      <div className="border-b border-[var(--color-hairline)] pb-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[var(--color-ink-muted)]">
              The Jati · Recurring Initial-Letter Lineages
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-[var(--color-ink)] leading-[1.08] mt-1.5 text-balance">
              Profiles of the Returning Souls
            </h1>
            <p className="text-[14.5px] leading-relaxed text-[var(--color-ink-muted)] mt-2.5">
              In Kim Stanley Robinson’s novel, each recurring consciousness preserves the initial
              letter of its name across centuries—changing body, gender, nation, and belief while
              carrying forward one unresolved karmic question.
            </p>
          </div>

          {onToggleExtended && (
            <button
              type="button"
              aria-pressed={includeExtended}
              onClick={onToggleExtended}
              className={`min-h-[44px] lg:min-h-0 self-start md:self-auto px-3.5 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                includeExtended
                  ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                  : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] border-[var(--color-hairline)] hover:text-[var(--color-ink)]'
              }`}
            >
              {includeExtended ? 'Extended Jati (+ S, Z) On' : 'Show Extended Jati (+ S, Z)'}
            </button>
          )}
        </div>

        {/* Compact horizontal snap-scroll soul pills on mobile (< sm) so dossier + trajectory chart sit above the fold */}
        <div
          className="sm:hidden flex items-center gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1"
          role="group"
          aria-label="Choose soul lineage"
        >
          {visibleSoulOrder.map((id) => {
            const s = SOULS[id];
            const isActive = id === effectiveSoulId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectSoul(id);
                  setFromIdx(0);
                  setToIdx(-1);
                }}
                className={`snap-start min-h-[44px] px-3.5 py-2 inline-flex items-center gap-2 border shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                    : 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] border-[var(--color-hairline)]'
                }`}
              >
                <SoulGlyph soulId={id} size={18} withLetter />
                <span className="font-display text-lg font-semibold leading-none">
                  {s.archetype}
                </span>
              </button>
            );
          })}
        </div>

        {/* Multi-column lineage cards on sm+ */}
        <div
          className={`hidden sm:grid sm:grid-cols-2 ${
            includeExtended ? 'lg:grid-cols-6' : 'lg:grid-cols-4'
          } gap-3`}
        >
          {visibleSoulOrder.map((id) => {
            const s = SOULS[id];
            const isActive = id === effectiveSoulId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectSoul(id);
                  setFromIdx(0);
                  setToIdx(-1);
                }}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--color-paper-soft)] border-[var(--color-ink)]'
                    : 'bg-transparent border-[var(--color-hairline)] hover:bg-[var(--color-limestone)]/45'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <SoulGlyph soulId={id} size={22} withLetter />
                  <div>
                    <div className="font-display text-2xl font-semibold leading-none text-[var(--color-ink)]">
                      {s.archetype}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[var(--color-ink-muted)] mt-2 leading-snug">
                  {s.epithet}
                </p>
                {s.tier === 'extended' && (
                  <span className="inline-block mt-1.5 font-mono text-[10px] text-[var(--color-ink-faint)]">
                    Extended jati
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-column dossier & worldview evolution comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)]">
                <SoulGlyph soulId={soul.id} size={15} withLetter />
                <span style={{ color: soul.color }} className="font-medium">
                  Lineage {soul.letter}
                </span>
                <span aria-hidden="true">·</span>
                <span>{visibleIncarnations.length} Recorded Lives</span>
              </div>
              <h2 className="font-display text-4xl font-semibold text-[var(--color-ink)] mt-2">
                {soul.archetype}
              </h2>
              <p className="font-display italic text-xl text-[var(--color-ink-muted)] mt-2 leading-snug">
                “{soul.karmicQuestion}”
              </p>
            </div>

            <p className="text-[14px] leading-[1.75] text-[var(--color-ink)] border-t border-[var(--color-hairline)] pt-4">
              {spoilerMaxBook < 10
                ? `Full seven-century lineage arc is veiled while the Spoiler Shield is set to Book ${BOOKS[spoilerMaxBook - 1]?.roman}. Explore the recorded lives to the right without revealing later eras.`
                : soul.evolutionSummary}
            </p>

            <div className="grid grid-cols-1 gap-3 border-t border-[var(--color-hairline)] pt-4 text-[13px]">
              <div>
                <div className="text-[11px] font-mono text-[var(--color-ink-faint)]">Origin</div>
                <div className="text-[var(--color-ink)] mt-0.5">{soul.startingStance}</div>
              </div>
              {spoilerMaxBook >= 10 && (
                <div>
                  <div className="text-[11px] font-mono text-[var(--color-ink-faint)]">
                    2088 Horizon
                  </div>
                  <div className="text-[var(--color-ink)] mt-0.5">{soul.endingStance}</div>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Worldview Drift Comparator */}
          {startInc && endInc && (
            <div className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-6 space-y-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                  Compare Two Lives
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                  Open ring shows the earlier life; filled circle marks the later life.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <select
                  value={safeFromIdx}
                  onChange={(e) => setFromIdx(Number(e.target.value))}
                  aria-label="Compare earlier incarnation"
                  className="flex-1 bg-[var(--color-paper)] border border-[var(--color-hairline)] px-2.5 py-2 text-[var(--color-ink)] font-body"
                >
                  {visibleIncarnations.map((inc, idx) => (
                    <option key={inc.id} value={idx}>
                      Book {BOOKS[inc.bookNumber - 1]?.roman} · {inc.name}
                    </option>
                  ))}
                </select>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--color-ink-faint)] shrink-0" />
                <select
                  value={safeToIdx}
                  onChange={(e) => setToIdx(Number(e.target.value))}
                  aria-label="Compare later incarnation"
                  className="flex-1 bg-[var(--color-paper)] border border-[var(--color-hairline)] px-2.5 py-2 text-[var(--color-ink)] font-body"
                >
                  {visibleIncarnations.map((inc, idx) => (
                    <option key={inc.id} value={idx}>
                      Book {BOOKS[inc.bookNumber - 1]?.roman} · {inc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <WorldviewSpectrum
                  axes={endInc.axes}
                  color={soul.color}
                  compareAxes={startInc.axes}
                  compareColor={soul.color}
                />
              </div>

              <div className="flex justify-between gap-4 pt-3 border-t border-[var(--color-hairline)] text-xs text-[var(--color-ink-muted)]">
                <span>
                  <span className="font-medium text-[var(--color-ink)]">{startInc.name}</span> —{' '}
                  {startInc.worldviewTitle}
                </span>
                <span className="text-right">
                  <span className="font-medium text-[var(--color-ink)]">{endInc.name}</span> —{' '}
                  {endInc.worldviewTitle}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right column: Multi-Century Trajectory Chart + Chronological Ledger */}
        <div className="lg:col-span-7 space-y-6">
          <WorldviewTrajectoryChart
            selectedSoulId={effectiveSoulId}
            includeExtended={includeExtended}
            spoilerMaxBook={spoilerMaxBook}
            onLocateIncarnation={onLocateIncarnation}
          />

          {hiddenCount > 0 && (
            <div className="p-4 bg-[var(--color-limestone)]/70 border border-[var(--color-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-ink-muted)]">
              <span className="inline-flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--color-soul-b)] shrink-0" aria-hidden="true" />
                <span>
                  Spoiler Shield hides {hiddenCount} later incarnation{hiddenCount === 1 ? '' : 's'}{' '}
                  after Book {BOOKS[spoilerMaxBook - 1]?.roman}.
                </span>
              </span>
              {onUnlockSpoilers && (
                <button
                  type="button"
                  onClick={onUnlockSpoilers}
                  className="text-[var(--color-ink)] underline underline-offset-4 hover:opacity-75 cursor-pointer"
                >
                  Reveal all eras
                </button>
              )}
            </div>
          )}

          <div className="divide-y divide-[var(--color-hairline)] border-t border-b border-[var(--color-hairline)]">
            {visibleIncarnations.map((inc) => {
              const book = BOOKS.find((b) => b.number === inc.bookNumber) ?? BOOKS[0];
              return (
                <article key={inc.id} className="py-5 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
                        <span>Book {book.roman}</span>
                        <span aria-hidden="true">·</span>
                        <span>{inc.yearsLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{inc.form}</span>
                        {inc.rebornFromId && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--color-soul-k)]">Mid-book rebirth</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)] mt-1">
                        {inc.name}
                        {inc.secondaryName && (
                          <span className="text-base italic font-normal text-[var(--color-ink-muted)] ml-2">
                            ({inc.secondaryName})
                          </span>
                        )}
                      </h3>
                      <div className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                        {inc.station} · {inc.placeName} ({inc.modernPlaceName})
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onLocateIncarnation(inc)}
                      className="min-h-[44px] sm:min-h-0 flex items-center gap-1.5 px-3.5 sm:px-3 py-2 sm:py-1.5 border border-[var(--color-hairline)] text-xs text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Locate on Atlas</span>
                    </button>
                  </div>

                  <p className="text-[14px] leading-relaxed text-[var(--color-ink)] max-w-2xl">
                    {inc.bio}
                  </p>
                  <p className="text-[12.5px] text-[var(--color-ink-muted)] italic">
                    {inc.worldviewTitle}: {inc.worldviewNote}
                  </p>
                </article>
              );
            })}

            {hiddenCount > 0 && (
              <div className="py-5 flex items-center gap-2 text-xs font-mono text-[var(--color-ink-faint)]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {hiddenCount} future incarnation{hiddenCount === 1 ? '' : 's'} masked beyond Book{' '}
                  {BOOKS[spoilerMaxBook - 1]?.roman}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
