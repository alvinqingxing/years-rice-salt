import { useEffect, useState } from 'react';
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Map } from 'lucide-react';
import type { Incarnation, SoulId } from '../data/types';
import {
  ALL_SOUL_ORDER,
  BOOKS,
  CORE_SOUL_ORDER,
  getIncarnationsForBook,
} from '../data/atlasData';
import { POLITY_STYLES, getEraGeopolitics } from '../data/geopoliticsData';
import { WorldAtlasMap } from './WorldAtlasMap';
import { SoulGlyph } from './SoulGlyph';

interface ScrollAtlasChronicleProps {
  currentBookNumber: number;
  includeExtended?: boolean;
  maxAllowedBook?: number;
  onSelectBook: (bookNumber: number) => void;
  onOpenEraFolio: (bookNumber: number) => void;
  onInspectIncarnation: (inc: Incarnation) => void;
}

const CORE_SOULS = new Set<SoulId>(CORE_SOUL_ORDER);
const ALL_SOULS = new Set<SoulId>(ALL_SOUL_ORDER);

/**
 * Compact Cartographic Chronicle:
 * Uses a single-open archival accordion beside the alternate-history world map
 * so all ten eras remain scannable within a single viewport height.
 */
export function ScrollAtlasChronicle({
  currentBookNumber,
  includeExtended = false,
  maxAllowedBook = 10,
  onSelectBook,
  onOpenEraFolio,
  onInspectIncarnation,
}: ScrollAtlasChronicleProps) {
  const [activeBookNumber, setActiveBookNumber] = useState(
    Math.min(currentBookNumber, maxAllowedBook)
  );
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [showCultural, setShowCultural] = useState(true);

  useEffect(() => {
    setActiveBookNumber(Math.min(currentBookNumber, maxAllowedBook));
  }, [currentBookNumber, maxAllowedBook]);

  const visibleBooks = BOOKS.filter((b) => b.number <= maxAllowedBook);
  const activeBook = BOOKS.find((b) => b.number === activeBookNumber) ?? BOOKS[0];
  const projectionMode: 'world' | 'pacific' =
    activeBookNumber === 3 || activeBookNumber === 5 || activeBookNumber === 10
      ? 'pacific'
      : 'world';

  const selectEra = (bookNum: number) => {
    const clamped = Math.max(1, Math.min(maxAllowedBook, bookNum));
    setActiveBookNumber(clamped);
    onSelectBook(clamped);
  };

  return (
    <section
      id="scroll-chronicle"
      className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-8 pt-8 lg:pt-12 pb-6 lg:pb-8 border-t border-[var(--color-hairline)] space-y-5 lg:space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-1">
          <p className="text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
            Cartographic Chronicle · 1405–2088
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[var(--color-ink)] leading-tight">
            Shifting Empires &amp; Alternate Borders
          </h2>
          <p className="text-[13.5px] sm:text-[14px] leading-relaxed text-[var(--color-ink-muted)]">
            Select any era below to watch Firanja empty and repopulate, China cross the Pacific,
            the Hodenosaunee Confederacy rise, Travancore industrialize, and the Long War reshape
            Eurasia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Clean mobile toggle to expand/collapse the Cartographic Chronicle */}
          <button
            type="button"
            aria-expanded={mobileExpanded}
            onClick={() => setMobileExpanded((v) => !v)}
            className="lg:hidden min-h-[44px] w-full sm:w-auto px-4 py-2 inline-flex items-center justify-between sm:justify-center gap-2 bg-[var(--color-ink)] text-[var(--color-paper-soft)] text-xs font-medium cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Map className="w-4 h-4" aria-hidden="true" />
              <span>
                {mobileExpanded
                  ? 'Hide Cartographic Chronicle'
                  : `Explore Cartographic Chronicle (${visibleBooks.length} Eras)`}
              </span>
            </span>
            {mobileExpanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowCultural((v) => !v)}
            aria-pressed={showCultural}
            className={`${
              mobileExpanded ? 'inline-flex' : 'hidden lg:inline-flex'
            } min-h-[44px] lg:min-h-0 px-3.5 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap items-center ${
              showCultural
                ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] border-[var(--color-hairline)]'
            }`}
          >
            {showCultural ? 'Cultural Labels On' : 'Cultural Labels Off'}
          </button>
        </div>
      </div>

      {/* Chronicle Split: Single-Open Accordion (Left on lg+) | Synchronized World Map (Right on lg+, Top on mobile) */}
      <div
        className={`${
          mobileExpanded ? 'grid' : 'hidden lg:grid'
        } grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start`}
      >
        {/* Synchronized World Map */}
        <div className="order-first lg:order-last lg:col-span-7 sticky top-14 lg:top-24 z-20 bg-[var(--color-paper)]/95 lg:bg-transparent pt-2 pb-2 lg:pt-0 lg:pb-0 space-y-2.5 border-b lg:border-b-0 border-[var(--color-hairline)]">
          <div className="hidden sm:flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] font-mono tabular-nums">
            <span>
              Viewing Era {activeBookNumber} of 10 · {activeBook.civilizationalCenter}
            </span>
            <span>{projectionMode === 'pacific' ? 'Pacific Projection' : 'Eurasia Projection'}</span>
          </div>

          <WorldAtlasMap
            currentBook={activeBook}
            visibleSouls={includeExtended ? ALL_SOULS : CORE_SOULS}
            selectedIncarnation={null}
            onSelectIncarnation={(inc) => {
              onSelectBook(inc.bookNumber);
              onInspectIncarnation(inc);
            }}
            showArcs={true}
            showLabels={true}
            showPastTrails={true}
            showBorders={true}
            showCultural={showCultural}
            projectionMode={projectionMode}
            compact={mobileExpanded}
            disableAutoFocus={true}
            maxAllowedBook={maxAllowedBook}
          />

          {/* Compact Roman book selector tabs under map */}
          <div className="grid grid-cols-10 gap-1">
            {BOOKS.map((b) => {
              const locked = b.number > maxAllowedBook;
              return (
                <button
                  key={b.number}
                  type="button"
                  disabled={locked}
                  onClick={() => selectEra(b.number)}
                  className={`min-h-[36px] lg:min-h-0 py-1.5 text-center border-t-2 transition-colors ${
                    locked
                      ? 'border-[var(--color-hairline)]/40 text-[var(--color-ink-faint)]/40 cursor-not-allowed'
                      : b.number === activeBookNumber
                        ? 'border-[var(--color-ink)] text-[var(--color-ink)] font-semibold cursor-pointer'
                        : 'border-[var(--color-hairline)] text-[var(--color-ink-faint)] hover:text-[var(--color-ink)] cursor-pointer'
                  }`}
                >
                  <span className="font-display text-xs">{b.roman}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single-Open Archival Accordion Ledger */}
        <div
          className="order-last lg:order-first lg:col-span-5 border border-[var(--color-hairline)] divide-y divide-[var(--color-hairline)] bg-[var(--color-paper-soft)]/85 folio-surface"
          role="region"
          aria-label="Ten eras archival accordion"
        >
          {visibleBooks.map((book) => {
            const geo = getEraGeopolitics(book.number);
            const incs = getIncarnationsForBook(book.number, includeExtended);
            const isCurrent = book.number === activeBookNumber;
            const panelId = `chronicle-era-panel-${book.number}`;

            return (
              <article
                key={book.number}
                className={isCurrent ? 'bg-[var(--color-paper-soft)]' : 'bg-transparent'}
              >
                {/* Compact single-line accordion trigger */}
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isCurrent}
                    aria-controls={panelId}
                    onClick={() => selectEra(book.number)}
                    className={`w-full min-h-[46px] px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isCurrent
                        ? 'text-[var(--color-ink)]'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)]/45'
                    }`}
                  >
                    <span className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono text-[11px] tabular-nums text-[var(--color-ink-faint)] w-9 shrink-0">
                        {book.roman}
                      </span>
                      <span
                        className={`font-display text-lg sm:text-xl truncate leading-tight ${
                          isCurrent ? 'font-semibold text-[var(--color-ink)]' : 'font-medium'
                        }`}
                      >
                        {book.title}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[10.5px] tabular-nums text-[var(--color-ink-faint)]">
                        {book.startYear}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[var(--color-ink-faint)] transition-transform duration-200 ${
                          isCurrent ? 'rotate-180 text-[var(--color-ink)]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </h3>

                {/* Smooth Grid-Row Collapsible Body */}
                <div
                  id={panelId}
                  className="grid transition-[grid-template-rows] duration-200 ease-out"
                  style={{ gridTemplateRows: isCurrent ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 pt-1 space-y-3 border-t border-[var(--color-hairline)]/60">
                      <div className="flex items-center justify-between gap-2 pt-1.5">
                        <p className="text-xs font-medium text-[var(--color-soul-b)]">
                          {geo.headline}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenEraFolio(book.number)}
                          className="min-h-[34px] px-2 inline-flex items-center gap-1 text-xs font-mono text-[var(--color-ink)] hover:underline cursor-pointer shrink-0"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Folio</span>
                        </button>
                      </div>

                      <p className="text-[13px] leading-relaxed text-[var(--color-ink)]">
                        {geo.borderShiftNote}
                      </p>

                      {/* Active Cultural Developments */}
                      <div className="pt-2.5 border-t border-[var(--color-hairline)]/70 space-y-1">
                        <div className="text-[10.5px] font-mono text-[var(--color-ink-faint)]">
                          Cultural Developments
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-[var(--color-ink-muted)]">
                          {geo.culturalMarkers.map((cm) => (
                            <span key={cm.id}>
                              <span className="text-[var(--color-ink)] font-medium">
                                {cm.label}
                              </span>{' '}
                              ({cm.sublabel})
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Soul Chips */}
                      <div className="pt-2.5 border-t border-[var(--color-hairline)]/70 flex flex-wrap items-center gap-1.5">
                        {incs.map((inc) => (
                          <button
                            key={inc.id}
                            type="button"
                            onClick={() => {
                              onSelectBook(book.number);
                              onInspectIncarnation(inc);
                            }}
                            className="min-h-[34px] px-2.5 inline-flex items-center gap-1.5 text-xs border border-[var(--color-hairline)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
                          >
                            <SoulGlyph soulId={inc.soulId} size={11} />
                            <span>{inc.name.split(' ')[0]}</span>
                          </button>
                        ))}
                      </div>

                      {/* Polity Key + Prev/Next Era Stepper */}
                      <div className="pt-2.5 border-t border-[var(--color-hairline)]/70 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-[var(--color-ink-faint)]">
                          {geo.activeLegend.slice(0, 3).map((pid) => (
                            <span key={pid} className="inline-flex items-center gap-1">
                              <span
                                className="w-2.5 h-2 border inline-block"
                                style={{
                                  backgroundColor: POLITY_STYLES[pid].fill,
                                  borderColor: POLITY_STYLES[pid].stroke,
                                }}
                                aria-hidden="true"
                              />
                              <span>{POLITY_STYLES[pid].label.split(' / ')[0]}</span>
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={book.number === 1}
                            onClick={() => selectEra(book.number - 1)}
                            className="min-h-[34px] px-2 inline-flex items-center gap-1 text-[11px] font-mono border border-[var(--color-hairline)] text-[var(--color-ink)] hover:bg-[var(--color-limestone)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Previous era in chronicle"
                          >
                            <ChevronLeft className="w-3 h-3" aria-hidden="true" />
                            <span>Prev</span>
                          </button>
                          <button
                            type="button"
                            disabled={book.number >= maxAllowedBook}
                            onClick={() => selectEra(book.number + 1)}
                            className="min-h-[34px] px-2 inline-flex items-center gap-1 text-[11px] font-mono border border-[var(--color-hairline)] text-[var(--color-ink)] hover:bg-[var(--color-limestone)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Next era in chronicle"
                          >
                            <span>Next</span>
                            <ChevronRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
