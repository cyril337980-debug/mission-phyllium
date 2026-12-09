import { useSyncExternalStore } from 'react';
import {
  getLayoutKind,
  getOrientationKind,
  type LayoutKind,
  type OrientationKind,
} from './breakpoints';

export interface ViewportSnapshot {
  width: number;
  height: number;
  layout: LayoutKind;
  orientation: OrientationKind;
}

function measureViewport(): ViewportSnapshot {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const height = typeof window !== 'undefined' ? window.innerHeight : 800;
  return {
    width,
    height,
    layout: getLayoutKind(width),
    orientation: getOrientationKind(width, height),
  };
}

let cachedSnapshot: ViewportSnapshot = measureViewport();

function getSnapshot(): ViewportSnapshot {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const height = typeof window !== 'undefined' ? window.innerHeight : 800;
  if (cachedSnapshot.width !== width || cachedSnapshot.height !== height) {
    cachedSnapshot = {
      width,
      height,
      layout: getLayoutKind(width),
      orientation: getOrientationKind(width, height),
    };
  }
  return cachedSnapshot;
}

function subscribe(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('resize', listener);
  window.addEventListener('orientationchange', listener);
  return () => {
    window.removeEventListener('resize', listener);
    window.removeEventListener('orientationchange', listener);
  };
}

export function useViewport(): ViewportSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
