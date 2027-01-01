import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Lock, MapPin, Shield } from 'lucide-react';
import type { BondKind, EraRelationship, Incarnation, SoulId } from '../data/types';
import {
  ALL_SOUL_ORDER,
  BOOKS,
  CORE_SOUL_ORDER,
  SOULS,
  getBookByNumber,
  getIncarnationsForBook,
  getIncarnationsForSoul,
} from '../data/atlasData';
import { BOND_STYLES } from '../data/bondStyles';
import { SoulGlyph } from './SoulGlyph';

interface RelationalGraphViewProps {
  currentBookNumber: number;
  includeExtended?: boolean;
  onToggleExtended?: () => void;
  spoilerMaxBook?: number;
  onUnlockSpoilers?: () => void;
  onSelectBookAndLocate: (bookNumber: number, inc?: Incarnation) => void;
  onOpenEraFolio: (bookNumber: number) => void;
  onOpenSoul: (soulId: SoulId) => void;
}

function shortForm(form: string): string {
  if (form.includes('Tiger')) return 'Tiger';
  if (form.includes('Female → Male')) return 'F→M';
  if (form.includes('Female')) return 'F';
  if (form.includes('Male')) return 'M';
  return 'W';
}

function hasFormShift(prev: Incarnation | undefined, curr: Incarnation): boolean {
  if (!prev) return false;
  const a = shortForm(prev.form);
  const b = shortForm(curr.form);
  return a !== b;
}

const LEFT_PAD = 156;
const RIGHT_PAD = 42;
const TOP_PAD = 84;
const COL_W = 128;
const ROW_H = 108;
const SVG_W = LEFT_PAD + COL_W * 10 + RIGHT_PAD;

type SelectedEdge = {
  bookNumber: number;
  rel: EraRelationship;
};

export function RelationalGraphView({
  currentBookNumber,
  includeExtended = false,
  onToggleExtended,
  spoilerMaxBook = 10,
  onUnlockSpoilers,
  onSelectBookAndLocate,
  onOpenEraFolio,
  onOpenSoul,
}: RelationalGraphViewProps) {
  const [focusSoul, setFocusSoul] = useState<SoulId | 'ALL'>('ALL');
  const [bondFilter, setBondFilter] = useState<BondKind | 'ALL'>('ALL');
  const [highlightShifts, setHighlightShifts] = useState(true);
  const [selectedNode, setSelectedNode] = useState<Incarnation | null>(() => {
    const list = getIncarnationsForBook(Math.min(currentBookNumber, spoilerMaxBook), includeExtended);
    return list[0] ?? null;
  });
  const [selectedEdge, setSelectedEdge] = useState<SelectedEdge | null>(null);

  const activeSoulOrder = includeExtended ? ALL_SOUL_ORDER : CORE_SOUL_ORDER;
  const svgH = TOP_PAD + ROW_H * activeSoulOrder.length + 52;

  const posFor = (soulId: SoulId, bookNumber: number, subIndex = 0, subCount = 1) => {
    const rowIdx = activeSoulOrder.indexOf(soulId);
    const colIdx = bookNumber - 1;
    const baseX = LEFT_PAD + colIdx * COL_W + COL_W / 2;
    const xOffset = subCount > 1 ? (subIndex === 0 ? -24 : 24) : 0;
    return {
      x: baseX + xOffset,
      y: TOP_PAD + rowIdx * ROW_H + ROW_H / 2,
    };
  };

  // Precompute shift flags and sibling sub-positions per incarnation
  const { shiftMap, subPosMap } = useMemo(() => {
    const shifts: Record<string, { shifted: boolean; label: string; prev?: Incarnation }> = {};
    const subPos: Record<string, { subIndex: number; subCount: number }> = {};

    for (const soulId of ALL_SOUL_ORDER) {
      const seq = getIncarnationsForSoul(soulId);
      const byBook = new Map<number, Incarnation[]>();
      for (const inc of seq) {
        const arr = byBook.get(inc.bookNumber) ?? [];
        arr.push(inc);
        byBook.set(inc.bookNumber, arr);
      }
      for (const arr of byBook.values()) {
        arr.forEach((inc, idx) => {
          subPos[inc.id] = { subIndex: idx, subCount: arr.length };
        });
      }

      for (let i = 0; i < seq.length; i++) {
        const curr = seq[i];
        const prev = i > 0 ? seq[i - 1] : undefined;
        const shifted = hasFormShift(prev, curr);
        const label = prev ? `${shortForm(prev.form)}→${shortForm(curr.form)}` : '';
        shifts[curr.id] = { shifted, label, prev };
      }
    }
    return { shiftMap: shifts, subPosMap: subPos };
  }, []);

  const totalShifts = useMemo(
    () =>
      activeSoulOrder.reduce((acc, sid) => {
        const seq = getIncarnationsForSoul(sid).filter((i) => i.bookNumber <= spoilerMaxBook);
        return acc + seq.filter((i) => shiftMap[i.id]?.shifted).length;
      }, 0),
    [activeSoulOrder, shiftMap, spoilerMaxBook]
  );

  const activeBook = selectedEdge
    ? getBookByNumber(selectedEdge.bookNumber)
    : selectedNode
      ? getBookByNumber(selectedNode.bookNumber)
      : getBookByNumber(Math.min(currentBookNumber, spoilerMaxBook));

  const visibleBooks = BOOKS.filter((b) => b.number <= spoilerMaxBook);

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-8 md:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-[var(--color-hairline)] pb-6">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
            Reincarnation Network · {activeSoulOrder.length} Lineages · {visibleBooks.length} Eras ·{' '}
            {totalShifts} Form &amp; Gender Shifts
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-[var(--color-ink)] leading-[1.08] text-balance">
            Relational Graph of the Jati
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[var(--color-ink-muted)]">
            Trace horizontal reincarnation threads as souls change name, gender, and form across
            centuries—and vertical bond arcs connecting them within each era. Click any node or arc
            to inspect its transformation.
          </p>
        </div>

        {/* Interactive Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Soul Highlight Filter */}
          <div
            className="inline-flex items-center gap-0.5 bg-[var(--color-limestone)] p-1 border border-[var(--color-hairline)] overflow-x-auto no-scrollbar max-w-full"
            role="group"
            aria-label="Highlight soul lineage"
          >
            <button
              type="button"
              onClick={() => setFocusSoul('ALL')}
              className={`min-h-[38px] md:min-h-0 px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                focusSoul === 'ALL'
                  ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              All
            </button>
            {activeSoulOrder.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setFocusSoul(id)}
                className={`min-h-[38px] md:min-h-0 px-2.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  focusSoul === id
                    ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                <SoulGlyph soulId={id} size={11} />
                <span>{id}</span>
              </button>
            ))}
          </div>

          {/* Bond Type Filter */}
          <select
            value={bondFilter}
            onChange={(e) => setBondFilter(e.target.value as BondKind | 'ALL')}
            aria-label="Filter relationship bond type"
            className="min-h-[44px] md:min-h-0 bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] px-3 py-2 text-xs text-[var(--color-ink)] font-body cursor-pointer"
          >
            <option value="ALL">All relationship types</option>
            {(Object.keys(BOND_STYLES) as BondKind[]).map((kind) => (
              <option key={kind} value={kind}>
                {BOND_STYLES[kind].label}
              </option>
            ))}
          </select>

          {/* Gender/Form Shift Toggle */}
          <button
            type="button"
            aria-pressed={highlightShifts}
            onClick={() => setHighlightShifts((v) => !v)}
            className={`min-h-[44px] md:min-h-0 px-3 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
              highlightShifts
                ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)]'
                : 'bg-[var(--color-paper-soft)] text-[var(--color-ink-muted)] border-[var(--color-hairline)] hover:text-[var(--color-ink)]'
            }`}
          >
            Gender &amp; Form Shifts
          </button>

          {onToggleExtended && (
            <button
              type="button"
              aria-pressed={includeExtended}
              onClick={onToggleExtended}
              className={`min-h-[44px] md:min-h-0 px-3 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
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
              Spoiler Shield active: columns beyond Book{' '}
              <strong>{BOOKS[spoilerMaxBook - 1]?.roman}</strong> are locked.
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

      {/* Mobile Compact Era-by-Era Cards with INLINE expandable inspector (< md) */}
      <div className="md:hidden space-y-3">
        <p className="text-xs font-mono text-[var(--color-ink-muted)]">
          Tap any soul chip to inspect its rebirth transformation and bonds inline.
        </p>
        <div className="grid grid-cols-1 gap-3">
          {visibleBooks.map((book) => {
            const incs = getIncarnationsForBook(book.number, includeExtended).filter(
              (inc) => focusSoul === 'ALL' || inc.soulId === focusSoul
            );
            const selectedInThisBook =
              selectedNode && selectedNode.bookNumber === book.number ? selectedNode : null;
            const bookRels = book.relationships.filter(
              (r) =>
                activeSoulOrder.includes(r.from) &&
                activeSoulOrder.includes(r.to) &&
                (bondFilter === 'ALL' || bondFilter === r.kind) &&
                (!selectedInThisBook ||
                  r.from === selectedInThisBook.soulId ||
                  r.to === selectedInThisBook.soulId)
            );

            return (
              <div
                key={book.number}
                className="bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-4 space-y-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-semibold text-[var(--color-ink)]">
                    Book {book.roman}: {book.title}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--color-ink-faint)] shrink-0">
                    {book.dateRange}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {incs.map((inc) => {
                    const isSelected = selectedNode?.id === inc.id;
                    const shift = shiftMap[inc.id];
                    return (
                      <button
                        key={inc.id}
                        type="button"
                        onClick={() => {
                          setSelectedEdge(null);
                          setSelectedNode(isSelected ? null : inc);
                        }}
                        className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[var(--color-ink)] text-[var(--color-paper-soft)] border-[var(--color-ink)] font-medium'
                            : 'border-[var(--color-hairline)] bg-[var(--color-paper)] text-[var(--color-ink)]'
                        }`}
                      >
                        <SoulGlyph soulId={inc.soulId} size={12} />
                        <span>{inc.name}</span>
                        <span
                          className={`font-mono text-[10px] ${
                            isSelected ? 'opacity-85' : 'text-[var(--color-ink-faint)]'
                          }`}
                        >
                          {highlightShifts && shift?.shifted ? shift.label : shortForm(inc.form)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Inline Expanded Dossier right inside this era card */}
                {selectedInThisBook && (
                  <div className="pt-3 border-t border-[var(--color-hairline)] space-y-3">
                    <div className="text-xs font-mono text-[var(--color-ink-muted)]">
                      {SOULS[selectedInThisBook.soulId].archetype} · {selectedInThisBook.form} ·{' '}
                      {selectedInThisBook.placeName}
                    </div>
                    {shiftMap[selectedInThisBook.id]?.prev && (
                      <div className="text-xs text-[var(--color-ink-muted)]">
                        Reborn from{' '}
                        <strong className="text-[var(--color-ink)]">
                          {shiftMap[selectedInThisBook.id].prev?.name}
                        </strong>{' '}
                        ({shiftMap[selectedInThisBook.id].prev?.form}) → {selectedInThisBook.form}
                      </div>
                    )}
                    <p className="text-[13px] leading-relaxed text-[var(--color-ink)]">
                      {selectedInThisBook.bio}
                    </p>
                    {bookRels.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[var(--color-hairline)]/70">
                        <div className="text-[10.5px] font-mono text-[var(--color-ink-faint)]">
                          Connected Bonds
                        </div>
                        {bookRels.map((rel) => (
                          <div key={`${rel.from}-${rel.to}`} className="text-xs text-[var(--color-ink-muted)]">
                            <span className="font-mono font-medium text-[var(--color-ink)]">
                              {rel.from} ↔ {rel.to}
                            </span>{' '}
                            · {rel.label} — {rel.summary}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectBookAndLocate(selectedInThisBook.bookNumber, selectedInThisBook)
                        }
                        className="min-h-[44px] px-4 inline-flex items-center gap-1.5 bg-[var(--color-ink)] text-[var(--color-paper-soft)] text-xs font-medium cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Locate on Atlas</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenSoul(selectedInThisBook.soulId)}
                        className="min-h-[44px] px-4 border border-[var(--color-hairline)] text-xs font-medium text-[var(--color-ink)] cursor-pointer"
                      >
                        Full Lineage
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive SVG Relational Graph Canvas (md and up) */}
      <div className="hidden md:block bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] overflow-x-auto panel-scroll">
        <svg
          viewBox={`0 0 ${SVG_W} ${svgH}`}
          className="w-full min-w-[1160px] h-auto block select-none"
          role="img"
          aria-label="Relational graph tracing reincarnations and evolving bonds across ten books"
        >
          {/* Era column bands */}
          {BOOKS.map((book, idx) => {
            const x = LEFT_PAD + idx * COL_W;
            const locked = book.number > spoilerMaxBook;
            const isActiveCol =
              !locked &&
              ((selectedNode && selectedNode.bookNumber === book.number) ||
                (selectedEdge && selectedEdge.bookNumber === book.number));
            return (
              <g key={`col-${book.number}`}>
                <rect
                  x={x}
                  y={TOP_PAD - 14}
                  width={COL_W}
                  height={ROW_H * activeSoulOrder.length + 26}
                  fill={
                    locked
                      ? 'var(--graph-col-locked)'
                      : isActiveCol
                        ? 'var(--graph-col-active)'
                        : idx % 2 === 0
                          ? 'var(--graph-col-even)'
                          : 'var(--graph-col-odd)'
                  }
                  opacity={locked ? 0.65 : isActiveCol ? 0.95 : 0.8}
                />
                <line
                  x1={x}
                  y1={TOP_PAD - 14}
                  x2={x}
                  y2={TOP_PAD + ROW_H * activeSoulOrder.length + 12}
                  stroke="var(--graph-divider)"
                  strokeWidth="0.7"
                  strokeDasharray="3 4"
                />

                {/* Era Header */}
                <g
                  className={locked ? 'cursor-not-allowed' : 'cursor-pointer'}
                  opacity={locked ? 0.45 : 1}
                  onClick={() => {
                    if (locked) return;
                    const list = getIncarnationsForBook(book.number, includeExtended);
                    setSelectedEdge(null);
                    setSelectedNode(list[0] ?? null);
                  }}
                >
                  <text
                    x={x + COL_W / 2}
                    y={30}
                    textAnchor="middle"
                    fontFamily="var(--font-display)"
                    fontSize="18"
                    fontWeight="600"
                    fill="var(--color-ink)"
                  >
                    Book {book.roman}
                  </text>
                  <text
                    x={x + COL_W / 2}
                    y={46}
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    fill="var(--color-ink-faint)"
                  >
                    {locked ? 'Veiled' : book.dateRange}
                  </text>
                  <text
                    x={x + COL_W / 2}
                    y={61}
                    textAnchor="middle"
                    fontFamily="var(--font-body)"
                    fontSize="9.2"
                    fontStyle="italic"
                    fill="var(--color-ink-faint)"
                  >
                    {locked
                      ? 'Spoiler Shield'
                      : book.title.length > 18
                        ? `${book.title.slice(0, 17)}…`
                        : book.title}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Horizontal lane labels */}
          {activeSoulOrder.map((soulId, rowIdx) => {
            const soul = SOULS[soulId];
            const y = TOP_PAD + rowIdx * ROW_H + ROW_H / 2;
            const dimmed = focusSoul !== 'ALL' && focusSoul !== soulId;
            return (
              <g
                key={`lane-${soulId}`}
                className="cursor-pointer"
                opacity={dimmed ? 0.35 : 1}
                onClick={() => onOpenSoul(soulId)}
              >
                <line
                  x1={LEFT_PAD}
                  y1={y}
                  x2={LEFT_PAD + COL_W * 10}
                  y2={y}
                  stroke={soul.color}
                  strokeWidth="0.6"
                  opacity="0.15"
                />
                <text
                  x={20}
                  y={y - 6}
                  fontFamily="var(--font-display)"
                  fontSize="19"
                  fontWeight="600"
                  fill={soul.color}
                >
                  {soul.archetype}
                </text>
                <text
                  x={20}
                  y={y + 11}
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  fill="var(--color-ink-muted)"
                >
                  Lineage {soul.letter}
                  {soul.tier === 'extended' ? ' · Ext' : ''}
                </text>
                <text
                  x={20}
                  y={y + 25}
                  fontFamily="var(--font-body)"
                  fontSize="8.8"
                  fill="var(--color-ink-faint)"
                >
                  {soul.epithet.split(',')[0]}
                </text>
              </g>
            );
          })}

          {/* Cross-lane intra-era relationship arcs */}
          {visibleBooks.map((book) =>
            book.relationships
              .filter(
                (rel) =>
                  activeSoulOrder.includes(rel.from) && activeSoulOrder.includes(rel.to)
              )
              .map((rel) => {
                const p1 = posFor(rel.from, book.number);
                const p2 = posFor(rel.to, book.number);
                const meta = BOND_STYLES[rel.kind];
                const rowDiff = Math.abs(
                  activeSoulOrder.indexOf(rel.from) - activeSoulOrder.indexOf(rel.to)
                );
                const curveOffset = Math.min(54, 16 + rowDiff * 11);
                const cx = p1.x + (rel.from === 'B' && rowDiff >= 3 ? -curveOffset : curveOffset);
                const cy = (p1.y + p2.y) / 2;

                const matchesBond = bondFilter === 'ALL' || bondFilter === rel.kind;
                const matchesSoul =
                  focusSoul === 'ALL' || rel.from === focusSoul || rel.to === focusSoul;
                const isSelected =
                  selectedEdge?.bookNumber === book.number &&
                  selectedEdge.rel.from === rel.from &&
                  selectedEdge.rel.to === rel.to;
                const connectedToSelectedNode =
                  selectedNode?.bookNumber === book.number &&
                  (rel.from === selectedNode.soulId || rel.to === selectedNode.soulId);

                const opacity =
                  !matchesBond || !matchesSoul
                    ? 0.08
                    : isSelected
                      ? 1
                      : connectedToSelectedNode
                        ? 0.9
                        : 0.42;

                return (
                  <g
                    key={`rel-${book.number}-${rel.from}-${rel.to}`}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Book ${book.roman}: ${rel.from} and ${rel.to} — ${rel.label}`}
                    onClick={() => {
                      setSelectedNode(null);
                      setSelectedEdge({ bookNumber: book.number, rel });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        setSelectedNode(null);
                        setSelectedEdge({ bookNumber: book.number, rel });
                      } else if (e.key === ' ') {
                        e.preventDefault();
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === ' ') {
                        setSelectedNode(null);
                        setSelectedEdge({ bookNumber: book.number, rel });
                      }
                    }}
                  >
                    <path
                      d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="12"
                    />
                    <path
                      d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                      fill="none"
                      stroke={meta.stroke}
                      strokeWidth={isSelected ? 2.6 : connectedToSelectedNode ? 1.9 : 1.15}
                      strokeDasharray={meta.dash}
                      opacity={opacity}
                      className="arc-fade"
                    />
                  </g>
                );
              })
          )}

          {/* Horizontal Reincarnation Threads per Soul */}
          {activeSoulOrder.map((soulId) => {
            const soul = SOULS[soulId];
            const seq = getIncarnationsForSoul(soulId).filter(
              (i) => i.bookNumber <= spoilerMaxBook
            );
            const dimmed = focusSoul !== 'ALL' && focusSoul !== soulId;

            return seq.slice(0, -1).map((curr, idx) => {
              const next = seq[idx + 1];
              const sp1 = subPosMap[curr.id] ?? { subIndex: 0, subCount: 1 };
              const sp2 = subPosMap[next.id] ?? { subIndex: 0, subCount: 1 };
              const p1 = posFor(soulId, curr.bookNumber, sp1.subIndex, sp1.subCount);
              const p2 = posFor(soulId, next.bookNumber, sp2.subIndex, sp2.subCount);
              const nextShift = shiftMap[next.id];
              const isMidBook = curr.bookNumber === next.bookNumber;
              const showTag = highlightShifts && nextShift?.shifted && !dimmed;

              return (
                <g key={`thread-${curr.id}-${next.id}`}>
                  <line
                    x1={p1.x + 11}
                    y1={p1.y}
                    x2={p2.x - 11}
                    y2={p2.y}
                    stroke={soul.color}
                    strokeWidth={dimmed ? 1 : isMidBook ? 1.8 : 2}
                    strokeDasharray={
                      isMidBook ? '2.5 2' : next.bookNumber - curr.bookNumber > 1 ? '4 4' : undefined
                    }
                    opacity={dimmed ? 0.14 : 0.68}
                  />
                  {showTag && (
                    <g transform={`translate(${(p1.x + p2.x) / 2}, ${p1.y - 16})`}>
                      <rect
                        x="-24"
                        y="-8"
                        width="48"
                        height="14"
                        fill="var(--color-paper-soft)"
                        stroke={soul.color}
                        strokeWidth="0.7"
                        opacity="0.95"
                      />
                      <text
                        y="2"
                        textAnchor="middle"
                        fontFamily="var(--font-mono)"
                        fontSize="8.5"
                        fontWeight="500"
                        fill={soul.color}
                      >
                        {nextShift.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            });
          })}

          {/* Incarnation Nodes */}
          {activeSoulOrder.map((soulId) => {
            const soul = SOULS[soulId];
            const seq = getIncarnationsForSoul(soulId).filter(
              (i) => i.bookNumber <= spoilerMaxBook
            );
            const dimmed = focusSoul !== 'ALL' && focusSoul !== soulId;

            return seq.map((inc) => {
              const sp = subPosMap[inc.id] ?? { subIndex: 0, subCount: 1 };
              const { x, y } = posFor(soulId, inc.bookNumber, sp.subIndex, sp.subCount);
              const info = shiftMap[inc.id];
              const isSelected = selectedNode?.id === inc.id;
              const isEdgeEndpoint =
                selectedEdge?.bookNumber === inc.bookNumber &&
                (selectedEdge.rel.from === soulId || selectedEdge.rel.to === soulId);
              const showShiftRing = highlightShifts && info?.shifted;
              const displayShort =
                inc.name.split(' ')[0] === 'The'
                  ? inc.name.split(' ').slice(0, 2).join(' ')
                  : inc.name.split(' ')[0];

              return (
                <g
                  key={inc.id}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  opacity={dimmed ? 0.25 : 1}
                  onClick={() => {
                    setSelectedEdge(null);
                    setSelectedNode(inc);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${inc.name}, ${inc.form}, Book ${getBookByNumber(inc.bookNumber).roman}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setSelectedEdge(null);
                      setSelectedNode(inc);
                    } else if (e.key === ' ') {
                      e.preventDefault();
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === ' ') {
                      setSelectedEdge(null);
                      setSelectedNode(inc);
                    }
                  }}
                >
                  {(isSelected || isEdgeEndpoint || showShiftRing) && (
                    <circle
                      r={isSelected ? 17 : isEdgeEndpoint ? 16 : 14}
                      fill={isSelected ? soul.softTint : 'none'}
                      stroke={soul.color}
                      strokeWidth={isSelected ? 1.8 : 1}
                      strokeDasharray={showShiftRing && !isSelected ? '2.5 2' : undefined}
                      opacity={isSelected ? 0.95 : 0.65}
                    />
                  )}

                  {soul.shape === 'circle' && (
                    <circle r="9.5" fill={soul.color} stroke="var(--color-glyph-halo)" strokeWidth="1.6" />
                  )}
                  {soul.shape === 'diamond' && (
                    <polygon
                      points="0,-11.5 11.5,0 0,11.5 -11.5,0"
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth="1.6"
                    />
                  )}
                  {soul.shape === 'square' && (
                    <rect
                      x="-8.5"
                      y="-8.5"
                      width="17"
                      height="17"
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth="1.6"
                    />
                  )}
                  {soul.shape === 'triangle' && (
                    <polygon
                      points="0,-11 11,8.5 -11,8.5"
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth="1.6"
                    />
                  )}
                  {soul.shape === 'hexagon' && (
                    <polygon
                      points="0,-10.5 9.2,-5.2 9.2,5.2 0,10.5 -9.2,5.2 -9.2,-5.2"
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth="1.6"
                    />
                  )}
                  {soul.shape === 'pentagon' && (
                    <polygon
                      points="0,-10.8 10.2,-3.3 6.3,8.8 -6.3,8.8 -10.2,-3.3"
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth="1.6"
                    />
                  )}

                  <text
                    y={soul.shape === 'triangle' ? 3 : 3.2}
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize="8.2"
                    fontWeight="600"
                    fill="var(--color-glyph-text)"
                  >
                    {shortForm(inc.form) === 'Tiger' ? 'T' : shortForm(inc.form).slice(0, 1)}
                  </text>

                  {/* Character name directly beneath node */}
                  <text
                    y={sp.subCount > 1 && sp.subIndex === 1 ? 26 : 24}
                    textAnchor="middle"
                    fontFamily="var(--font-display)"
                    fontSize={sp.subCount > 1 ? '11' : '12.5'}
                    fontWeight={isSelected ? 700 : 600}
                    fill="var(--color-ink)"
                  >
                    {displayShort.length > 11 ? `${displayShort.slice(0, 10)}…` : displayShort}
                  </text>
                  <text
                    y={36}
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize="8.2"
                    fill="var(--color-ink-faint)"
                  >
                    {sp.subCount > 1
                      ? shortForm(inc.form)
                      : `${shortForm(inc.form)} · ${inc.placeName.split('·')[0].trim().slice(0, 10)}`}
                  </text>
                </g>
              );
            });
          })}

          {/* Legend along bottom inside SVG */}
          <g transform={`translate(${LEFT_PAD}, ${svgH - 18})`}>
            {(Object.entries(BOND_STYLES) as [BondKind, { label: string; stroke: string; dash?: string }][]).map(
              ([kind, meta], idx) => (
                <g key={kind} transform={`translate(${idx * 155}, 0)`}>
                  <line
                    x1="0"
                    y1="-3.5"
                    x2="20"
                    y2="-3.5"
                    stroke={meta.stroke}
                    strokeWidth="2"
                    strokeDasharray={meta.dash}
                  />
                  <text
                    x="26"
                    y="0"
                    fontFamily="var(--font-mono)"
                    fontSize="9.2"
                    fill="var(--color-ink-muted)"
                  >
                    {meta.label}
                  </text>
                </g>
              )
            )}
          </g>
        </svg>
      </div>

      {/* Live Selected Node / Edge Inspector Panel (desktop md+, mobile uses inline expansion above) */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-6 space-y-4">
          {selectedEdge ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)]">
                <span>
                  Book {activeBook.roman} ({activeBook.dateRange})
                </span>
                <span aria-hidden="true">·</span>
                <span>{BOND_STYLES[selectedEdge.rel.kind].label}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-display text-3xl font-semibold text-[var(--color-ink)]">
                  <SoulGlyph soulId={selectedEdge.rel.from} size={18} withLetter />
                  {getIncarnationsForBook(selectedEdge.bookNumber, true).find(
                    (i) => i.soulId === selectedEdge.rel.from
                  )?.name ?? selectedEdge.rel.from}
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--color-ink-faint)]" />
                <span className="inline-flex items-center gap-1.5 font-display text-3xl font-semibold text-[var(--color-ink)]">
                  <SoulGlyph soulId={selectedEdge.rel.to} size={18} withLetter />
                  {getIncarnationsForBook(selectedEdge.bookNumber, true).find(
                    (i) => i.soulId === selectedEdge.rel.to
                  )?.name ?? selectedEdge.rel.to}
                </span>
              </div>
              <div className="text-sm font-medium text-[var(--color-ink)]">
                {selectedEdge.rel.label}
              </div>
              <p className="text-[14.5px] leading-relaxed text-[var(--color-ink-muted)]">
                {selectedEdge.rel.summary}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectBookAndLocate(selectedEdge.bookNumber)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--color-ink)] text-[var(--color-paper-soft)] text-xs font-medium hover:bg-[var(--color-ink-hover)] cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Open on World Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEraFolio(selectedEdge.bookNumber)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[var(--color-hairline)] text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Book {activeBook.roman}</span>
                </button>
              </div>
            </>
          ) : selectedNode && selectedNode.bookNumber <= spoilerMaxBook ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
                <SoulGlyph soulId={selectedNode.soulId} size={14} withLetter />
                <span style={{ color: SOULS[selectedNode.soulId].color }} className="font-medium">
                  {SOULS[selectedNode.soulId].archetype}
                </span>
                <span aria-hidden="true">·</span>
                <span>Book {getBookByNumber(selectedNode.bookNumber).roman}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedNode.yearsLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedNode.form}</span>
              </div>
              <h2 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
                {selectedNode.name}
                {selectedNode.secondaryName && (
                  <span className="text-lg italic font-normal text-[var(--color-ink-muted)] ml-2">
                    ({selectedNode.secondaryName})
                  </span>
                )}
              </h2>
              {shiftMap[selectedNode.id]?.prev && (
                <div className="text-xs text-[var(--color-ink-muted)] border-b border-[var(--color-hairline)] pb-3">
                  Reborn from{' '}
                  <span className="font-medium text-[var(--color-ink)]">
                    {shiftMap[selectedNode.id].prev?.name}
                  </span>{' '}
                  ({shiftMap[selectedNode.id].prev?.form}) &rarr;{' '}
                  <span className="font-medium text-[var(--color-ink)]">{selectedNode.form}</span>
                  {shiftMap[selectedNode.id].shifted ? ' — Gender / form transformation' : ''}
                </div>
              )}
              <p className="text-[14px] leading-relaxed text-[var(--color-ink)]">
                {selectedNode.bio}
              </p>
              <div className="text-[13px] italic text-[var(--color-ink-muted)]">
                {selectedNode.worldviewTitle}: {selectedNode.worldviewNote}
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectBookAndLocate(selectedNode.bookNumber, selectedNode)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--color-ink)] text-[var(--color-paper-soft)] text-xs font-medium hover:bg-[var(--color-ink-hover)] cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Locate on World Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSoul(selectedNode.soulId)}
                  className="px-4 py-2 border border-[var(--color-hairline)] text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
                >
                  View Full Lineage
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--color-ink-muted)] inline-flex items-center gap-2">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Select any unlocked incarnation node or relationship arc above to inspect its history.</span>
            </p>
          )}
        </div>

        {/* Active Era Bond Summary List */}
        <div className="lg:col-span-5 bg-[var(--color-paper-soft)] border border-[var(--color-hairline)] p-6 space-y-3">
          <div className="flex items-baseline justify-between gap-2 border-b border-[var(--color-hairline)] pb-2.5">
            <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
              Book {activeBook.roman} Bonds
            </h3>
            <span className="text-xs font-mono text-[var(--color-ink-faint)] tabular-nums">
              {activeBook.dateRange}
            </span>
          </div>
          <div className="divide-y divide-[var(--color-hairline)]/80">
            {activeBook.relationships
              .filter(
                (rel) =>
                  activeSoulOrder.includes(rel.from) && activeSoulOrder.includes(rel.to)
              )
              .map((rel) => (
                <button
                  key={`${rel.from}-${rel.to}`}
                  type="button"
                  onClick={() => {
                    setSelectedNode(null);
                    setSelectedEdge({ bookNumber: activeBook.number, rel });
                  }}
                  className="w-full py-2.5 text-left hover:bg-[var(--color-limestone)]/45 px-1.5 -mx-1.5 transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <SoulGlyph soulId={rel.from} size={12} withLetter />
                    <span className="text-[var(--color-ink-faint)]">&harr;</span>
                    <SoulGlyph soulId={rel.to} size={12} withLetter />
                    <span className="font-body font-medium text-[var(--color-ink)] ml-1">
                      {rel.label}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[var(--color-ink-muted)] leading-relaxed">
                    {rel.summary}
                  </p>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
