import { useState } from 'react';
import { Lock, Shield } from 'lucide-react';
import { BARDO_INTERLUDES, BOOKS, HISTORICAL_DIVERGENCES, PLATES, SOULS } from '../data/atlasData';
import { SoulGlyph } from './SoulGlyph';

interface BardoViewProps {
  onOpenBook: (bookNumber: number) => void;
  spoilerMaxBook?: number;
  onUnlockSpoilers?: () => void;
}

export function BardoView({
  onOpenBook,
  spoilerMaxBook = 10,
  onUnlockSpoilers,
}: BardoViewProps) {
  const [eraGroup, setEraGroup] = useState<'all' | 'early' | 'modern'>('all');
  const visibleInterludes = BARDO_INTERLUDES.filter((item) => item.afterBook <= spoilerMaxBook);
  const hiddenCount = BARDO_INTERLUDES.length - visibleInterludes.length;

  const filteredInterludes = BARDO_INTERLUDES.filter((item) => {
    if (eraGroup === 'early') return item.afterBook <= 5;
    if (eraGroup === 'modern') return item.afterBook >= 6;
    return true;
  });

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 md:py-12 space-y-14">
      {/* Exhibition Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[var(--color-hairline)] pb-10">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
          <p className="text-xs font-mono text-[var(--color-ink-muted)]">
            Between Lives · Tibetan Cosmology &amp; Karma
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-semibold text-[var(--color-ink)] leading-[1.04] text-balance">
            The Bardo Interludes
          </h1>
          <p className="drop-cap text-[15.5px] leading-[1.8] text-[var(--color-ink)] max-w-xl">
            Between each earthly century, the recurring jati gathers outside language, empire, and
            gender. Stripped of the names they carried in Samarqand, Hangzhou, Travancore, or
            Nsara, they argue over whether history is an endless wheel of suffering or a garden
            still waiting to be tended.
          </p>
          <p className="font-display italic text-xl text-[var(--color-ink-muted)] pt-2">
            “History feels like a bardo when we stop believing we can wake up inside it.”
          </p>
        </div>

        <figure className="lg:col-span-6 space-y-2 flex flex-col">
          <div className="flex-1 min-h-[280px] overflow-hidden border border-[var(--color-hairline)] bg-[var(--color-limestone)]">
            <img
              src={PLATES.bardo}
              alt="Archival ink wash etching of a lantern-lit Himalayan threshold opening onto swirling clouds representing the bardo realm."
              width={1200}
              height={896}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover archival-plate"
            />
          </div>
          <figcaption className="text-xs font-display italic text-[var(--color-ink-muted)]">
            Plate VIII — The intermediate chamber between earthly incarnations, after Tibetan
            mandala cosmology.
          </figcaption>
        </figure>
      </section>

      {/* Chronological Interludes */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-hairline)] pb-3">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
              Threshold Debates Across Every Era
            </h2>
            <span className="text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
              Prologue – 2088 · {visibleInterludes.length} of {BARDO_INTERLUDES.length} thresholds
            </span>
          </div>

          <div
            className="inline-flex bg-[var(--color-limestone)] p-1 border border-[var(--color-hairline)] text-xs"
            role="group"
            aria-label="Filter bardo thresholds by century"
          >
            {(
              [
                { id: 'all', label: 'All (0–X)' },
                { id: 'early', label: 'Early (0–V)' },
                { id: 'modern', label: 'Modern (VI–X)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEraGroup(tab.id)}
                className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 cursor-pointer transition-colors ${
                  eraGroup === tab.id
                    ? 'bg-[var(--color-paper-soft)] text-[var(--color-ink)] font-medium shadow-xs'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {hiddenCount > 0 && (
          <div className="p-4 bg-[var(--color-limestone)]/70 border border-[var(--color-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--color-soul-b)] shrink-0" aria-hidden="true" />
              <span>
                Spoiler Shield active up to Book{' '}
                <strong>{BOOKS[spoilerMaxBook - 1]?.roman}</strong> — {hiddenCount} later bardo
                threshold{hiddenCount === 1 ? '' : 's'} masked.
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {filteredInterludes.map((item) => {
            const index = BARDO_INTERLUDES.indexOf(item);
            const locked = item.afterBook > spoilerMaxBook;
            if (locked) {
              return (
                <article
                  key={item.id}
                  className="pb-6 border-b border-[var(--color-hairline)]/70 space-y-2 opacity-60"
                >
                  <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-ink-faint)]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {String(index).padStart(2, '0')}. {item.settingLabel}
                    </span>
                  </div>
                  <p className="text-xs italic text-[var(--color-ink-muted)]">
                    Masked by Spoiler Shield (beyond Book {BOOKS[spoilerMaxBook - 1]?.roman}).
                  </p>
                </article>
              );
            }

            return (
              <article
                key={item.id}
                className="pb-6 border-b border-[var(--color-hairline)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--color-ink-muted)] tabular-nums">
                  <span>
                    {String(index).padStart(2, '0')}. {item.settingLabel}
                  </span>
                  {item.afterBook >= 1 && (
                    <button
                      type="button"
                      onClick={() => onOpenBook(item.afterBook)}
                      className="min-h-[40px] sm:min-h-0 px-3 sm:px-0 border sm:border-0 border-[var(--color-hairline)] text-[var(--color-ink)] sm:underline underline-offset-4 hover:opacity-75 cursor-pointer"
                    >
                      Open Book {BOOKS[item.afterBook - 1]?.roman}
                    </button>
                  )}
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)] leading-snug">
                  {item.title}
                </h3>
                <div className="text-xs text-[var(--color-ink-muted)]">
                  Central tension: <span className="text-[var(--color-ink)]">{item.coreDebate}</span>
                </div>
                <p className="text-[14px] leading-relaxed text-[var(--color-ink)]">{item.summary}</p>
                <p className="font-display italic text-[17px] text-[var(--color-ink-muted)]">
                  “{item.keyInsight}”
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {item.participants.map((p) => (
                    <span
                      key={p}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--color-ink-muted)]"
                    >
                      <SoulGlyph soulId={p} size={12} withLetter />
                      <span>{SOULS[p].archetype.replace('The ', '')}</span>
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Alternate-History Divergence Index */}
      <section className="space-y-6 pt-2">
        <div className="border-b border-[var(--color-hairline)] pb-3">
          <h2 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
            A Different World History
          </h2>
          <p className="text-[14px] text-[var(--color-ink-muted)] mt-1">
            Six structural turning points that distinguish the world of The Years of Rice and Salt
            from our own timeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
          {HISTORICAL_DIVERGENCES.map((div) => {
            const locked = div.minBook > spoilerMaxBook;
            return (
              <div key={div.title} className={`space-y-1.5 ${locked ? 'opacity-55' : ''}`}>
                <div className="font-mono text-xs text-[var(--color-ink-faint)] tabular-nums inline-flex items-center gap-1.5">
                  {locked && <Lock className="w-3 h-3" aria-hidden="true" />}
                  <span>{locked ? `Book ${BOOKS[div.minBook - 1]?.roman}+` : div.era}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                  {locked ? 'Masked by Spoiler Shield' : div.title}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[var(--color-ink-muted)]">
                  {locked
                    ? `Revealed once reading progress reaches Book ${BOOKS[div.minBook - 1]?.roman}.`
                    : div.summary}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
