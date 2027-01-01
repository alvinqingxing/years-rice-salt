import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react';
import type { BookEra, Incarnation, SoulId } from '../data/types';
import {
  SOULS,
  getAdjacentIncarnation,
  getBookByNumber,
  getIncarnationsForBook,
} from '../data/atlasData';
import { SoulGlyph } from './SoulGlyph';
import { WorldviewSpectrum } from './WorldviewSpectrum';
import { RelationshipArcs } from './RelationshipArcs';

interface AtlasFolioPanelProps {
  currentBook: BookEra;
  selectedIncarnation: Incarnation | null;
  includeExtended?: boolean;
  onSelectIncarnation: (inc: Incarnation | null) => void;
  onJumpToIncarnation: (inc: Incarnation) => void;
  onSelectSoulView: (soulId: SoulId) => void;
  onOpenEraFolio: () => void;
}

export function AtlasFolioPanel({
  currentBook,
  selectedIncarnation,
  includeExtended = false,
  onSelectIncarnation,
  onJumpToIncarnation,
  onSelectSoulView,
  onOpenEraFolio,
}: AtlasFolioPanelProps) {
  const bookIncarnations = getIncarnationsForBook(currentBook.number, includeExtended);

  if (selectedIncarnation) {
    const soul = SOULS[selectedIncarnation.soulId];
    const prevInc = getAdjacentIncarnation(selectedIncarnation, 'prev');
    const nextInc = getAdjacentIncarnation(selectedIncarnation, 'next');
    const incBook = getBookByNumber(selectedIncarnation.bookNumber);
    const companionRels = incBook.relationships.filter(
      (r) =>
        (r.from === selectedIncarnation.soulId || r.to === selectedIncarnation.soulId) &&
        (includeExtended ||
          (SOULS[r.from].tier === 'core' && SOULS[r.to].tier === 'core'))
    );

    return (
      <aside className="bg-[var(--color-paper-soft)] folio-surface border border-[var(--color-hairline)] flex flex-col h-full">
        <div className="p-5 border-b border-[var(--color-hairline)] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)] font-mono">
              <SoulGlyph soulId={selectedIncarnation.soulId} size={14} withLetter />
              <span style={{ color: soul.color }} className="font-medium">
                {soul.archetype}
              </span>
              <span aria-hidden="true">·</span>
              <span>Book {incBook.roman}</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-ink)] leading-tight mt-2">
              {selectedIncarnation.name}
            </h2>
            {selectedIncarnation.secondaryName && (
              <p className="text-xs italic text-[var(--color-ink-muted)] mt-0.5">
                Also known as {selectedIncarnation.secondaryName}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelectIncarnation(null)}
            className="p-1.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer"
            aria-label="Close character detail"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto panel-scroll flex-1">
          {/* Clean accession-style metadata */}
          <dl className="grid grid-cols-1 gap-y-2.5 text-[13px] border-b border-[var(--color-hairline)] pb-4">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--color-ink-faint)]">Years</dt>
              <dd className="font-mono text-xs text-[var(--color-ink)] tabular-nums">
                {selectedIncarnation.yearsLabel}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--color-ink-faint)]">Location</dt>
              <dd className="text-right text-[var(--color-ink)]">
                {selectedIncarnation.placeName}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--color-ink-faint)]">Form</dt>
              <dd className="text-right text-[var(--color-ink)]">{selectedIncarnation.form}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--color-ink-faint)]">Station</dt>
              <dd className="text-right text-[var(--color-ink)]">{selectedIncarnation.station}</dd>
            </div>
          </dl>

          {/* Biography */}
          <div>
            <p className="text-[13.5px] leading-relaxed text-[var(--color-ink)]">
              {selectedIncarnation.bio}
            </p>
            <p className="text-[12.5px] leading-relaxed text-[var(--color-ink-muted)] mt-2.5 italic">
              Turning point: {selectedIncarnation.turningPoint}
            </p>
          </div>

          {/* Worldview evolution */}
          <div className="border-t border-[var(--color-hairline)] pt-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                Worldview: {selectedIncarnation.worldviewTitle}
              </h3>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[var(--color-ink-muted)] mt-1 mb-3.5">
              {selectedIncarnation.worldviewNote}
              {prevInc ? ` Open circle marks prior life as ${prevInc.name}.` : ''}
            </p>
            <WorldviewSpectrum
              axes={selectedIncarnation.axes}
              color={soul.color}
              compareAxes={prevInc?.axes}
              compareColor={soul.color}
              compact
            />
          </div>

          {/* Bonds in this life */}
          {companionRels.length > 0 && (
            <div className="border-t border-[var(--color-hairline)] pt-4 space-y-2.5">
              <h3 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                Relationships in this era
              </h3>
              {companionRels.map((rel) => {
                const otherId =
                  rel.from === selectedIncarnation.soulId ? rel.to : rel.from;
                const otherInc = bookIncarnations.find((i) => i.soulId === otherId);
                return (
                  <div
                    key={`${rel.from}-${rel.to}`}
                    className="pb-2.5 border-b border-[var(--color-hairline)]/70 last:border-b-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => otherInc && onSelectIncarnation(otherInc)}
                      className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-ink)] hover:underline cursor-pointer"
                    >
                      <SoulGlyph soulId={otherId} size={13} withLetter />
                      <span>{otherInc?.name ?? SOULS[otherId].archetype}</span>
                      <span className="text-xs font-normal text-[var(--color-ink-faint)]">
                        · {rel.label}
                      </span>
                    </button>
                    <p className="text-[12.5px] leading-relaxed text-[var(--color-ink-muted)] mt-1">
                      {rel.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Navigate along this soul's timeline */}
          <div className="border-t border-[var(--color-hairline)] pt-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!prevInc}
                onClick={() => prevInc && onJumpToIncarnation(prevInc)}
                className="flex items-center gap-1.5 px-3 py-2 border border-[var(--color-hairline)] text-xs text-[var(--color-ink)] hover:bg-[var(--color-limestone)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{prevInc ? prevInc.name : 'Origin'}</span>
              </button>
              <button
                type="button"
                disabled={!nextInc}
                onClick={() => nextInc && onJumpToIncarnation(nextInc)}
                className="flex items-center justify-end gap-1.5 px-3 py-2 border border-[var(--color-hairline)] text-xs text-[var(--color-ink)] hover:bg-[var(--color-limestone)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span className="truncate">{nextInc ? nextInc.name : 'Horizon'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onSelectSoulView(selectedIncarnation.soulId)}
              className="w-full py-2 text-xs font-medium text-[var(--color-soul-b)] border border-[var(--color-hairline)] hover:bg-[var(--color-limestone)]/60 transition-colors cursor-pointer"
            >
              Open full {soul.letter}-lineage dossier
            </button>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="bg-[var(--color-paper-soft)] folio-surface border border-[var(--color-hairline)] flex flex-col h-full">
      <div className="p-5 border-b border-[var(--color-hairline)]">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
          <span>Book {currentBook.roman} of X</span>
          <span aria-hidden="true">·</span>
          <span>{currentBook.dateRange}</span>
        </div>
        <h2 className="font-display text-3xl font-semibold text-[var(--color-ink)] leading-tight mt-1.5">
          {currentBook.title}
        </h2>
        <p className="text-xs text-[var(--color-ink-muted)] mt-1">{currentBook.primaryRegions}</p>
      </div>

      <div className="p-5 space-y-5 overflow-y-auto panel-scroll flex-1">
        {currentBook.plate && (
          <figure className="space-y-1.5">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-limestone)] border border-[var(--color-hairline)]">
              <img
                src={currentBook.plate.src}
                alt={currentBook.plate.alt}
                width={1200}
                height={896}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover archival-plate"
              />
            </div>
            <figcaption className="text-[11.5px] font-display italic text-[var(--color-ink-muted)]">
              {currentBook.plate.caption}
            </figcaption>
          </figure>
        )}

        <p className="text-[13.5px] leading-relaxed text-[var(--color-ink)]">
          {currentBook.summary}
        </p>

        {/* Active incarnations directory */}
        <div className="border-t border-[var(--color-hairline)] pt-4">
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-2.5">
            Souls in this era
          </h3>
          <div className="divide-y divide-[var(--color-hairline)]/80">
            {bookIncarnations.map((inc) => (
              <button
                key={inc.id}
                type="button"
                onClick={() => onSelectIncarnation(inc)}
                className="w-full py-2.5 flex items-start gap-3 text-left hover:bg-[var(--color-limestone)]/45 px-1.5 -mx-1.5 transition-colors cursor-pointer group"
              >
                <SoulGlyph soulId={inc.soulId} size={18} withLetter className="mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-lg font-semibold text-[var(--color-ink)] group-hover:underline truncate leading-tight">
                      {inc.name}
                      {inc.rebornFromId && (
                        <span className="ml-1.5 font-mono text-[10px] font-normal text-[var(--color-ink-faint)]">
                          (reborn mid-book)
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--color-ink-faint)] shrink-0">
                      {inc.placeName.split('·')[0].trim()}
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--color-ink-muted)] mt-0.5 truncate">
                    {inc.station} · {inc.worldviewTitle}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive relationship diagram */}
        <div className="border-t border-[var(--color-hairline)] pt-4">
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink)] mb-2.5">
            Relationship constellation
          </h3>
          <RelationshipArcs
            relationships={currentBook.relationships}
            incarnations={bookIncarnations}
            includeExtended={includeExtended}
            onSelectSoul={(id) => {
              const target = bookIncarnations.find((i) => i.soulId === id);
              if (target) onSelectIncarnation(target);
            }}
          />
        </div>

        <button
          type="button"
          onClick={onOpenEraFolio}
          className="w-full py-2.5 flex items-center justify-center gap-2 border border-[var(--color-ink)] text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-paper-soft)] transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Read full historical folio</span>
        </button>
      </div>
    </aside>
  );
}
