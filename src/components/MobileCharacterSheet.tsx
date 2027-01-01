import { useEffect, useRef } from 'react';
import type { BookEra, Incarnation, SoulId } from '../data/types';
import { AtlasFolioPanel } from './AtlasFolioPanel';

interface MobileCharacterSheetProps {
  open: boolean;
  currentBook: BookEra;
  selectedIncarnation: Incarnation | null;
  includeExtended?: boolean;
  onClose: () => void;
  onSelectIncarnation: (inc: Incarnation | null) => void;
  onJumpToIncarnation: (inc: Incarnation) => void;
  onSelectSoulView: (soulId: SoulId) => void;
  onOpenEraFolio: () => void;
}

/**
 * Native top-layer bottom sheet for mobile/tablet (< lg) so tapping a map marker
 * immediately presents the character dossier without scrolling below the Era Scrubber.
 */
export function MobileCharacterSheet({
  open,
  currentBook,
  selectedIncarnation,
  includeExtended = false,
  onClose,
  onSelectIncarnation,
  onJumpToIncarnation,
  onSelectSoulView,
  onOpenEraFolio,
}: MobileCharacterSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && selectedIncarnation) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, selectedIncarnation]);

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

  if (!selectedIncarnation) return null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-label={`Character dossier for ${selectedIncarnation.name}`}
      onClose={onClose}
      className="lg:hidden fixed inset-x-0 bottom-0 top-auto m-0 p-0 w-full max-w-none max-h-[82dvh] bg-[var(--color-paper-soft)] text-[var(--color-ink)] border-t border-[var(--color-hairline)] shadow-2xl open:flex open:flex-col safe-bottom"
    >
      {/* Subtle drag-handle indicator */}
      <div className="pt-2 pb-1 flex justify-center bg-[var(--color-paper-soft)] shrink-0" aria-hidden="true">
        <span className="w-10 h-1 rounded-full bg-[var(--color-hairline)]" />
      </div>
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <AtlasFolioPanel
          currentBook={currentBook}
          selectedIncarnation={selectedIncarnation}
          includeExtended={includeExtended}
          onSelectIncarnation={(inc) => {
            if (!inc) {
              onClose();
            } else {
              onSelectIncarnation(inc);
            }
          }}
          onJumpToIncarnation={(inc) => {
            onJumpToIncarnation(inc);
          }}
          onSelectSoulView={(id) => {
            onClose();
            onSelectSoulView(id);
          }}
          onOpenEraFolio={() => {
            onClose();
            onOpenEraFolio();
          }}
        />
      </div>
    </dialog>
  );
}
