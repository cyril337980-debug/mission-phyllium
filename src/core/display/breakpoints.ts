/** Seuils d'affichage conformes au cahier des charges (`SPECIFICATIONS.md`). */
export const TABLET_MIN_WIDTH = 768;
export const DESKTOP_MIN_WIDTH = 1024;

export type LayoutKind = 'mobile' | 'tablet' | 'desktop';
export type OrientationKind = 'portrait' | 'landscape';

export function getLayoutKind(width: number): LayoutKind {
  if (width >= DESKTOP_MIN_WIDTH) return 'desktop';
  if (width >= TABLET_MIN_WIDTH) return 'tablet';
  return 'mobile';
}

export function getOrientationKind(width: number, height: number): OrientationKind {
  return width >= height ? 'landscape' : 'portrait';
}
