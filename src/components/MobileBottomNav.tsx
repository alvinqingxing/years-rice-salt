import { Globe, Network, Sparkles, Table2, Users } from 'lucide-react';
import type { ViewMode } from '../data/types';

interface MobileBottomNavProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
}

const TAB_ITEMS: { id: ViewMode; label: string; icon: typeof Globe }[] = [
  { id: 'atlas', label: 'Atlas', icon: Globe },
  { id: 'graph', label: 'Graph', icon: Network },
  { id: 'timeline', label: 'Timeline', icon: Table2 },
  { id: 'souls', label: 'Souls', icon: Users },
  { id: 'bardo', label: 'Bardo', icon: Sparkles },
];

export function MobileBottomNav({ activeView, onChangeView }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Primary mobile navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-[var(--color-paper)]/96 backdrop-blur-sm border-t border-[var(--color-hairline)] safe-bottom"
    >
      <div className="grid grid-cols-5 max-w-xl mx-auto px-1">
        {TAB_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChangeView(id)}
              className={`relative min-h-[54px] pt-1.5 pb-1 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[var(--color-ink)] font-medium'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-[2px] bg-[var(--color-ink)]"
                />
              )}
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.1 : 1.7} aria-hidden="true" />
              <span className="text-[11px] leading-tight tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
