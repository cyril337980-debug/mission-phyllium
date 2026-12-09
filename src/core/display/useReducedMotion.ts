import { useSyncExternalStore } from 'react';
import { useAppStore } from '../storage/appStore';

const QUERY = '(prefers-reduced-motion: reduce)';

function getSystemPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(QUERY).matches;
}

function subscribe(listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => undefined;
  }
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', listener);
  return () => mql.removeEventListener('change', listener);
}

/**
 * Vrai si l'utilisateur a activé « Animations réduites » dans l'application OU dans son système.
 */
export function useReducedMotion(): boolean {
  const userReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const systemReducedMotion = useSyncExternalStore(subscribe, getSystemPreference, () => false);
  return userReducedMotion || systemReducedMotion;
}
