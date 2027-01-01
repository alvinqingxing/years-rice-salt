import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import type { BookEra, Incarnation, SoulId } from '../data/types';
import {
  BARDO_INTERLUDES,
  SOULS,
  getIncarnationsForBook,
} from '../data/atlasData';
import { SoulGlyph } from './SoulGlyph';
import { RelationshipArcs } from './RelationshipArcs';
import { WorldviewSpectrum } from './WorldviewSpectrum';

interface EraFolioDrawerProps {
  open: boolean;
  book: BookEra;
  includeExtended?: boolean;
  maxAllowedBook?: number;
  onClose: () => void;
  onChangeBook: (bookNumber: number) => void;
  onLocateIncarnation: (inc: Incarnation) => void;
  onOpenSoul: (soulId: SoulId) => void;
}

export function EraFolioDrawer({
  open,
  book,
  includeExtended = false,
  maxAllowedBook = 10,
  onClose,
  onChangeBook,
  onLocateIncarnation,
  onOpenSoul,
}: EraFolioDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  // Sync open state with native top-layer <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      bodyRef.current?.scrollTo({ top: 0 });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, book.number]);

  // Progressive fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    let pressedOutside = false;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const incarnations = getIncarnationsForBook(book.number, includeExtended);
  const nextBardo = BARDO_INTERLUDES.find((b) => b.afterBook === book.number);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="era-folio-heading"
      onClose={onClose}
      className="fixed inset-y-0 right-0 left-auto m-0 p-0 w-full max-w-2xl h-dvh max-h-dvh bg-[var(--color-paper)] folio-surface text-[var(--color-ink)] border-l border-[var(--color-hairline)] shadow-xl open:flex open:flex-col"
    >
      {/* Top bar */}
      <div className="px-4 sm:px-6 py-2.5 sm:py-4 border-b border-[var(--color-hairline)] flex items-center justify-between gap-3 bg-[var(--color-paper-soft)] shrink-0 safe-top">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)] tabular-nums min-w-0">
          <span>Folio · Book {book.roman}</span>
          <span aria-hidden="true">·</span>
          <span>{book.dateRange}</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline text-[var(--color-ink-faint)]">
            {book.calendarLabel}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={book.number === 1}
            onClick={() => onChangeBook(book.number - 1)}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2 inline-flex items-center justify-center border border-[var(--color-hairline)] hover:bg-[var(--color-limestone)] disabled:opacity-35 cursor-pointer"
            aria-label="Previous book"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={book.number >= maxAllowedBook}
            onClick={() => onChangeBook(book.number + 1)}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2 inline-flex items-center justify-center border border-[var(--color-hairline)] hover:bg-[var(--color-limestone)] disabled:opacity-35 cursor-pointer"
            aria-label="Next book"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2 inline-flex items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
            aria-label="Close folio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div
        ref={bodyRef}
        className="flex-1 overflow-y-auto panel-scroll px-5 sm:px-6 md:px-10 py-6 sm:py-8 space-y-8 safe-bottom"
      >
        <header className="space-y-3 border-b border-[var(--color-hairline)] pb-6">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {book.civilizationalCenter} · {book.primaryRegions}
          </p>
          <h1
            id="era-folio-heading"
            className="font-display text-4xl md:text-5xl font-semibold text-[var(--color-ink)] leading-[1.08] text-balance"
          >
            {book.title}
          </h1>
          <p className="font-display italic text-xl text-[var(--color-ink-muted)] pt-1">
            “{book.themeQuote}”
          </p>
          <p className="text-xs font-mono text-[var(--color-ink-faint)] pt-1">
            {book.realWorldParallel}
          </p>
        </header>

        {book.plate && (
          <figure className="space-y-2">
            <div className="aspect-[4/3] w-full overflow-hidden border border-[var(--color-hairline)] bg-[var(--color-limestone)]">
              <img
                src={book.plate.src}
                alt={book.plate.alt}
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover archival-plate"
              />
            </div>
            <figcaption className="text-xs font-display italic text-[var(--color-ink-muted)] flex items-baseline justify-between gap-4">
              <span>{book.plate.caption}</span>
              <span className="font-mono text-[10.5px] not-italic text-[var(--color-ink-faint)] shrink-0">
                {book.plate.credit}
              </span>
            </figcaption>
          </figure>
        )}

        <section className="space-y-4 max-w-prose">
          <p className="drop-cap text-[15.5px] leading-[1.8] text-[var(--color-ink)]">
            {book.summary}
          </p>
          <div className="pt-4 border-t border-[var(--color-hairline)]">
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Historical divergence
            </h2>
            <p className="text-[14.5px] leading-relaxed text-[var(--color-ink-muted)] mt-1.5">
              {book.divergenceNote}
            </p>
          </div>
        </section>

        <section className="space-y-4 border-t border-[var(--color-hairline)] pt-6">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            Incarnations &amp; evolving worldviews
          </h2>
          <div className="space-y-6">
            {incarnations.map((inc) => {
              const soul = SOULS[inc.soulId];
              return (
                <article
                  key={inc.id}
                  className="pb-6 border-b border-[var(--color-hairline)]/80 last:border-b-0 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)] font-mono">
                        <SoulGlyph soulId={inc.soulId} size={14} withLetter />
                        <span style={{ color: soul.color }} className="font-medium">
                          {soul.archetype}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{inc.form}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{inc.yearsLabel}</span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)] mt-1">
                        {inc.name}
                        {inc.secondaryName && (
                          <span className="text-base italic font-normal text-[var(--color-ink-muted)] ml-2">
                            ({inc.secondaryName})
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                        {inc.station} · {inc.placeName} ({inc.modernPlaceName})
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLocateIncarnation(inc)}
                        className="min-h-[40px] sm:min-h-0 flex items-center gap-1.5 px-3 py-1.5 border border-[var(--color-hairline)] text-xs text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer whitespace-nowrap"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Map</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSoul(inc.soulId);
                          onClose();
                        }}
                        className="min-h-[40px] sm:min-h-0 px-3 py-1.5 border border-[var(--color-hairline)] text-xs text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer whitespace-nowrap"
                      >
                        Lineage
                      </button>
                    </div>
                  </div>

                  <p className="text-[14px] leading-relaxed text-[var(--color-ink)]">{inc.bio}</p>
                  <div className="pt-1 max-w-md">
                    <WorldviewSpectrum axes={inc.axes} color={soul.color} compact />
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="space-y-3 border-t border-[var(--color-hairline)] pt-6">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            Bonds across this era
          </h2>
          <RelationshipArcs
            relationships={book.relationships}
            incarnations={incarnations}
            includeExtended={includeExtended}
          />
        </section>

        {nextBardo && (
          <section className="p-5 bg-[var(--color-limestone)]/65 border border-[var(--color-hairline)] space-y-2">
            <div className="text-xs font-mono text-[var(--color-ink-muted)]">
              Interlude · {nextBardo.settingLabel}
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
              {nextBardo.title}
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[var(--color-ink-muted)]">
              {nextBardo.summary}
            </p>
            <p className="font-display italic text-base text-[var(--color-ink)] pt-1">
              “{nextBardo.keyInsight}”
            </p>
          </section>
        )}
      </div>
    </dialog>
  );
}
