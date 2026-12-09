/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { manifest } from './pwa.manifest.ts';

const src = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig(({ mode }) => ({
  // Chemins relatifs : l'application fonctionne sur n'importe quel hébergement statique,
  // dans un sous-dossier, et reste compatible avec un empaquetage Capacitor / Tauri.
  base: './',
  resolve: {
    alias: {
      '@': src,
      ...(mode === 'test'
        ? { 'virtual:pwa-register/react': `${src}/test/mocks/pwaRegister.ts` }
        : {}),
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest,
      workbox: {
        // Tout est pré-chargé : l'application doit fonctionner intégralement hors-ligne,
        // y compris les photos, modèles 3D (.glb) et enregistrements vocaux déposés dans public/media/.
        globPatterns: [
          '**/*.{js,css,html,svg,png,jpg,jpeg,webp,avif,woff2,ico,txt,webmanifest,mp3,ogg,m4a,glb}',
        ],
        globIgnores: ['media/audio/clip-*.mp3'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: false,
        skipWaiting: false,
        runtimeCaching: [
          {
            urlPattern: /media\/audio\/clip-[0-9a-f]+\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mission-phyllium-audio-clips-v1',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 2500,
                maxAgeSeconds: 365 * 24 * 60 * 60,
              },
            },
          },
          {
            urlPattern: /media\/models\/.*\.glb$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mission-phyllium-models-3d-v1',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 32,
                maxAgeSeconds: 365 * 24 * 60 * 60,
              },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler|zustand)[\\/]/,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
  },
}));
