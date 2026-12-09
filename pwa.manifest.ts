import type { ManifestOptions } from 'vite-plugin-pwa';

/**
 * Manifeste d'installation (PC Windows via Edge/Chrome, Android, iOS).
 * Les couleurs reprennent la palette imposée : beige naturel et vert forêt.
 */
export const manifest: Partial<ManifestOptions> = {
  id: './',
  name: 'Mission Phyllium – Dans le secret des feuilles',
  short_name: 'Mission Phyllium',
  description:
    "Application éducative des P'tits Camoufleurs pour découvrir le phasme feuille, de 3 à 8 ans. Fonctionne sans Internet, sans compte et sans publicité.",
  lang: 'fr',
  dir: 'ltr',
  start_url: './',
  scope: './',
  display: 'standalone',
  display_override: ['standalone', 'minimal-ui'],
  orientation: 'any',
  background_color: '#F4EFE4',
  theme_color: '#304D3C',
  categories: ['education', 'kids'],
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
  ],
};
