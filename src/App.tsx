import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Incarnation, SoulId, ViewMode } from './data/types';
import {
  ALL_SOUL_ORDER,
  BOOKS,
  CORE_SOUL_ORDER,
  INCARNATIONS,
  SOULS,
  getBookByNumber,
} from './data/atlasData';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileCharacterSheet } from './components/MobileCharacterSheet';
import { WorldAtlasMap } from './components/WorldAtlasMap';
import { EraScrubber } from './components/EraScrubber';
import { AtlasFolioPanel } from './components/AtlasFolioPanel';
import { EraFolioDrawer } from './components/EraFolioDrawer';
import { ScrollAtlasChronicle } from './components/ScrollAtlasChronicle';
import { SearchPalette, type SearchResult } from './components/SearchPalette';
import { SoulGlyph } from './components/SoulGlyph';
import { useColorScheme } from './hooks/useColorScheme';

// Lazy-load secondary views so initial Atlas paint stays lean
const RelationalGraphView = lazy(() =>
  import('./components/RelationalGraphView').then((m) => ({ default: m.RelationalGraphView }))
);
const TimelineMatrixView = lazy(() =>
  import('./components/TimelineMatrixView').then((m) => ({ default: m.TimelineMatrixView }))
);
const SoulsDirectoryView = lazy(() =>
  import('./components/SoulsDirectoryView').then((m) => ({ default: m.SoulsDirectoryView }))
);
const BardoView = lazy(() =>
  import('./components/BardoView').then((m) => ({ default: m.BardoView }))
);

const STORAGE_BOOK_KEY = 'yras-atlas-book';
const STORAGE_SPOILER_KEY = 'yras-spoiler-max-book';
const VALID_VIEWS: ViewMode[] = ['atlas', 'graph', 'timeline', 'souls', 'bardo'];
const VALID_SOULS = new Set<SoulId>(ALL_SOUL_ORDER);

function readInitialUrlState() {
  if (typeof window === 'undefined') {
    return {
      view: 'atlas' as ViewMode,
      book: 1,
      soul: 'B' as SoulId,
      inc: null as Incarnation | null,
      ext: false,
      maxBook: 10,
    };
  }
  const params = new URLSearchParams(window.location.search);

  const rawView = params.get('view') as ViewMode | null;
  const view: ViewMode = rawView && VALID_VIEWS.includes(rawView) ? rawView : 'atlas';

  let maxBook = 10;
  const rawMax = params.get('max');
  if (rawMax && Number(rawMax) >= 1 && Number(rawMax) <= 10) {
    maxBook = Number(rawMax);
  } else {
    try {
      const storedMax = Number(window.localStorage.getItem(STORAGE_SPOILER_KEY));
      if (storedMax >= 1 && storedMax <= 10) maxBook = storedMax;
    } catch {
      // Ignore storage errors
    }
  }

  let book = 1;
  const rawBook = params.get('book');
  if (rawBook && Number(rawBook) >= 1 && Number(rawBook) <= 10) {
    book = Number(rawBook);
  } else {
    try {
      const storedBook = Number(window.localStorage.getItem(STORAGE_BOOK_KEY));
      if (storedBook >= 1 && storedBook <= 10) book = storedBook;
    } catch {
      // Ignore storage errors
    }
  }
  book = Math.min(book, maxBook);

  const rawSoul = params.get('soul') as SoulId | null;
  const soul: SoulId = rawSoul && VALID_SOULS.has(rawSoul) ? rawSoul : 'B';

  const rawIncId = params.get('inc');
  const foundInc = rawIncId
    ? INCARNATIONS.find((i) => i.id === rawIncId && i.bookNumber <= maxBook) ?? null
    : null;
  if (foundInc) {
    book = foundInc.bookNumber;
  }

  const ext =
    params.get('ext') === '1' ||
    (foundInc !== null && SOULS[foundInc.soulId].tier === 'extended') ||
    SOULS[soul].tier === 'extended';

  return { view, book, soul, inc: foundInc, ext, maxBook };
}

function ViewFallback() {
  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-16 text-center text-sm font-mono text-[var(--color-ink-muted)]">
      Loading archival folio…
    </div>
  );
}

export default function App() {
  const [initial] = useState(() => readInitialUrlState());
  const [activeView, setActiveView] = useState<ViewMode>(initial.view);
  const [spoilerMaxBook, setSpoilerMaxBook] = useState<number>(initial.maxBook);
  const [currentBookNumber, setCurrentBookNumber] = useState<number>(initial.book);
  const [selectedIncarnation, setSelectedIncarnation] = useState<Incarnation | null>(initial.inc);
  const [selectedSoulId, setSelectedSoulId] = useState<SoulId>(initial.soul);
  const [includeExtended, setIncludeExtended] = useState<boolean>(initial.ext);
  const [visibleSouls, setVisibleSouls] = useState<Set<SoulId>>(
    () => new Set<SoulId>(initial.ext ? ALL_SOUL_ORDER : CORE_SOUL_ORDER)
  );
  const [showArcs, setShowArcs] = useState(true);
  const [showPastTrails, setShowPastTrails] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showBorders, setShowBorders] = useState(true);
  const [showCultural, setShowCultural] = useState(true);
  const [projectionMode, setProjectionMode] = useState<'world' | 'pacific'>(() =>
    initial.book === 3 || initial.book === 5 || initial.book === 10 ? 'pacific' : 'world'
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [folioOpen, setFolioOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileLayersOpen, setMobileLayersOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const { resolved: resolvedTheme, toggle: toggleTheme } = useColorScheme();

  const currentBook = getBookByNumber(currentBookNumber);
  const availableSoulOrder = includeExtended ? ALL_SOUL_ORDER : CORE_SOUL_ORDER;

  // Persist current book & spoiler shield locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOOK_KEY, String(currentBookNumber));
      window.localStorage.setItem(STORAGE_SPOILER_KEY, String(spoilerMaxBook));
    } catch {
      // Ignore storage errors
    }
  }, [currentBookNumber, spoilerMaxBook]);

  // Sync key state to URL query parameters for shareable deep-links
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeView !== 'atlas') params.set('view', activeView);
    if (currentBookNumber !== 1) params.set('book', String(currentBookNumber));
    if (selectedIncarnation) params.set('inc', selectedIncarnation.id);
    if (activeView === 'souls' && selectedSoulId !== 'B') params.set('soul', selectedSoulId);
    if (includeExtended) params.set('ext', '1');
    if (spoilerMaxBook < 10) params.set('max', String(spoilerMaxBook));

    const nextQuery = params.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [
    activeView,
    currentBookNumber,
    selectedIncarnation,
    selectedSoulId,
    includeExtended,
    spoilerMaxBook,
  ]);

  // Handle browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = readInitialUrlState();
      setActiveView(next.view);
      setSpoilerMaxBook(next.maxBook);
      setCurrentBookNumber(next.book);
      setSelectedSoulId(next.soul);
      setSelectedIncarnation(next.inc);
      setIncludeExtended(next.ext);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update document <title> dynamically for accessibility & browser tabs (WCAG 2.4.2)
  useEffect(() => {
    const base = 'Years of Rice and Salt Atlas';
    if (activeView === 'atlas') {
      document.title = selectedIncarnation
        ? `${selectedIncarnation.name} (Book ${currentBook.roman}) — ${base}`
        : `Book ${currentBook.roman}: ${currentBook.title} — ${base}`;
    } else if (activeView === 'graph') {
      document.title = `Relational Graph — ${base}`;
    } else if (activeView === 'timeline') {
      document.title = `Chronology Matrix — ${base}`;
    } else if (activeView === 'souls') {
      document.title = `${SOULS[selectedSoulId].archetype} (${selectedSoulId}) — ${base}`;
    } else if (activeView === 'bardo') {
      document.title = `Bardo Interludes — ${base}`;
    }
  }, [activeView, currentBook, selectedIncarnation, selectedSoulId]);

  // Auto-advance era playback tour (respects spoiler shield)
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentBookNumber((prev) => {
        if (prev >= spoilerMaxBook) {
          setIsPlaying(false);
          return spoilerMaxBook;
        }
        setSelectedIncarnation(null);
        return prev + 1;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying, spoilerMaxBook]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (!playing && currentBookNumber >= spoilerMaxBook) {
        setCurrentBookNumber(1);
        setSelectedIncarnation(null);
      }
      return !playing;
    });
  }, [currentBookNumber, spoilerMaxBook]);

  // Global keyboard shortcuts (Ctrl+K / '/' for search, Arrows & Space in Atlas, Escape to deselect)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }

      if (folioOpen || searchOpen || inField) return;

      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if (e.key === 'Escape' && selectedIncarnation) {
        setSelectedIncarnation(null);
        return;
      }

      if (activeView !== 'atlas') return;

      if (e.key === 'ArrowRight') {
        setIsPlaying(false);
        setSelectedIncarnation(null);
        setCurrentBookNumber((b) => Math.min(spoilerMaxBook, b + 1));
      } else if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setSelectedIncarnation(null);
        setCurrentBookNumber((b) => Math.max(1, b - 1));
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        handleTogglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, folioOpen, searchOpen, selectedIncarnation, spoilerMaxBook, handleTogglePlay]);

  const handleChangeSpoilerMaxBook = (maxBook: number) => {
    setIsPlaying(false);
    setSpoilerMaxBook(maxBook);
    if (currentBookNumber > maxBook) {
      setCurrentBookNumber(maxBook);
      setSelectedIncarnation(null);
    } else if (selectedIncarnation && selectedIncarnation.bookNumber > maxBook) {
      setSelectedIncarnation(null);
    }
    setAnnouncement(
      maxBook < 10
        ? `Spoiler Shield set to Book ${BOOKS[maxBook - 1]?.roman}.`
        : 'Spoiler Shield disabled; all ten books visible.'
    );
  };

  const handleSelectBook = (bookNumber: number) => {
    const safeBook = Math.min(bookNumber, spoilerMaxBook);
    setIsPlaying(false);
    setCurrentBookNumber(safeBook);
    setSelectedIncarnation(null);
    const b = getBookByNumber(safeBook);
    setAnnouncement(`Showing Book ${b.roman}: ${b.title}.`);
  };

  const handleToggleExtended = () => {
    setIncludeExtended((prev) => {
      const next = !prev;
      setVisibleSouls((curr) => {
        const updated = new Set(curr);
        if (next) {
          updated.add('S');
          updated.add('Z');
        } else {
          updated.delete('S');
          updated.delete('Z');
          if (selectedIncarnation && SOULS[selectedIncarnation.soulId].tier === 'extended') {
            setSelectedIncarnation(null);
          }
          if (updated.size === 0) {
            CORE_SOUL_ORDER.forEach((id) => updated.add(id));
          }
        }
        return updated;
      });
      setAnnouncement(
        next ? 'Extended jati souls S and Z enabled.' : 'Showing core jati souls B, K, I, and P.'
      );
      return next;
    });
  };

  const handleToggleSoul = (id: SoulId) => {
    setVisibleSouls((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) {
          next.delete(id);
          if (selectedIncarnation?.soulId === id) {
            setSelectedIncarnation(null);
          }
        }
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleShowAllSouls = () => {
    setVisibleSouls(new Set(availableSoulOrder));
  };

  const handleJumpToIncarnation = (inc: Incarnation) => {
    if (inc.bookNumber > spoilerMaxBook) return;
    setIsPlaying(false);
    setCurrentBookNumber(inc.bookNumber);
    setSelectedIncarnation(inc);
    if (SOULS[inc.soulId].tier === 'extended') {
      setIncludeExtended(true);
    }
    setVisibleSouls((prev) => {
      const next = new Set(prev);
      next.add(inc.soulId);
      return next;
    });
    if (inc.bookNumber === 3 || inc.bookNumber === 5 || inc.bookNumber === 10) {
      setProjectionMode('pacific');
    } else {
      setProjectionMode('world');
    }
    setActiveView('atlas');
    setFolioOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBookAndLocate = (bookNumber: number, inc?: Incarnation) => {
    if (inc) {
      handleJumpToIncarnation(inc);
      return;
    }
    const safeBook = Math.min(bookNumber, spoilerMaxBook);
    setCurrentBookNumber(safeBook);
    setSelectedIncarnation(null);
    setActiveView('atlas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSoulView = (soulId: SoulId) => {
    if (SOULS[soulId].tier === 'extended') {
      setIncludeExtended(true);
    }
    setSelectedSoulId(soulId);
    setActiveView('souls');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSelect = (res: SearchResult) => {
    if (res.kind === 'incarnation') {
      handleJumpToIncarnation(res.item);
    } else if (res.kind === 'book') {
      handleSelectBookAndLocate(res.item.number);
    } else if (res.kind === 'city') {
      handleSelectBookAndLocate(Math.max(1, res.item.minBook));
    } else if (res.kind === 'bardo') {
      setActiveView('bardo');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-paper)] text-[var(--color-ink)] archival-grain">
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <Header
        activeView={activeView}
        onChangeView={(view) => {
          setIsPlaying(false);
          setActiveView(view);
        }}
        onOpenEraFolio={() => setFolioOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        spoilerMaxBook={spoilerMaxBook}
        onChangeSpoilerMaxBook={handleChangeSpoilerMaxBook}
        theme={resolvedTheme}
        onToggleTheme={() => {
          toggleTheme();
          setAnnouncement(
            resolvedTheme === 'dark' ? 'Switched to light theme.' : 'Switched to dark theme.'
          );
        }}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {activeView === 'atlas' && (
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 md:px-8 py-3.5 sm:py-6 md:py-7 space-y-4 sm:space-y-6">
            {/* Compact Atlas Intro & Layer Controls Toolbar (map-first above the fold on mobile) */}
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-3 sm:gap-4 border-b border-[var(--color-hairline)] pb-3 sm:pb-4">
              <div className="space-y-0.5 sm:space-y-1">
                <div className="hidden sm:flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-ink-muted)] font-mono tabular-nums">
                  <span>Kim Stanley Robinson</span>
                  <span aria-hidden="true">·</span>
                  <span>1405–2088</span>
                  <span aria-hidden="true">·</span>
                  <span>Interactive Historical Atlas</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-[var(--color-ink)] leading-tight">
                  Seven Centuries of Returning Souls
                </h1>
              </div>

              {/* Functional Map Controls: single horizontal quick-bar + Layers toggle on mobile */}
              <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center gap-2.5 lg:gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {/* Horizontally scrollable Soul Filters */}
                  <div
                    className="flex items-center gap-0.5 bg-[var(--color-limestone)] p-1 border border-[var(--color-hairline)] overflow-x-auto no-scrollbar min-w-0 flex-1 lg:flex-initial"
                    role="group"
                    aria-label="Filter visible soul lineages"
                  >
                    <button
                      type="button"
                      onClick={handleShowAllSouls}
                      className={`min-h-[38px] lg:min-h-0 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        visibleSouls.size === availableSoulOrder.length
                          ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                          : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      All
                    </button>
                    {availableSoulOrder.map((id) => {
                      const active = visibleSouls.has(id);
                      const s = SOULS[id];
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleToggleSoul(id)}
                          title={`Toggle ${s.archetype} (${s.letter})`}
                          aria-pressed={active}
                          className={`min-h-[38px] lg:min-h-0 px-2 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                              : 'text-[var(--color-ink-faint)] opacity-60 hover:opacity-100'
                          }`}
                        >
                          <SoulGlyph soulId={id} size={12} filled={active} />
                          <span>{id}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleToggleExtended}
                      aria-pressed={includeExtended}
                      title="Toggle secondary recurring souls S (The Sovereign) and Z (The Warrior)"
                      className={`min-h-[38px] lg:min-h-0 px-2.5 py-1.5 text-[11px] font-mono whitespace-nowrap shrink-0 cursor-pointer transition-colors border-l border-[var(--color-hairline)] ml-0.5 ${
                        includeExtended
                          ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)]'
                          : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {includeExtended ? '−S/Z' : '+S/Z'}
                    </button>
                  </div>

                  {/* Mobile Layers Drawer Toggle Button */}
                  <button
                    type="button"
                    aria-expanded={mobileLayersOpen}
                    onClick={() => setMobileLayersOpen((v) => !v)}
                    className={`lg:hidden min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
                      mobileLayersOpen
                        ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                        : 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] border-[var(--color-hairline)]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Layers</span>
                  </button>
                </div>

                {/* Projection & Layer Toggles (collapsible on mobile, always inline on lg+) */}
                <div
                  className={`${
                    mobileLayersOpen ? 'flex' : 'hidden lg:flex'
                  } flex-wrap items-center gap-2.5 lg:gap-3 pt-1 lg:pt-0`}
                >
                  {/* Projection Switch */}
                  <div
                    className="inline-flex items-center gap-0.5 bg-[var(--color-limestone)] p-1 border border-[var(--color-hairline)]"
                    role="group"
                    aria-label="Map projection focus"
                  >
                    <button
                      type="button"
                      onClick={() => setProjectionMode('world')}
                      className={`min-h-[38px] lg:min-h-0 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        projectionMode === 'world'
                          ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                          : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      Eurasia
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectionMode('pacific')}
                      className={`min-h-[38px] lg:min-h-0 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        projectionMode === 'pacific'
                          ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                          : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      Pacific
                    </button>
                  </div>

                  {/* Map Layer Toggles */}
                  <div className="flex flex-wrap items-center gap-2 lg:gap-3 text-xs text-[var(--color-ink-muted)] lg:pl-1">
                    {(
                      [
                        { label: 'Arcs', active: showArcs, toggle: () => setShowArcs((v) => !v) },
                        {
                          label: 'Past Lives',
                          active: showPastTrails,
                          toggle: () => setShowPastTrails((v) => !v),
                        },
                        {
                          label: 'Cities',
                          active: showLabels,
                          toggle: () => setShowLabels((v) => !v),
                        },
                        {
                          label: 'Borders',
                          active: showBorders,
                          toggle: () => setShowBorders((v) => !v),
                        },
                        {
                          label: 'Culture',
                          active: showCultural,
                          toggle: () => setShowCultural((v) => !v),
                        },
                      ] as const
                    ).map((layer) => (
                      <button
                        key={layer.label}
                        type="button"
                        onClick={layer.toggle}
                        aria-pressed={layer.active}
                        className={`min-h-[38px] lg:min-h-0 px-2.5 lg:px-0 py-1 lg:py-0 lg:pb-0.5 border lg:border-0 lg:border-b whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          layer.active
                            ? 'border-[var(--color-ink)] bg-[var(--color-limestone)]/70 lg:bg-transparent text-[var(--color-ink)] font-medium lg:font-normal'
                            : 'border-[var(--color-hairline)] lg:border-transparent hover:text-[var(--color-ink)]'
                        }`}
                      >
                        {layer.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Atlas Split: Map + Scrubber (Left) | Contextual Folio Panel (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
              <div className="lg:col-span-8 flex flex-col gap-3.5 sm:gap-4">
                <WorldAtlasMap
                  currentBook={currentBook}
                  visibleSouls={visibleSouls}
                  selectedIncarnation={selectedIncarnation}
                  onSelectIncarnation={(inc) => {
                    if (inc.bookNumber !== currentBookNumber) {
                      handleJumpToIncarnation(inc);
                    } else {
                      setSelectedIncarnation(inc);
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        setMobileSheetOpen(true);
                      }
                    }
                  }}
                  showArcs={showArcs}
                  showLabels={showLabels}
                  showPastTrails={showPastTrails}
                  showBorders={showBorders}
                  showCultural={showCultural}
                  projectionMode={projectionMode}
                  maxAllowedBook={spoilerMaxBook}
                />

                <EraScrubber
                  currentBookNumber={currentBookNumber}
                  onSelectBook={handleSelectBook}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  maxAllowedBook={spoilerMaxBook}
                />
              </div>

              <div className="lg:col-span-4 lg:max-h-[690px] flex flex-col">
                <AtlasFolioPanel
                  currentBook={currentBook}
                  selectedIncarnation={selectedIncarnation}
                  includeExtended={includeExtended}
                  onSelectIncarnation={setSelectedIncarnation}
                  onJumpToIncarnation={handleJumpToIncarnation}
                  onSelectSoulView={handleOpenSoulView}
                  onOpenEraFolio={() => setFolioOpen(true)}
                />
              </div>
            </div>

            {/* Below-the-fold Editorial Historical Context Band */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[var(--color-hairline)] pt-7">
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-[var(--color-ink-faint)]">
                  Civilizational Center
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                  {currentBook.civilizationalCenter}
                </h2>
                <p className="text-[13.5px] leading-relaxed text-[var(--color-ink-muted)]">
                  {currentBook.worldShift}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-[var(--color-ink-faint)]">
                  Alternate-History Turn
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                  Book {currentBook.roman} Divergence
                </h2>
                <p className="text-[13.5px] leading-relaxed text-[var(--color-ink-muted)]">
                  {currentBook.divergenceNote}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-[var(--color-ink-faint)]">
                  Motif of the Era
                </div>
                <blockquote className="font-display italic text-2xl leading-snug text-[var(--color-ink)]">
                  “{currentBook.themeQuote}”
                </blockquote>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveView('graph')}
                    className="text-xs text-[var(--color-soul-b)] underline underline-offset-4 hover:opacity-75 cursor-pointer"
                  >
                    Open Relational Graph
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      document.getElementById('scroll-chronicle')?.scrollIntoView({
                        behavior: 'smooth',
                      });
                    }}
                    className="text-xs text-[var(--color-ink)] underline underline-offset-4 hover:opacity-75 cursor-pointer"
                  >
                    Scroll Alternate History Chronicle
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeView === 'atlas' && (
          <ScrollAtlasChronicle
            currentBookNumber={currentBookNumber}
            includeExtended={includeExtended}
            maxAllowedBook={spoilerMaxBook}
            onSelectBook={(bookNum) => setCurrentBookNumber(Math.min(bookNum, spoilerMaxBook))}
            onOpenEraFolio={(bookNum) => {
              setCurrentBookNumber(Math.min(bookNum, spoilerMaxBook));
              setFolioOpen(true);
            }}
            onInspectIncarnation={handleJumpToIncarnation}
          />
        )}

        {activeView !== 'atlas' && (
          <Suspense fallback={<ViewFallback />}>
            {activeView === 'graph' && (
              <RelationalGraphView
                currentBookNumber={currentBookNumber}
                includeExtended={includeExtended}
                onToggleExtended={handleToggleExtended}
                spoilerMaxBook={spoilerMaxBook}
                onUnlockSpoilers={() => handleChangeSpoilerMaxBook(10)}
                onSelectBookAndLocate={handleSelectBookAndLocate}
                onOpenEraFolio={(bookNum) => {
                  setCurrentBookNumber(Math.min(bookNum, spoilerMaxBook));
                  setFolioOpen(true);
                }}
                onOpenSoul={handleOpenSoulView}
              />
            )}

            {activeView === 'timeline' && (
              <TimelineMatrixView
                currentBookNumber={currentBookNumber}
                includeExtended={includeExtended}
                onToggleExtended={handleToggleExtended}
                spoilerMaxBook={spoilerMaxBook}
                onUnlockSpoilers={() => handleChangeSpoilerMaxBook(10)}
                onSelectBookAndLocate={handleSelectBookAndLocate}
                onOpenEraFolio={(bookNum) => {
                  setCurrentBookNumber(Math.min(bookNum, spoilerMaxBook));
                  setFolioOpen(true);
                }}
                onOpenSoul={handleOpenSoulView}
                onOpenBardo={() => {
                  setActiveView('bardo');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {activeView === 'souls' && (
              <SoulsDirectoryView
                selectedSoulId={selectedSoulId}
                onSelectSoul={setSelectedSoulId}
                onLocateIncarnation={handleJumpToIncarnation}
                includeExtended={includeExtended}
                onToggleExtended={handleToggleExtended}
                spoilerMaxBook={spoilerMaxBook}
                onUnlockSpoilers={() => handleChangeSpoilerMaxBook(10)}
              />
            )}

            {activeView === 'bardo' && (
              <BardoView
                spoilerMaxBook={spoilerMaxBook}
                onUnlockSpoilers={() => handleChangeSpoilerMaxBook(10)}
                onOpenBook={(bookNum) => {
                  setCurrentBookNumber(Math.min(bookNum, spoilerMaxBook));
                  setFolioOpen(true);
                }}
              />
            )}
          </Suspense>
        )}
      </main>

      <footer className="border-t border-[var(--color-hairline)] bg-[var(--color-paper)] mt-10 pb-20 lg:pb-0">
        <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-6 flex flex-col items-center justify-center text-center gap-2.5 text-xs text-[var(--color-ink-muted)]">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <span className="font-display text-base font-semibold text-[var(--color-ink)]">
              Years of Rice and Salt
            </span>
            <span aria-hidden="true">·</span>
            <span>Interactive Atlas &amp; Reincarnation Companion</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono text-[11px] text-[var(--color-ink-faint)]">
              Shortcuts: Ctrl+K search · ←/→ eras · Space play
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://alvinlim.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--color-ink)] underline underline-offset-4 transition-colors"
            >
              alvinlim.dev
            </a>
            <span aria-hidden="true" className="text-[var(--color-ink-faint)]">
              ·
            </span>
            <button
              type="button"
              onClick={() => setActiveView('bardo')}
              className="hover:text-[var(--color-ink)] cursor-pointer"
            >
              Bardo Interludes
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrentBookNumber((n) => (n >= spoilerMaxBook ? 1 : n + 1))
              }
              className="hover:text-[var(--color-ink)] cursor-pointer font-mono tabular-nums"
            >
              Book {currentBook.roman} / {BOOKS.length}
            </button>
          </div>
        </div>
      </footer>

      <EraFolioDrawer
        open={folioOpen}
        book={currentBook}
        includeExtended={includeExtended}
        maxAllowedBook={spoilerMaxBook}
        onClose={() => setFolioOpen(false)}
        onChangeBook={(n) => {
          setCurrentBookNumber(Math.min(n, spoilerMaxBook));
          setSelectedIncarnation(null);
        }}
        onLocateIncarnation={handleJumpToIncarnation}
        onOpenSoul={handleOpenSoulView}
      />

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        spoilerMaxBook={spoilerMaxBook}
        includeExtended={includeExtended}
        onSelectResult={handleSearchSelect}
      />

      <MobileCharacterSheet
        open={mobileSheetOpen}
        currentBook={currentBook}
        selectedIncarnation={selectedIncarnation}
        includeExtended={includeExtended}
        onClose={() => setMobileSheetOpen(false)}
        onSelectIncarnation={setSelectedIncarnation}
        onJumpToIncarnation={handleJumpToIncarnation}
        onSelectSoulView={handleOpenSoulView}
        onOpenEraFolio={() => setFolioOpen(true)}
      />

      <MobileBottomNav
        activeView={activeView}
        onChangeView={(view) => {
          setIsPlaying(false);
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
