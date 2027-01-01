import { useEffect, useRef, useState } from 'react';
import { Moon, Search, Shield, Sun, X } from 'lucide-react';
import type { ViewMode } from '../data/types';
import { BOOKS } from '../data/atlasData';
import type { ResolvedTheme } from '../hooks/useColorScheme';

interface HeaderProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  onOpenEraFolio: () => void;
  onOpenSearch: () => void;
  spoilerMaxBook: number;
  onChangeSpoilerMaxBook: (maxBook: number) => void;
  theme: ResolvedTheme;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: ViewMode; label: string }[] = [
  { id: 'atlas', label: 'Atlas' },
  { id: 'graph', label: 'Graph' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'souls', label: 'Souls' },
  { id: 'bardo', label: 'Bardo' },
];

export function Header({
  activeView,
  onChangeView,
  onOpenEraFolio,
  onOpenSearch,
  spoilerMaxBook,
  onChangeSpoilerMaxBook,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [shieldSheetOpen, setShieldSheetOpen] = useState(false);
  const shieldDialogRef = useRef<HTMLDialogElement | null>(null);
  const spoilerActive = spoilerMaxBook < 10;
  const activeRoman = BOOKS[spoilerMaxBook - 1]?.roman ?? 'X';

  useEffect(() => {
    const dialog = shieldDialogRef.current;
    if (!dialog) return;
    if (shieldSheetOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [shieldSheetOpen]);

  useEffect(() => {
    const dialog = shieldDialogRef.current;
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

  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--color-paper)]/96 backdrop-blur-xs border-b border-[var(--color-hairline)] safe-top">
        <a
          href="#main-content"
          className="visually-hidden focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:bg-[var(--color-ink)] focus:text-[var(--color-paper-soft)] focus:text-xs"
        >
          Skip to main content
        </a>

        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 md:px-8 min-h-14 lg:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand wordmark (shrinks safely on 320px–390px screens without overflowing) */}
          <button
            type="button"
            onClick={() => onChangeView('atlas')}
            className="min-w-0 min-h-[44px] flex items-center font-display text-lg sm:text-2xl font-semibold tracking-tight text-[var(--color-ink)] cursor-pointer hover:opacity-80 transition-opacity text-left truncate"
          >
            <span className="truncate">Years of Rice &amp; Salt</span>
          </button>

          {/* Zone 2: Desktop primary navigation (phones/tablets use MobileBottomNav) */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-7 text-sm font-medium shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onChangeView(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[var(--color-ink)]'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[var(--color-ink)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Companion controls (44x44 touch targets on mobile, zero horizontal overflow) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="min-h-[44px] min-w-[44px] lg:min-h-[36px] lg:h-9 lg:min-w-0 lg:px-2.5 inline-flex items-center justify-center gap-2 border border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Search atlas, souls, and books"
              title="Search (Ctrl+K or /)"
            >
              <Search className="w-4 h-4 lg:w-3.5 lg:h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden xl:inline font-mono text-[10px] px-1 py-0.5 bg-[var(--color-limestone)] text-[var(--color-ink-faint)]">
                Ctrl K
              </kbd>
            </button>

            {/* Mobile compact Spoiler Shield button -> opens native bottom sheet */}
            <button
              type="button"
              onClick={() => setShieldSheetOpen(true)}
              className={`md:hidden relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center border transition-colors cursor-pointer ${
                spoilerActive
                  ? 'border-[var(--color-soul-b)] bg-[var(--color-soul-b)]/15 text-[var(--color-soul-b)]'
                  : 'border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
              aria-label={
                spoilerActive
                  ? `Spoiler Shield active up to Book ${activeRoman}`
                  : 'Spoiler Shield settings (all books visible)'
              }
              title="Spoiler Shield"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              {spoilerActive && (
                <span className="absolute -top-1 -right-1 px-1 min-w-[18px] h-[16px] flex items-center justify-center bg-[var(--color-soul-b)] text-[var(--color-glyph-text)] font-mono text-[9px] font-semibold">
                  {activeRoman}
                </span>
              )}
            </button>

            {/* Tablet/Desktop inline Spoiler Shield select */}
            <div
              className={`hidden md:inline-flex h-9 items-center gap-1.5 px-2 border transition-colors ${
                spoilerActive
                  ? 'border-[var(--color-soul-b)] bg-[var(--color-soul-b)]/10 text-[var(--color-soul-b)]'
                  : 'border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)]'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <label htmlFor="spoiler-shield-select" className="visually-hidden">
                Spoiler shield reading progress
              </label>
              <select
                id="spoiler-shield-select"
                value={spoilerMaxBook}
                onChange={(e) => onChangeSpoilerMaxBook(Number(e.target.value))}
                className="bg-transparent text-xs font-medium text-inherit cursor-pointer focus:outline-none pr-1"
                title="Mask eras beyond the book you are currently reading"
              >
                <option value={10} className="text-[var(--color-ink)] bg-[var(--color-paper-soft)]">
                  All Books (No Shield)
                </option>
                {BOOKS.slice(0, 9).map((b) => (
                  <option
                    key={b.number}
                    value={b.number}
                    className="text-[var(--color-ink)] bg-[var(--color-paper-soft)]"
                  >
                    Up to Book {b.roman}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[44px] min-w-[44px] lg:min-h-[36px] lg:h-9 lg:w-9 inline-flex items-center justify-center border border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer shrink-0"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={
                theme === 'dark'
                  ? 'Switch to light parchment theme'
                  : 'Switch to nocturnal dark theme'
              }
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenEraFolio}
              className="min-h-[44px] lg:min-h-[36px] lg:h-9 px-3 sm:px-3.5 text-xs font-medium tracking-wide bg-[var(--color-ink)] text-[var(--color-paper-soft)] hover:bg-[var(--color-ink-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">Read</span>
              <span className="hidden sm:inline">Read Era</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Spoiler Shield Native Bottom Sheet */}
      <dialog
        ref={shieldDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="spoiler-sheet-heading"
        onClose={() => setShieldSheetOpen(false)}
        className="fixed inset-x-0 bottom-0 top-auto m-0 p-0 w-full max-w-none bg-[var(--color-paper)] text-[var(--color-ink)] border-t border-[var(--color-hairline)] shadow-2xl open:flex open:flex-col max-h-[80dvh] safe-bottom"
      >
        <div className="px-4 py-3 border-b border-[var(--color-hairline)] bg-[var(--color-paper-soft)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--color-soul-b)]" aria-hidden="true" />
            <h1 id="spoiler-sheet-heading" className="font-display text-xl font-semibold">
              Spoiler Shield
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShieldSheetOpen(false)}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            aria-label="Close Spoiler Shield settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          <p className="text-xs text-[var(--color-ink-muted)]">
            Mask eras, character arcs, bardo interludes, and search results beyond the book you are
            currently reading.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onChangeSpoilerMaxBook(10);
                setShieldSheetOpen(false);
              }}
              className={`col-span-2 min-h-[44px] px-3 py-2 text-xs font-medium border text-left transition-colors cursor-pointer ${
                spoilerMaxBook === 10
                  ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                  : 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] border-[var(--color-hairline)]'
              }`}
            >
              All Books Visible (No Shield)
            </button>
            {BOOKS.slice(0, 9).map((b) => {
              const selected = spoilerMaxBook === b.number;
              return (
                <button
                  key={b.number}
                  type="button"
                  onClick={() => {
                    onChangeSpoilerMaxBook(b.number);
                    setShieldSheetOpen(false);
                  }}
                  className={`min-h-[44px] px-3 py-2 text-left border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--color-soul-b)] text-[var(--color-glyph-text)] border-[var(--color-soul-b)]'
                      : 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] border-[var(--color-hairline)]'
                  }`}
                >
                  <div className="font-mono text-[11px] font-medium">Up to Book {b.roman}</div>
                  <div
                    className={`text-[11px] truncate ${
                      selected ? 'opacity-85' : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    {b.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}
