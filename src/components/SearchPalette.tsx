import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, Search, Shield, Sparkles, X } from 'lucide-react';
import type { BardoInterlude, BookEra, Incarnation } from '../data/types';
import { BARDO_INTERLUDES, BOOKS, INCARNATIONS, SOULS } from '../data/atlasData';
import { MAJOR_CITIES, type MajorCity } from '../data/geopoliticsData';
import { SoulGlyph } from './SoulGlyph';

export type SearchResult =
  | { kind: 'incarnation'; item: Incarnation; bookNumber: number; title: string; subtitle: string }
  | { kind: 'book'; item: BookEra; bookNumber: number; title: string; subtitle: string }
  | { kind: 'city'; item: MajorCity; bookNumber: number; title: string; subtitle: string }
  | { kind: 'bardo'; item: BardoInterlude; bookNumber: number; title: string; subtitle: string };

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  spoilerMaxBook: number;
  includeExtended: boolean;
  onSelectResult: (res: SearchResult) => void;
}

export function SearchPalette({
  open,
  onClose,
  spoilerMaxBook,
  includeExtended,
  onSelectResult,
}: SearchPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // Sync React open prop with native <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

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

  const { results, hiddenBySpoilerCount } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all: SearchResult[] = [];
    let hiddenCount = 0;

    for (const book of BOOKS) {
      const haystack =
        `${book.title} book ${book.roman} ${book.number} ${book.dateRange} ${book.primaryRegions} ${book.civilizationalCenter} ${book.summary} ${book.divergenceNote} ${book.calendarLabel}`.toLowerCase();
      if (!q || haystack.includes(q)) {
        if (book.number > spoilerMaxBook) {
          hiddenCount++;
        } else {
          all.push({
            kind: 'book',
            item: book,
            bookNumber: book.number,
            title: `Book ${book.roman}: ${book.title}`,
            subtitle: `${book.dateRange} · ${book.civilizationalCenter}`,
          });
        }
      }
    }

    for (const inc of INCARNATIONS) {
      const soul = SOULS[inc.soulId];
      if (!includeExtended && soul.tier === 'extended' && !q) continue;
      const haystack =
        `${inc.name} ${inc.secondaryName ?? ''} ${soul.archetype} ${inc.soulId} ${inc.placeName} ${inc.modernPlaceName} ${inc.station} ${inc.form} ${inc.worldviewTitle} ${inc.bio}`.toLowerCase();
      if (!q || haystack.includes(q)) {
        if (inc.bookNumber > spoilerMaxBook) {
          hiddenCount++;
        } else {
          all.push({
            kind: 'incarnation',
            item: inc,
            bookNumber: inc.bookNumber,
            title: inc.secondaryName ? `${inc.name} (${inc.secondaryName})` : inc.name,
            subtitle: `${soul.archetype} · Book ${BOOKS[inc.bookNumber - 1]?.roman ?? inc.bookNumber} · ${inc.placeName}`,
          });
        }
      }
    }

    for (const city of MAJOR_CITIES) {
      const haystack = `${city.name} ${city.development} ${city.polity}`.toLowerCase();
      if (q && haystack.includes(q)) {
        if (city.minBook > spoilerMaxBook) {
          hiddenCount++;
        } else {
          all.push({
            kind: 'city',
            item: city,
            bookNumber: city.minBook,
            title: city.name,
            subtitle: city.development,
          });
        }
      }
    }

    for (const bardo of BARDO_INTERLUDES) {
      const haystack =
        `${bardo.title} ${bardo.coreDebate} ${bardo.summary} ${bardo.keyInsight} bardo`.toLowerCase();
      if (q && haystack.includes(q)) {
        if (bardo.afterBook > spoilerMaxBook) {
          hiddenCount++;
        } else {
          all.push({
            kind: 'bardo',
            item: bardo,
            bookNumber: Math.max(1, bardo.afterBook),
            title: bardo.title,
            subtitle: `${bardo.settingLabel} · ${bardo.coreDebate}`,
          });
        }
      }
    }

    return {
      results: q ? all.slice(0, 18) : all.slice(0, 12),
      hiddenBySpoilerCount: hiddenCount,
    };
  }, [query, spoilerMaxBook, includeExtended]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      onSelectResult(results[activeIndex]);
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="atlas-search-title"
      onClose={onClose}
      className="fixed inset-x-0 top-0 sm:inset-auto sm:m-auto m-0 w-full sm:w-[min(640px,calc(100vw-2rem))] max-w-none max-h-[88dvh] sm:max-h-[82vh] p-0 bg-[var(--color-paper)] text-[var(--color-ink)] border-b sm:border border-[var(--color-ink)]/30 shadow-2xl open:flex open:flex-col safe-top"
    >
      <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-[var(--color-hairline)] bg-[var(--color-paper-soft)] flex items-center gap-2.5 sm:gap-3">
        <Search className="w-4 h-4 text-[var(--color-ink-muted)] shrink-0" aria-hidden="true" />
        <label htmlFor="atlas-search-input" id="atlas-search-title" className="visually-hidden">
          Search incarnations, books, cities, and bardo debates
        </label>
        <input
          ref={inputRef}
          id="atlas-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search souls, cities, or books…"
          className="flex-1 min-h-[44px] sm:min-h-0 bg-transparent text-base sm:text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer shrink-0"
          aria-label="Close search"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {spoilerMaxBook < 10 && (
        <div className="px-4 py-2 bg-[var(--color-limestone)]/70 border-b border-[var(--color-hairline)] flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[var(--color-soul-b)]" aria-hidden="true" />
            <span>
              Spoiler Shield active: showing results up to Book{' '}
              <strong>{BOOKS[spoilerMaxBook - 1]?.roman}</strong>
            </span>
          </span>
          {hiddenBySpoilerCount > 0 && (
            <span className="font-mono text-[11px] text-[var(--color-ink-faint)]">
              {hiddenBySpoilerCount} later match{hiddenBySpoilerCount === 1 ? '' : 'es'} hidden
            </span>
          )}
        </div>
      )}

      <div className="overflow-y-auto panel-scroll flex-1 divide-y divide-[var(--color-hairline)]/70">
        {results.length === 0 ? (
          <div className="px-6 py-10 text-center space-y-1">
            <p className="font-display text-xl text-[var(--color-ink)]">No matching records</p>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Try a character name, city (Samarqand, Nsara, Fangzhang), worldview, or book title.
            </p>
          </div>
        ) : (
          results.map((res, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${res.kind}-${res.title}-${idx}`}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onSelectResult(res);
                  onClose();
                }}
                className={`w-full px-4 py-3 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                  active ? 'bg-[var(--color-limestone)]/80' : 'hover:bg-[var(--color-limestone)]/40'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {res.kind === 'incarnation' && (
                    <SoulGlyph soulId={res.item.soulId} size={16} withLetter />
                  )}
                  {res.kind === 'book' && (
                    <BookOpen className="w-4 h-4 text-[var(--color-ink-muted)]" />
                  )}
                  {res.kind === 'city' && (
                    <Compass className="w-4 h-4 text-[var(--color-soul-i)]" />
                  )}
                  {res.kind === 'bardo' && (
                    <Sparkles className="w-4 h-4 text-[var(--color-soul-p)]" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-semibold text-[var(--color-ink)] leading-snug truncate">
                    {res.title}
                  </span>
                  <span className="block text-xs text-[var(--color-ink-muted)] truncate mt-0.5">
                    {res.subtitle}
                  </span>
                </span>
                <span className="text-[10.5px] font-mono uppercase text-[var(--color-ink-faint)] shrink-0 mt-1">
                  {res.kind}
                </span>
              </button>
            );
          })
        )}
      </div>

      <div className="px-4 py-2 border-t border-[var(--color-hairline)] bg-[var(--color-paper-soft)] flex items-center justify-between text-[11px] font-mono text-[var(--color-ink-faint)]">
        <span>↑↓ navigate · Enter open · Esc close</span>
        <span>{results.length} shown</span>
      </div>
    </dialog>
  );
}
