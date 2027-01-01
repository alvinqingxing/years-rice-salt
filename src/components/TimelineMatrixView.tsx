import { useState } from 'react';
import { Lock, MapPin, Shield } from 'lucide-react';
import type { Incarnation, SoulId, WorldviewAxes } from '../data/types';
import {
  ALL_SOUL_ORDER,
  BARDO_INTERLUDES,
  BOOKS,
  CORE_SOUL_ORDER,
  SOULS,
  getIncarnationsForBook,
} from '../data/atlasData';
import { SoulGlyph } from './SoulGlyph';

type MatrixMode = 'incarnations' | 'worldviews' | 'relationships';
type AxisFilter = 'all' | keyof WorldviewAxes;

interface TimelineMatrixViewProps {
  currentBookNumber: number;
  includeExtended?: boolean;
  onToggleExtended?: () => void;
  spoilerMaxBook?: number;
  onUnlockSpoilers?: () => void;
  onSelectBookAndLocate: (bookNumber: number, inc?: Incarnation) => void;
  onOpenEraFolio: (bookNumber: number) => void;
  onOpenSoul: (soulId: SoulId) => void;
  onOpenBardo?: () => void;
}

const CORE_BOND_PAIRS: { from: SoulId; to: SoulId; label: string }[] = [
  { from: 'B', to: 'K', label: 'B ↔ K' },
  { from: 'K', to: 'I', label: 'K ↔ I' },
  { from: 'B', to: 'I', label: 'B ↔ I' },
  { from: 'B', to: 'P', label: 'B ↔ P' },
  { from: 'K', to: 'P', label: 'K ↔ P' },
  { from: 'I', to: 'P', label: 'I ↔ P' },
];

const EXTENDED_BOND_PAIRS: { from: SoulId; to: SoulId; label: string }[] = [
  { from: 'K', to: 'S', label: 'K ↔ S' },
  { from: 'I', to: 'S', label: 'I ↔ S' },
  { from: 'B', to: 'S', label: 'B ↔ S' },
  { from: 'K', to: 'Z', label: 'K ↔ Z' },
  { from: 'B', to: 'Z', label: 'B ↔ Z' },
];

const AXIS_LABELS: Record<keyof WorldviewAxes, { short: string; full: string }> = {
  empiricism: { short: 'Emp', full: 'Empiricism' },
  solidarity: { short: 'Sol', full: 'Solidarity' },
  agency: { short: 'Ref', full: 'Reform Agency' },
  compassion: { short: 'Comp', full: 'Compassion' },
};

export function TimelineMatrixView({
  currentBookNumber,
  includeExtended = false,
  onToggleExtended,
  spoilerMaxBook = 10,
  onUnlockSpoilers,
  onSelectBookAndLocate,
  onOpenEraFolio,
  onOpenSoul,
  onOpenBardo,
}: TimelineMatrixViewProps) {
  const [mode, setMode] = useState<MatrixMode>('incarnations');
  const [axisFilter, setAxisFilter] = useState<AxisFilter>('all');
  const [activeCell, setActiveCell] = useState<Incarnation | null>(null);

  const selectedBook = BOOKS.find((b) => b.number === currentBookNumber) ?? BOOKS[0];
  const activeSouls = includeExtended ? ALL_SOUL_ORDER : CORE_SOUL_ORDER;
  const bondPairs = includeExtended
    ? [...CORE_BOND_PAIRS, ...EXTENDED_BOND_PAIRS]
    : CORE_BOND_PAIRS;

  const displayedAxes: (keyof WorldviewAxes)[] =
    axisFilter === 'all'
      ? ['empiricism', 'solidarity', 'agency', 'compassion']
      : [axisFilter];

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-8 md:py-10 space-y-7">
      {/* Header & mode switch */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-[var(--color-hairline)] pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
            1405–2088 · Ten Books &amp; {activeSouls.length} Lineages
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-[var(--color-ink)] leading-[1.08] mt-1.5 text-balance">
            Chronology of Reincarnation
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[var(--color-ink-muted)] mt-2.5">
            Compare how the recurring souls cross genders, species, empires, and centuries—from
            plague-emptied Firanja to the Pacific rim of the twenty-first century.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start xl:self-auto">
          <div
            className="inline-flex items-center bg-[var(--color-limestone)] p-1 border border-[var(--color-hairline)]"
            role="tablist"
            aria-label="Timeline matrix view mode"
          >
            {(
              [
                { id: 'incarnations', label: 'Incarnations' },
                { id: 'worldviews', label: 'Worldviews' },
                { id: 'relationships', label: 'Relationships' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  mode === tab.id
                    ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mode === 'worldviews' && (
            <select
              value={axisFilter}
              onChange={(e) => setAxisFilter(e.target.value as AxisFilter)}
              aria-label="Filter displayed worldview axes"
              className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] px-3 py-2 text-xs text-[var(--color-ink)] cursor-pointer"
            >
              <option value="all">All 4 axes</option>
              <option value="empiricism">Empiricism only</option>
              <option value="solidarity">Solidarity only</option>
              <option value="agency">Reform Agency only</option>
              <option value="compassion">Compassion only</option>
            </select>
          )}

          {onToggleExtended && (
            <button
              type="button"
              aria-pressed={includeExtended}
              onClick={onToggleExtended}
              className={`px-3 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                includeExtended
                  ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                  : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] border-[var(--color-hairline)] hover:text-[var(--color-ink)]'
              }`}
            >
              {includeExtended ? '+ S, Z On' : '+ S, Z Souls'}
            </button>
          )}
        </div>
      </div>

      {spoilerMaxBook < 10 && (
        <div className="p-3.5 bg-[var(--color-limestone)]/70 border border-[var(--color-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-ink-muted)]">
          <span className="inline-flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--color-soul-b)] shrink-0" aria-hidden="true" />
            <span>
              Spoiler Shield active: Books beyond <strong>{BOOKS[spoilerMaxBook - 1]?.roman}</strong>{' '}
              are veiled.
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

      {/* Scrollable Horizontal Matrix */}
      <div className="overflow-x-auto panel-scroll border border-[var(--color-hairline)] bg-[var(--color-paper-soft)]">
        <div className="min-w-[1180px]">
          {/* Column headers: Books I–X */}
          <div className="grid grid-cols-[180px_repeat(10,minmax(108px,1fr))] border-b border-[var(--color-hairline)] bg-[var(--color-limestone)]/55">
            <div className="p-3.5 text-xs font-mono text-[var(--color-ink-muted)] flex items-end">
              {mode === 'relationships' ? 'Soul Pair' : 'Lineage'}
            </div>
            {BOOKS.map((book) => {
              const isCurrent = book.number === currentBookNumber;
              const locked = book.number > spoilerMaxBook;
              return (
                <button
                  key={book.number}
                  type="button"
                  disabled={locked}
                  onClick={() => onOpenEraFolio(book.number)}
                  className={`p-3 text-left border-l border-[var(--color-hairline)] transition-colors ${
                    locked
                      ? 'opacity-50 cursor-not-allowed'
                      : isCurrent
                        ? 'bg-[var(--color-paper-soft)] cursor-pointer hover:bg-[var(--color-limestone)]'
                        : 'cursor-pointer hover:bg-[var(--color-limestone)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-display text-lg font-semibold text-[var(--color-ink)] leading-none inline-flex items-center gap-1">
                      <span>{book.roman}</span>
                      {locked && <Lock className="w-3 h-3 text-[var(--color-ink-faint)]" />}
                    </span>
                    <span className="font-mono text-[10.5px] text-[var(--color-ink-faint)] tabular-nums">
                      {locked ? '···' : book.startYear}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-[var(--color-ink-muted)] leading-snug mt-1 line-clamp-2">
                    {locked ? 'Masked by shield' : book.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Rows: Incarnations or Worldviews */}
          {mode !== 'relationships' &&
            activeSouls.map((soulId) => {
              const soul = SOULS[soulId];
              return (
                <div
                  key={soulId}
                  className="grid grid-cols-[180px_repeat(10,minmax(108px,1fr))] border-b border-[var(--color-hairline)] last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => onOpenSoul(soulId)}
                    className="p-4 text-left flex flex-col justify-between gap-2 hover:bg-[var(--color-limestone)]/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <SoulGlyph soulId={soulId} size={18} withLetter />
                      <span className="font-display text-xl font-semibold text-[var(--color-ink)]">
                        {soul.archetype}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--color-ink-muted)] leading-snug">
                      {soul.epithet}
                    </p>
                  </button>

                  {BOOKS.map((book) => {
                    if (book.number > spoilerMaxBook) {
                      return (
                        <div
                          key={book.number}
                          className="p-3 border-l border-[var(--color-hairline)]/70 bg-[var(--color-limestone)]/25 flex items-center justify-center text-[var(--color-ink-faint)]/50"
                          aria-label={`Book ${book.roman} veiled by spoiler shield`}
                        >
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        </div>
                      );
                    }

                    const matches = getIncarnationsForBook(book.number, includeExtended).filter(
                      (i) => i.soulId === soulId
                    );

                    if (matches.length === 0) {
                      return (
                        <div
                          key={book.number}
                          className="p-3 border-l border-[var(--color-hairline)]/70 text-[11px] italic text-[var(--color-ink-faint)] flex items-center"
                        >
                          Unrecorded
                        </div>
                      );
                    }

                    // Support both single and mid-book double incarnations cleanly
                    return (
                      <div
                        key={book.number}
                        className="border-l border-[var(--color-hairline)]/80 flex flex-col divide-y divide-[var(--color-hairline)]/50"
                      >
                        {matches.map((inc) => {
                          const isSelected = activeCell?.id === inc.id;
                          return (
                            <button
                              key={inc.id}
                              type="button"
                              onClick={() => setActiveCell(inc)}
                              className={`p-3 text-left flex-1 flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[var(--color-limestone)]'
                                  : 'hover:bg-[var(--color-limestone)]/45'
                              }`}
                            >
                              {mode === 'incarnations' ? (
                                <>
                                  <div>
                                    <div
                                      className="font-display text-[15px] font-semibold leading-tight"
                                      style={{ color: soul.color }}
                                    >
                                      {inc.rebornFromId ? `↳ ${inc.name}` : inc.name}
                                    </div>
                                    {inc.secondaryName && (
                                      <div className="text-[10.5px] italic text-[var(--color-ink-muted)] mt-0.5 leading-tight">
                                        {inc.secondaryName}
                                      </div>
                                    )}
                                  </div>
                                  <div className="space-y-0.5">
                                    <div className="text-[11px] text-[var(--color-ink-muted)] leading-tight">
                                      {inc.placeName.split('·')[0].trim()}
                                    </div>
                                    <div className="text-[10.5px] text-[var(--color-ink-faint)] leading-tight">
                                      {inc.form.replace(' · Human', '')}
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="text-[11.5px] font-medium text-[var(--color-ink)] leading-snug">
                                    {inc.worldviewTitle}
                                  </div>
                                  <div className="space-y-1 w-full pt-1">
                                    {displayedAxes.map((axKey) => (
                                      <div key={axKey}>
                                        <div className="flex justify-between text-[9.5px] text-[var(--color-ink-faint)] font-mono tabular-nums">
                                          <span>{AXIS_LABELS[axKey].short}</span>
                                          <span>{inc.axes[axKey]}</span>
                                        </div>
                                        <div className="w-full h-[3px] bg-[var(--color-parchment)] mt-0.5">
                                          <div
                                            className="h-full"
                                            style={{
                                              width: `${inc.axes[axKey]}%`,
                                              backgroundColor: soul.color,
                                              opacity:
                                                axKey === 'empiricism'
                                                  ? 1
                                                  : axKey === 'solidarity'
                                                    ? 0.85
                                                    : axKey === 'agency'
                                                      ? 0.7
                                                      : 0.55,
                                            }}
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}

          {/* Rows: All 6 core (+ extended) relationship bonds across time */}
          {mode === 'relationships' &&
            bondPairs.map((pair) => (
              <div
                key={pair.label}
                className="grid grid-cols-[180px_repeat(10,minmax(108px,1fr))] border-b border-[var(--color-hairline)] last:border-b-0"
              >
                <div className="p-4 flex flex-col justify-center gap-1">
                  <div className="flex items-center gap-2 font-mono text-xs font-medium text-[var(--color-ink)]">
                    <SoulGlyph soulId={pair.from} size={13} withLetter />
                    <span>&harr;</span>
                    <SoulGlyph soulId={pair.to} size={13} withLetter />
                  </div>
                  <p className="text-[11.5px] text-[var(--color-ink-muted)] mt-1">
                    {SOULS[pair.from].archetype} &amp; {SOULS[pair.to].archetype}
                  </p>
                </div>
                {BOOKS.map((book) => {
                  if (book.number > spoilerMaxBook) {
                    return (
                      <div
                        key={book.number}
                        className="p-3 border-l border-[var(--color-hairline)]/70 bg-[var(--color-limestone)]/25 flex items-center justify-center text-[var(--color-ink-faint)]/50"
                      >
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    );
                  }
                  const rel = book.relationships.find(
                    (r) =>
                      (r.from === pair.from && r.to === pair.to) ||
                      (r.from === pair.to && r.to === pair.from)
                  );
                  return (
                    <button
                      key={book.number}
                      type="button"
                      onClick={() => onOpenEraFolio(book.number)}
                      className="p-3 border-l border-[var(--color-hairline)]/80 text-left hover:bg-[var(--color-limestone)]/45 transition-colors cursor-pointer flex flex-col justify-between gap-1.5"
                    >
                      {rel ? (
                        <>
                          <div className="text-[12px] font-medium text-[var(--color-ink)] leading-snug">
                            {rel.label}
                          </div>
                          <div className="text-[10.5px] text-[var(--color-ink-muted)] line-clamp-3 leading-relaxed">
                            {rel.summary}
                          </div>
                        </>
                      ) : (
                        <span className="text-[11px] text-[var(--color-ink-faint)]">
                          Indirect / unrecorded
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

          {/* Interactive Bardo Interlude footer strip */}
          <div className="grid grid-cols-[180px_repeat(10,minmax(108px,1fr))] border-t border-[var(--color-hairline)] bg-[var(--color-limestone)]/40">
            <button
              type="button"
              onClick={() => onOpenBardo?.()}
              className="p-3 text-left text-xs font-display italic text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] flex items-center cursor-pointer"
            >
              Between lives (bardo) →
            </button>
            {BOOKS.map((book) => {
              if (book.number > spoilerMaxBook) {
                return (
                  <div
                    key={book.number}
                    className="p-2.5 border-l border-[var(--color-hairline)]/60 text-[10.5px] text-[var(--color-ink-faint)]/60"
                  >
                    ···
                  </div>
                );
              }
              const interlude = BARDO_INTERLUDES.find((b) => b.afterBook === book.number);
              return (
                <button
                  key={book.number}
                  type="button"
                  onClick={() => onOpenBardo?.()}
                  className="p-2.5 border-l border-[var(--color-hairline)]/60 text-left text-[10.5px] text-[var(--color-ink-muted)] hover:bg-[var(--color-limestone)] leading-snug cursor-pointer"
                  title={interlude ? `${interlude.title}: ${interlude.keyInsight}` : undefined}
                >
                  {interlude ? (
                    <span className="italic text-[var(--color-ink)]">{interlude.coreDebate}</span>
                  ) : (
                    <span className="text-[var(--color-ink-faint)]">Continues</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected cell contextual inspector below the matrix */}
      {activeCell ? (
        <div className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)]">
              <SoulGlyph soulId={activeCell.soulId} size={15} withLetter />
              <span style={{ color: SOULS[activeCell.soulId].color }} className="font-medium">
                {SOULS[activeCell.soulId].archetype}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Book {BOOKS.find((b) => b.number === activeCell.bookNumber)?.roman} (
                {activeCell.yearsLabel})
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeCell.placeName}</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
              {activeCell.name}
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--color-ink-muted)]">
              {activeCell.bio}
            </p>
            <p className="text-[13px] text-[var(--color-ink)] pt-0.5">
              Worldview shift: <span className="italic">{activeCell.worldviewTitle}</span> —{' '}
              {activeCell.worldviewNote}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectBookAndLocate(activeCell.bookNumber, activeCell)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-ink)] text-[var(--color-paper-soft)] text-xs font-medium hover:bg-[var(--color-ink-hover)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Show on Atlas</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenEraFolio(activeCell.bookNumber)}
              className="px-4 py-2.5 border border-[var(--color-hairline)] text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Read Era
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--color-ink-muted)] border-t border-[var(--color-hairline)] pt-4">
          <span>
            Select any cell above to inspect that incarnation’s worldview and locate it on the atlas.
          </span>
          <button
            type="button"
            onClick={() => onOpenEraFolio(selectedBook.number)}
            className="text-[var(--color-ink)] underline underline-offset-4 hover:opacity-75 cursor-pointer"
          >
            Open Book {selectedBook.roman} folio
          </button>
        </div>
      )}
    </div>
  );
}
