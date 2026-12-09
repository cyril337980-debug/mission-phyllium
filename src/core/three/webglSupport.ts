/**
 * Détecte de façon sûre la disponibilité de WebGL2/WebGL sans importer Three.js,
 * afin de préserver le lazy-loading strict du moteur 3D.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext('experimental-webgl');

    if (!gl) {
      return false;
    }

    const loseExt = (
      gl as WebGLRenderingContext & {
        getExtension?: (name: string) => { loseContext?: () => void } | null;
      }
    ).getExtension?.('WEBGL_lose_context');
    loseExt?.loseContext?.();

    return true;
  } catch {
    return false;
  }
}
