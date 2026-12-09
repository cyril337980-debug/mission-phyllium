import { useCallback, useSyncExternalStore } from 'react';
import {
  isFullscreenActive,
  isFullscreenSupported,
  toggleFullscreen,
} from './fullscreen';

function subscribe(listener: () => void): () => void {
  if (typeof document === 'undefined') return () => undefined;
  document.addEventListener('fullscreenchange', listener);
  document.addEventListener('webkitfullscreenchange', listener);
  return () => {
    document.removeEventListener('fullscreenchange', listener);
    document.removeEventListener('webkitfullscreenchange', listener);
  };
}

export function useFullscreen() {
  const active = useSyncExternalStore(subscribe, isFullscreenActive, () => false);
  const supported = isFullscreenSupported();

  const toggle = useCallback(() => {
    return toggleFullscreen();
  }, []);

  return {
    supported,
    active,
    toggle,
  };
}
