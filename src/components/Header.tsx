import { Moon, Search, Shield, Sun } from 'lucide-react';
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
  const spoilerActive = spoilerMaxBook < 10;

  return (
    <header className="sticky top-0 z-30 bg-[var(--color-paper)]/95 backdrop-blur-xs border-b border-[var(--color-hairline)]">
      <a
        href="#main-content"
        className="visually-hidden focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:bg-[var(--color-ink)] focus:text-[var(--color-paper-soft)] focus:text-xs"
      >
        Skip to main content
      </a>

      <div className="max-w-[1440px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4 md:gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('atlas')}
          className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          Years of Rice and Salt
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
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

        {/* Zone 3: Companion controls (Search, Spoiler Shield, Read Era) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="h-9 px-2.5 inline-flex items-center gap-2 border border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer whitespace-nowrap"
            aria-label="Search atlas, souls, and books"
            title="Search (Ctrl+K or /)"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden xl:inline font-mono text-[10px] px-1 py-0.5 bg-[var(--color-limestone)] text-[var(--color-ink-faint)]">
              Ctrl K
            </kbd>
          </button>

          <div
            className={`h-9 inline-flex items-center gap-1.5 px-2 border transition-colors ${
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
            className="h-9 w-9 inline-flex items-center justify-center border border-[var(--color-hairline)] bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer shrink-0"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light parchment theme' : 'Switch to nocturnal dark theme'}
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
            className="h-9 px-3.5 text-xs font-medium tracking-wide bg-[var(--color-ink)] text-[var(--color-paper-soft)] hover:bg-[var(--color-ink-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Read Era
          </button>
        </div>
      </div>

      {/* Compact mobile/tablet nav row below lg breakpoint */}
      <nav
        aria-label="Mobile sections"
        className="lg:hidden flex items-center gap-5 px-5 pb-2.5 text-sm overflow-x-auto border-t border-[var(--color-hairline)]/60 pt-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChangeView(item.id)}
              className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                isActive
                  ? 'text-[var(--color-ink)] border-b border-[var(--color-ink)] font-medium'
                  : 'text-[var(--color-ink-muted)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
