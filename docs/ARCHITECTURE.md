# Architecture technique — Mission Phyllium

## 1. Séparation stricte Moteur / Contenus

L'application sépare nettement le code applicatif des données pédagogiques et scientifiques :

- `src/app/` : point d'entrée, routage *hash* (`HashRouter`), coques multi-écrans (`DesktopShell`, `TabletShell`, `MobileShell`, `ClassModeBar`).
- `src/core/` : services sans interface :
  - `content/` : contrat typé (`types.ts`, `define.ts`), adaptation par niveau (`level.ts`) et validation d'intégrité (`validate.ts`).
  - `storage/` : persistance `localStorage` versionnée (`versionedStorage.ts`) et store Zustand (`appStore.ts`).
  - `speech/` : synthèse vocale `fr-FR` (`speechService.ts`, `useSpeech.ts`) gérant `voiceschanged`, le déverrouillage au premier geste sur iOS et l'absence d'API.
  - `audio/` : ambiance sonore de feuillage et retours doux générés en Web Audio API (`ambientAudio.ts`), sans fichier audio externe.
  - `display/` : seuils d'affichage (`breakpoints.ts`), suivi viewport sans perte d'état (`useViewport.ts`), plein écran (`fullscreen.ts`) et réduction des animations (`useReducedMotion.ts`).
- `src/design-system/` : jetons de couleurs et typographies hors-ligne (`tokens.css`), feuille d'impression A4 (`print.css`) et composants accessibles (`Button`, `IconButton`, `ListenButton`, `Card`, `Dialog`, `LevelPicker`, `MediaFrame`, `PrintSheet`).
- `src/features/` : écrans et modules fonctionnels (actuellement `foundation/`, `settings/`, `pwa/` ; les moteurs d'activités, le terrarium, le carnet complet et l'espace adultes détaillé viendront dans les jalons 2 à 9).
- `src/content/` : contenus éditables uniquement (`config/`, `mediaRegistry.ts`, `registry.ts`, `modules/phyllium/`).

### Règles de dépendance appliquées par ESLint

Dans `eslint.config.js`, la règle `no-restricted-imports` interdit :
- à `src/content/**` d'importer `src/features/**` ou `src/app/**` ;
- à `src/core/**` d'importer `src/features/**` ou `src/app/**`.

## 2. Ajouter plus tard un nouveau module thématique

Pour ajouter une autre espèce (phasme bâton, papillon, abeille, fourmi…) sans reconstruire le moteur :
1. Créer un dossier `src/content/modules/<nouveau-module>/` avec `species.ts`, `references.ts`, `illustrations/` et `module.ts`.
2. Inscrire le nouveau module dans `src/content/registry.ts` et ajouter ses éventuelles photos dans `src/content/mediaRegistry.ts`.
3. Exécuter `npm test` (la suite `validate.test.ts` vérifie automatiquement toutes les références et médias) puis `npm run build`.

## 3. Compatibilité hors-ligne & Capacitor / Tauri

- Le build Vite utilise `base: './'` et le routage utilise `HashRouter` (`#/...`) afin de fonctionner sur tout hébergement statique, en sous-dossier ou encapsulé dans un conteneur natif Capacitor / Tauri.
- `vite-plugin-pwa` génère `manifest.webmanifest` et `sw.js` en pré-cachant l'ensemble des scripts, styles, polices locales (`Fraunces Variable`, `Andika`), icônes et photos de `public/media/photos/`.
