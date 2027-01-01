import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Map } from 'lucide-react';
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
 * Scroll-driven alternate-history world map section:
 * - On mobile (< lg), tucked behind a clean toggle so the Atlas stays concise;
 *   when opened, the sticky map stays pinned ABOVE the scrolling book cards.
 * - On desktop (lg+), always expanded in a 2-column split layout.
 */
export function ScrollAtlasChronicle({
  currentBookNumber,
  includeExtended = false,
  maxAllowedBook = 10,
  onSelectBook,
  onOpenEraFolio,
  onInspectIncarnation,
}: ScrollAtlasChronicleProps) {
  const [scrollBookNumber, setScrollBookNumber] = useState(
    Math.min(currentBookNumber, maxAllowedBook)
  );
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [showCultural, setShowCultural] = useState(true);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    setScrollBookNumber(Math.min(currentBookNumber, maxAllowedBook));
  }, [currentBookNumber, maxAllowedBook]);

  const visibleBooks = BOOKS.filter((b) => b.number <= maxAllowedBook);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const num = Number((visible[0].target as HTMLElement).dataset.book);
          if (num >= 1 && num <= maxAllowedBook) {
            setScrollBookNumber(num);
          }
        }
      },
      {
        rootMargin: '-32% 0px -38% 0px',
        threshold: [0.1, 0.35, 0.65],
      }
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [mobileExpanded, maxAllowedBook]);

  const activeBook = BOOKS.find((b) => b.number === scrollBookNumber) ?? BOOKS[0];
  const projectionMode: 'world' | 'pacific' =
    scrollBookNumber === 3 || scrollBookNumber === 5 || scrollBookNumber === 10
      ? 'pacific'
      : 'world';

  return (
    <section
      id="scroll-chronicle"
      className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-8 pt-8 lg:pt-12 pb-6 lg:pb-8 border-t border-[var(--color-hairline)] space-y-5 lg:space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-1">
          <p className="text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
            Scroll-Driven Cartographic Chronicle · 1405–2088
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[var(--color-ink)] leading-tight">
            Shifting Empires &amp; Alternate Borders
          </h2>
          <p className="text-[13.5px] sm:text-[14px] leading-relaxed text-[var(--color-ink-muted)]">
            Scroll through the ten eras to watch Firanja empty and repopulate, China cross the
            Pacific, the Hodenosaunee Confederacy rise, Travancore industrialize, and the Long War
            reshape Eurasia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Clean mobile toggle to expand/collapse the Scroll Chronicle */}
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
                  ? 'Hide Scroll Chronicle'
                  : `Explore Scroll Chronicle (${visibleBooks.length} Eras)`}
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

      {/* Chronicle Body: always visible on lg+, toggled on mobile with sticky mini-map pinned FIRST */}
      <div
        className={`${
          mobileExpanded ? 'grid' : 'hidden lg:grid'
        } grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start`}
      >
        {/* Sticky Dynamically Updating World Map — pinned at TOP on mobile (order-first), right on desktop (lg:order-last) */}
        <div className="order-first lg:order-last lg:col-span-7 sticky top-14 lg:top-24 z-20 bg-[var(--color-paper)] pt-2 pb-2 lg:pt-0 lg:pb-0 space-y-2.5 border-b lg:border-b-0 border-[var(--color-hairline)]">
          <div className="hidden sm:flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)] font-mono tabular-nums">
            <span>
              Viewing Era {scrollBookNumber} of 10 · {activeBook.civilizationalCenter}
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

          {/* Compact progress dots across books */}
          <div className="grid grid-cols-10 gap-1">
            {BOOKS.map((b) => {
              const locked = b.number > maxAllowedBook;
              return (
                <button
                  key={b.number}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setScrollBookNumber(b.number);
                    cardRefs.current[b.number - 1]?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }}
                  className={`min-h-[36px] lg:min-h-0 py-1.5 text-center border-t-2 transition-colors ${
                    locked
                      ? 'border-[var(--color-hairline)]/40 text-[var(--color-ink-faint)]/40 cursor-not-allowed'
                      : b.number === scrollBookNumber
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

        {/* Scrollable Chapter Narratives */}
        <div className="order-last lg:order-first lg:col-span-5 space-y-5">
          {visibleBooks.map((book, idx) => {
            const geo = getEraGeopolitics(book.number);
            const incs = getIncarnationsForBook(book.number, includeExtended);
            const isCurrent = book.number === scrollBookNumber;

            return (
              <article
                key={book.number}
                data-book={book.number}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`p-4 sm:p-5 md:p-6 border transition-colors ${
                  isCurrent
                    ? 'bg-[var(--color-paper-soft)] border-[var(--color-ink)]'
                    : 'bg-[var(--color-paper)] border-[var(--color-hairline)] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
                  <button
                    type="button"
                    onClick={() => {
                      setScrollBookNumber(book.number);
                      onSelectBook(book.number);
                    }}
                    className="min-h-[36px] inline-flex items-center hover:underline cursor-pointer text-left"
                  >
                    Book {book.roman} · {book.dateRange}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenEraFolio(book.number)}
                    className="min-h-[36px] px-2 inline-flex items-center gap-1 text-[var(--color-ink)] hover:underline cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Folio</span>
                  </button>
                </div>

                <h3 className="font-display text-2xl md:text-3xl font-semibold text-[var(--color-ink)] mt-1 leading-tight">
                  <button
                    type="button"
                    onClick={() => {
                      setScrollBookNumber(book.number);
                      onSelectBook(book.number);
                    }}
                    className="text-left hover:underline cursor-pointer"
                  >
                    {book.title}
                  </button>
                </h3>
                <p className="text-xs font-medium text-[var(--color-soul-b)] mt-1">
                  {geo.headline}
                </p>

                <p className="text-[13.5px] leading-relaxed text-[var(--color-ink)] mt-3">
                  {geo.borderShiftNote}
                </p>

                {/* Active Cultural Developments in this book */}
                <div className="mt-3.5 pt-3 border-t border-[var(--color-hairline)]/80 space-y-1.5">
                  <div className="text-[11px] font-mono text-[var(--color-ink-faint)]">
                    Cultural Developments
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[var(--color-ink-muted)]">
                    {geo.culturalMarkers.map((cm) => (
                      <span key={cm.id}>
                        <span className="text-[var(--color-ink)] font-medium">{cm.label}</span>{' '}
                        ({cm.sublabel})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Soul chips */}
                <div className="mt-3.5 pt-3 border-t border-[var(--color-hairline)]/80 flex flex-wrap items-center gap-2">
                  {incs.map((inc) => (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => {
                        onSelectBook(book.number);
                        onInspectIncarnation(inc);
                      }}
                      className="min-h-[36px] px-2.5 inline-flex items-center gap-1.5 text-xs border border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
                    >
                      <SoulGlyph soulId={inc.soulId} size={11} />
                      <span>{inc.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>

                {/* Compact polity color key */}
                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-[var(--color-ink-faint)]">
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
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
