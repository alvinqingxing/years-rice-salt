import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Lock, Pause, Play } from 'lucide-react';
import { BOOKS } from '../data/atlasData';

interface EraScrubberProps {
  currentBookNumber: number;
  onSelectBook: (bookNumber: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  maxAllowedBook?: number;
}

export function EraScrubber({
  currentBookNumber,
  onSelectBook,
  isPlaying,
  onTogglePlay,
  maxAllowedBook = 10,
}: EraScrubberProps) {
  const currentBook = BOOKS.find((b) => b.number === currentBookNumber) ?? BOOKS[0];
  const mobileBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keep active era pill centered in the horizontal mobile snap strip
  useEffect(() => {
    const el = mobileBtnRefs.current[currentBookNumber - 1];
    if (el && typeof window !== 'undefined' && window.innerWidth < 640) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [currentBookNumber]);

  return (
    <div className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-3.5 sm:p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Playback controls (44px touch targets on mobile) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onSelectBook(Math.max(1, currentBookNumber - 1))}
            disabled={currentBookNumber === 1}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-9 sm:h-9 flex items-center justify-center border border-[var(--color-hairline)] text-[var(--color-ink)] hover:bg-[var(--color-limestone)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Previous era"
            title="Previous era (Left Arrow)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={maxAllowedBook === 1}
            className="min-h-[44px] sm:min-h-0 sm:h-9 px-3.5 flex items-center gap-2 bg-[var(--color-ink)] text-[var(--color-paper-soft)] text-xs font-medium hover:bg-[var(--color-ink-hover)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label={isPlaying ? 'Pause era tour' : 'Play era tour'}
            title="Play or pause tour (Space)"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
            <span className="hidden sm:inline">{isPlaying ? '' : 'Centuries'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectBook(Math.min(maxAllowedBook, currentBookNumber + 1))}
            disabled={currentBookNumber >= maxAllowedBook}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-9 sm:h-9 flex items-center justify-center border border-[var(--color-hairline)] text-[var(--color-ink)] hover:bg-[var(--color-limestone)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Next era"
            title="Next era (Right Arrow)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Active era metadata + Hijri/dynastic calendar */}
        <div className="flex flex-col sm:items-end gap-0.5 min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
            <span className="font-mono text-xs text-[var(--color-ink-muted)] tabular-nums">
              {currentBook.dateRange}
            </span>
            <span aria-hidden="true" className="text-[var(--color-ink-faint)]">·</span>
            <span className="font-display text-lg sm:text-xl font-semibold text-[var(--color-ink)]">
              Book {currentBook.roman}: {currentBook.title}
            </span>
          </div>
          <div className="font-mono text-[10.5px] sm:text-[11px] text-[var(--color-ink-faint)] truncate">
            {currentBook.calendarLabel}
          </div>
        </div>
      </div>

      {/* Mobile (< sm): Horizontal snap-scrolling 44px era strip (no mismatched slider vs 2-row grid) */}
      <div
        className="sm:hidden mt-3 flex items-center gap-1.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-0.5"
        role="group"
        aria-label="Select book era"
      >
        {BOOKS.map((book, idx) => {
          const isActive = book.number === currentBookNumber;
          const isLocked = book.number > maxAllowedBook;
          return (
            <button
              key={book.number}
              ref={(el) => {
                mobileBtnRefs.current[idx] = el;
              }}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectBook(book.number)}
              className={`snap-center min-w-[58px] min-h-[46px] px-2 py-1.5 text-center border transition-colors shrink-0 ${
                isLocked
                  ? 'border-[var(--color-hairline)]/40 text-[var(--color-ink-faint)]/45 cursor-not-allowed'
                  : isActive
                    ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper-soft)] cursor-pointer'
                    : 'border-[var(--color-hairline)] bg-[var(--color-paper)] text-[var(--color-ink-muted)] cursor-pointer'
              }`}
            >
              <div className="font-display text-sm font-semibold leading-none inline-flex items-center justify-center gap-0.5">
                <span>{book.roman}</span>
                {isLocked && <Lock className="w-2.5 h-2.5" aria-hidden="true" />}
              </div>
              <div
                className={`font-mono text-[10px] tabular-nums mt-1 ${
                  isActive ? 'opacity-85' : 'text-[var(--color-ink-faint)]'
                }`}
              >
                {isLocked ? '···' : book.startYear}
              </div>
            </button>
          );
        })}
      </div>

      {/* Tablet & Desktop (sm+): Range slider + 10-column Roman index */}
      <div className="hidden sm:block mt-4">
        <input
          type="range"
          min={1}
          max={maxAllowedBook}
          step={1}
          value={Math.min(currentBookNumber, maxAllowedBook)}
          onChange={(e) => onSelectBook(Number(e.target.value))}
          className="folio-scrubber w-full"
          aria-label="Scrub through the books of the novel"
        />

        <div className="grid grid-cols-10 gap-1 mt-2.5">
          {BOOKS.map((book) => {
            const isActive = book.number === currentBookNumber;
            const isLocked = book.number > maxAllowedBook;
            return (
              <button
                key={book.number}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectBook(book.number)}
                title={
                  isLocked
                    ? `Masked by Spoiler Shield (Book ${book.roman})`
                    : `Book ${book.roman}: ${book.title}`
                }
                className={`py-1.5 px-1 text-center transition-colors border-b-2 ${
                  isLocked
                    ? 'border-transparent text-[var(--color-ink-faint)]/45 cursor-not-allowed'
                    : isActive
                      ? 'border-[var(--color-ink)] text-[var(--color-ink)] bg-[var(--color-limestone)]/60 cursor-pointer'
                      : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)]/35 cursor-pointer'
                }`}
              >
                <div className="font-display text-sm font-semibold leading-none inline-flex items-center justify-center gap-0.5">
                  <span>{book.roman}</span>
                  {isLocked && <Lock className="w-2.5 h-2.5" aria-hidden="true" />}
                </div>
                <div className="font-mono text-[10.5px] tabular-nums mt-1 text-[var(--color-ink-faint)]">
                  {isLocked ? '···' : book.startYear}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real-world historical parallel anchor */}
      <div className="mt-3 pt-2.5 border-t border-[var(--color-hairline)]/70 text-[11.5px] leading-snug text-[var(--color-ink-muted)]">
        {currentBook.realWorldParallel}
      </div>
    </div>
  );
}
