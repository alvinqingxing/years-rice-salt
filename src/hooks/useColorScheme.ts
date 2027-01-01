import { useCallback, useEffect, useState } from 'react';

type StoredScheme = 'light' | 'dark' | null;
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

function getSystemScheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredScheme(): StoredScheme {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaColorScheme(stored: StoredScheme) {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.appendChild(meta);
  }
  meta.content = stored ?? 'light dark';
}

/**
 * Two-state color-scheme toggle backed by <meta name="color-scheme"> and CSS light-dark().
 * Follows the system preference by default; toggling stores an override only when diverging
 * from the current system preference, and removes the override when toggling back.
 */
export function useColorScheme() {
  const [stored, setStored] = useState<StoredScheme>(() => readStoredScheme());
  const [system, setSystem] = useState<ResolvedTheme>(() => getSystemScheme());

  const resolved: ResolvedTheme = stored ?? system;

  useEffect(() => {
    applyMetaColorScheme(stored);
  }, [stored]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystem(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
      setStored(next);
      applyMetaColorScheme(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = useCallback(() => {
    const currentSystem = getSystemScheme();
    const currentRendered: ResolvedTheme = stored ?? currentSystem;
    const target: ResolvedTheme = currentRendered === 'dark' ? 'light' : 'dark';
    const nextStored: StoredScheme = target === currentSystem ? null : target;

    setStored(nextStored);
    applyMetaColorScheme(nextStored);
    try {
      if (nextStored === null) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      // Theme still applies to the page even if storage is unavailable
    }
  }, [stored]);

  return { resolved, isOverride: stored !== null, toggle };
}
