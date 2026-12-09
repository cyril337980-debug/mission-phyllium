# Journal de recette — Mission Phyllium

## Jalon 8 & Correctifs Terrarium 3D — Carnet de naturaliste, 5 Badges, Diplôme A4 & Finalisation

- **Date de vérification :** 9 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Three.js 0.187.0, Vitest 5.1.2, Google Chrome (SwiftShader WebGL via Playwright).
- **1. Correctifs visuels du Terrarium 3D ([`terrariumEngine.ts`](src/core/three/terrariumEngine.ts)) :**
  - **Positionnement anatomique sans intersection :** femelle, mâle et nymphe sont chacun ancrés sur un perchoir foliaire dédié (pétiole latéral + large feuille de ronce), pattes posées sur le limbe (`restOnY0 = true`) et balancement mimétique sur place sans jamais traverser les cylindres des tiges principales.
  - **Buisson de ronce densifié :** ajout de 2 rameaux latéraux (6 tiges au total) et multiplication des feuilles dentées orientées naturellement pour offrir un véritable buisson de camouflage.
  - **Mousse organique naturelle :** remplacement des disques plats par des coussins de mousse irréguliers, bosselés, texturés (`createMossTextures`, `normalMap`, `roughnessMap`) avec lobes satellites fondus dans le substrat et les écorces ; les œufs reposent directement sur le coussin de mousse du sol (`eggMossSurfaceY`).
- **2. Carnet de naturaliste (`/carnet`), Badges & Diplôme A4 (`/carnet/diplome`) :**
  - **Carnet centralisé ([`NotebookFoundationPage.tsx`](src/features/foundation/NotebookFoundationPage.tsx)) :** tableau de bord persistant (`localStorage` via [`appStore.ts`](src/core/storage/appStore.ts)) réunissant missions guidées (`0–8`), observations validées dans le Laboratoire 3D (`recordLabObservation`), défis réussis dans le Terrarium 3D, mini-jeux et quiz, fiches découvertes et saisie du prénom de l’élève.
  - **5 badges pédagogiques ([`badges.ts`](src/core/progress/badges.ts), [`BadgeEmblem.tsx`](src/features/foundation/BadgeEmblem.tsx)) :** *Observateur de phyllies*, *Soigneur du vivarium*, *Expert du camouflage*, *Maître du cycle de vie* et *Naturaliste accompli*, avec critères explicites, emblèmes SVG et clips audio MP3 (`fr-FR-VivienneMultilingualNeural`).
  - **Diplôme imprimable A4 ([`DiplomaPage.tsx`](src/features/foundation/DiplomaPage.tsx), [`print.css`](src/design-system/print.css)) :** vue dédiée affichant le prénom de l’élève, la date, la synthèse des acquis, les badges obtenus, le cachet « Mission Phyllium — Apprenti Naturaliste », le bouton « Imprimer / Enregistrer en PDF » et le masquage complet de la navigation et des boutons sous `@media print`.
- **3. Vérifications finales :**
  - `npm run generate:audio` : 100 % des clips MP3 générés et couverts (`fr-FR-VivienneMultilingualNeural`).
  - `npm run lint && npm run typecheck && npm test && npm run build` : validés en une passe finale.
  - `npm run screenshots` (`docs/screenshots/jalon-8/`) : 4 captures ciblées (Terrarium 3D corrigé, Carnet PC, Badges mobile `360×800`, Diplôme A4).

## Jalon 7B — Refonte photoréaliste PBR du Terrarium 3D & corrections UX/responsive

- **Date de vérification :** 9 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Three.js 0.187.0 (`RoomEnvironment`), Vitest 5.1.2, Google Chrome (SwiftShader WebGL via Playwright).
- **1. Corrections UX & camouflage :**
  - Mode Révélation strictement désactivé par défaut (`revealMode = false`) à l’ouverture et en mode Défi pour préserver la recherche des 4 stades camouflés.
  - En Mode Révélation ([`Terrarium3DCanvas.tsx`](src/features/terrarium/Terrarium3DCanvas.tsx)) : micro-point lumineux (`8 px`) centré sur l’insecte, relié par un fin filet (`12 px`) à une étiquette compacte déportée latéralement (à gauche si `screenX > 55 %`, à droite sinon), laissant chaque spécimen 100 % visible sans chevauchement.
  - Suppression de l’ancien cylindre flottant : buse de brumisation métallique fixée directement sur le montant d’angle supérieur du cadre avec collier noir, 2 colliers passe-câble et fin tuyau d’alimentation longeant le montant jusqu’au socle.
- **2. Rendu photoréaliste PBR temps réel ([`terrariumEngine.ts`](src/core/three/terrariumEngine.ts)) :**
  - Éclairage IBL local via `RoomEnvironment` + `PMREMGenerator` (zéro requête externe) couplé à une lumière directionnelle chaude type fenêtre (`PCFSoftShadowMap`).
  - Cage en verre réaliste : parois vitrées `MeshPhysicalMaterial` à reflets spéculaires naturels (`ior: 1.5`, `clearcoat: 1`), montants chanfreinés en aluminium anodisé noir + joints silicone noir, grille d’aération fine en maille métallique sur le dessus et socle posé sur un plateau en bois naturel.
  - Substrat et végétation organiques : lit de mousse forestière et terreau avec `normalMap` et `roughnessMap` procédurales `512×512`, `68` éclats d’écorce en `InstancedMesh`, pot en terre cuite poreuse tourné (`LatheGeometry`) et bouquet de ronces nervurées (`512×512` albedo/normale/rugosité) à légère translucidité foliaire.
  - Spécimens HD (`.glb` du Laboratoire) avec animation subtile de respiration, balancement mimétique, déplacement sur tiges et ponte ; brumisation avec micro-brume et `160` fines gouttelettes perlantes (`InstancedMesh`) sur les parois vitrées s’estompant progressivement.
- **3. Optimisation responsive (Mobile / Tablette / PC) & contrôles qualité :**
  - Plafonnement adaptatif : `devicePixelRatio ≤ 1.5` et `shadowMap 1024×1024` sur mobile (`< 768 px`), `DPR ≤ 2` et `shadowMap 2048×2048` sur tablette/PC ; contrôles tactiles 1 doigt / pincement avec inertie douce (`dampingFactor: 0.075`).
  - `npm run lint && npm run typecheck` : **OK** (`0` erreur, `0` avertissement).
  - `npm test` : **OK** — **13 fichiers / 56 tests réussis** (dont `audioCoverage.test.ts` à 100 % et `Terrarium.test.tsx` à `0` violation `axe-core`).
  - `npm run build` : **OK** (`1,69 s`, zéro avertissement) — chunk lazy Three.js `GLTFLoader-i6S4x9lb.js` (`682.60 kB`), `Terrarium3DCanvas` (`39.96 kB`), PWA Workbox `precache 513 entries (19548.64 KiB)`.
  - `npm run screenshots` (`docs/screenshots/jalon-7b/`) : **8/8 captures** (`overflow=false`, `errors=0`, `external=0`), inspectées visuellement (séparation nette des 4 étiquettes déportées, buse ancrée au montant, gouttelettes perlantes sur vitres, rendu mobile `360×800` et Mode Classe TNI).

## Jalon 7 — Terrarium 3D vivant (écosystème interactif complet)

- **Date de vérification :** 9 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Three.js 0.187.0, Vitest 5.1.2, Google Chrome (SwiftShader WebGL via Playwright).
- **1. Scène 3D écosystème (`TerrariumEngine` + `Terrarium3DCanvas` en *lazy-loading*) :**
  - Vivarium vitré réaliste en bois naturel et verre (`ACESFilmicToneMapping`, éclairage local `PMREMGenerator` sans requête réseau externe, `PCFSoftShadowMap`, brume légère `FogExp2` réactive à l’hygrométrie, 4 parois vitrées `MeshPhysicalMaterial` à reflets subtils avec accès libre 360° + vue de dessus).
  - Substrat organique fibre de coco & coussins de mousse 3D, pot d’hydratation en terre cuite, 4 rameaux arqués de ronce (*Rubus*) feuillus en 3D (folioles dentelées courbées à nervures procédurales et épines), buse de pulvérisation avec 120 gouttelettes d’eau 3D animées et rosée sur les feuilles.
  - Intégration des **4 modèles `.glb` existants** (`phyllium-femelle.glb`, `phyllium-male.glb`, `phyllium-jeune.glb`, `phyllium-oeuf.glb`) avec comportements organiques (balancement mimétique de feuille dans le vent, grignotage périodique, déplacement lent du mâle et du jeune sur les tiges courbes, ponte d’œuf animée vers le substrat en phase `ponte`).
  - **Bouton « Mode Camouflage / Révélation »** : camouflage naturel intact par défaut ; surbrillance douce dorée (`emissive` pulsant + anneau auréolé + pastilles projetées) activable à la demande pour aider les enfants à repérer les 4 stades cachés.
- **2. Simulation écologique, soins & modes pédagogiques (`TerrariumPage` + `terrarium.ts` + `TerrariumFallback2D`) :**
  - Paramètres vivants bienveillants (zéro mort, zéro punition, zéro chronomètre) : **hygrométrie** (pulvérisation de gouttelettes 3D), **feuillage frais de ronce** (renouvellement visuel des rameaux grignotés), **température** (plage douce 22–26 °C) et **cycle du vivant** en 4 étapes (`1. Ponte`, `2. Éclosion`, `3. Mues`, `4. Adultes`).
  - **Mode Observation libre** (caméra orbitale 360°, 4 angles rapides, zoom macro, clic direct 3D ou puces d’accès rapide ouvrant la fiche naturaliste et la narration Vivienne) et **Mode Défi camouflage & Soigneur** (repérage des stades cachés + équilibre du terrarium avec feedback immédiat et indices doux).
  - **Repli 2D photographique interactif** automatique (`TerrariumFallback2D.tsx`, zéro dessin SVG d’animal/plante) si WebGL est indisponible, et intégration dans [`App.tsx`](src/app/App.tsx) (`/terrarium`) et [`GamesHubPage.tsx`](src/features/games/GamesHubPage.tsx).
- **3. Continuité audio 100 % MP3, PWA & captures multi-angles :**
  - `npm run generate:audio` : **OK** — **`1 976` fichiers `.mp3`** (`136` générés pour le Terrarium 3D, `1 840` déjà à jour, total `42 597,5 Ko`, voix unique `fr-FR-VivienneMultilingualNeural` `mono-24khz-32k`).
  - `npm run lint && npm run typecheck` : **OK** (`0` erreur, `0` avertissement).
  - `npm test` : **OK** — **13 fichiers / 56 tests réussis** (incluant `audioCoverage.test.ts` à 100 % sur le Terrarium aux 4 niveaux, `Terrarium.test.tsx` couvrant le repli 2D, Camouflage/Révélation, soins, cycle, défi soigneur et `0` violation `axe-core`).
  - `npm run build` : **OK** (`1,66 s`, zéro avertissement) — chunk Three.js lazy partagé `dist/assets/GLTFLoader-Bj5mC_8c.js` (`672.93 kB`, gzip `168.72 kB`), `Terrarium3DCanvas-PPD5CR11.js` (`30.76 kB`, gzip `10.82 kB`), `AnatomyViewer3DCanvas-BDtZMekQ.js` (`15.04 kB`), PWA Workbox `precache 513 entries (19528.94 KiB)` incluant les 4 `.glb` et `terrarium-intro-1..4.mp3`.
  - `npm run screenshots` (`docs/screenshots/jalon-7/`) : **8/8 captures** sous WebGL SwiftShader (`01` vue d’ensemble PC, `02` gros plan branche & camouflage, `03` mode révélation + brumisation, `04` mode Défi soigneur tablette paysage, `05` ponte / substrat & œufs tablette portrait, `06` smartphone `360×800`, `07` Mode Classe TNI, `08` hub `/jeux`), **`overflow=false`, `errors=0`, `external=0`**, toutes inspectées visuellement.

## Jalon 6B — Pipeline 3D PBR & Visionneuse anatomique 3D (Laboratoire d'observation)

- **Date de vérification :** 9 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Three.js 0.187.0, Vitest 5.1.2, Google Chrome (SwiftShader WebGL via Playwright).
- **1. Pipeline 3D photoréaliste (`npm run generate:models` + `src/content/modelRegistry.ts`) :**
  - Génération locale depuis les photographies détourées de `public/media/photos/` (`scripts/generate-models.py`) avec fermeture étanche des bords foliaires, couture latérale soudée de l'œuf, cartes `normalMap`, hauteur/displacement et `ORM` (occlusion + rugosité non plastique) et planches QA dans `docs/models-qa/` :
    - `phyllium-femelle.glb` : **332,1 Ko** (`9 366` sommets, `17 228` triangles, textures `485×660`, épaisseur/longueur `0,058`).
    - `phyllium-male.glb` : **230,2 Ko** (`7 122` sommets, `12 684` triangles, textures `274×656`, épaisseur/longueur `0,036`).
    - `phyllium-jeune.glb` : **322,1 Ko** (`9 000` sommets, `16 924` triangles, textures `412×580`, épaisseur/longueur `0,073`).
    - `phyllium-oeuf.glb` : **230,8 Ko** (`5 016` sommets, `9 600` triangles, textures `512×448`, épaisseur/longueur `0,435`).
    - **Total : 4 fichiers `.glb` (`1 115,2 Ko`)**, convention normalisée (`+Y` dorsal, `-Z` tête/opercule) permettant le remplacement transparent par tout `.glb` externe déposé dans `public/media/models/`.
  - Crédits et métadonnées de provenance complets dans [`modelRegistry.ts`](src/content/modelRegistry.ts) et section **« Modèles 3D PBR et provenance »** dans [`EducatorsFoundationPage.tsx`](src/features/educators/EducatorsFoundationPage.tsx).
- **2. Visionneuse anatomique 3D PBR (`Lazy-loading` + repli 2D + audio 100 % MP3) :**
  - Moteur [`phylliumViewerEngine.ts`](src/core/three/phylliumViewerEngine.ts) isolé en import dynamique via [`AnatomyViewer3DCanvas.tsx`](src/features/activities/AnatomyViewer3DCanvas.tsx) et [`AnatomyViewer3D.tsx`](src/features/activities/AnatomyViewer3D.tsx), détecteur sans dépendance Three.js ([`webglSupport.ts`](src/core/three/webglSupport.ts)).
  - Rendu muséum : `ACESFilmicToneMapping`, éclairage local `PMREMGenerator` sans requête réseau, ombres douces `PCFSoftShadowMap`, matériaux `MeshPhysicalMaterial` (légère translucidité et brillance foliaire mate sans effet plastique).
  - Caméra orbitale 360° (`OrbitControls` souris/molette + 1 doigt/pincement + clavier), 4 vues rapides (`Dessus`, `Trois-quarts`, `Profil`, `Dessous`), sélection des 4 stades/sexes et 15 repères anatomiques cliquables reliés aux voix MP3 dans [`g12-laboratoire.ts`](src/content/modules/phyllium/games/g12-laboratoire.ts) (couvrant les 4 niveaux).
  - Repli photo 2D automatique si WebGL est indisponible, intégration dans [`MagnifierLabActivity.tsx`](src/features/activities/MagnifierLabActivity.tsx) (modes `Visionneuse 3D (360°)` et `Loupe photo 2D (macro)`) et mise en avant sur [`GamesHubPage.tsx`](src/features/games/GamesHubPage.tsx).
- **3. Contrôles qualité, poids PWA & captures multi-angles :**
  - `npm run generate:models` : **OK** (`4` `.glb`, `1 115,2 Ko`).
  - `npm run generate:audio` : **OK** — **`1 840` fichiers `.mp3`** (`39 405,5 Ko`, voix unique `fr-FR-VivienneMultilingualNeural`, `0 générés` / `1 840 déjà à jour` à la passe idempotente).
  - `npm run lint && npm run typecheck` : **OK** (`0` erreur, `0` avertissement).
  - `npm test` : **OK** — **12 fichiers / 53 tests réussis** (dont `audioCoverage.test.ts` à 100 %, `validate.test.ts` validant les 4 `.glb`, `Games.test.tsx` couvrant le mode 3D, repli 2D et loupe 2D, et `0` violation `axe-core`).
  - `npm run build` : **OK** (`1,55 s`, zéro avertissement) — chunk lazy Three.js séparé `dist/assets/AnatomyViewer3DCanvas-LB25VK2w.js` (`654.62 kB`, gzip `164.18 kB`), `react-vendor-GbpU27Fv.js` (`258.60 kB`), bundle initial `index-BZeX62Yu.js` (`560.86 kB`, gzip `142.74 kB`), PWA Workbox `precache 507 entries (19284.18 KiB)` incluant les 4 `.glb` et règle `CacheFirst` `mission-phyllium-models-3d-v1`.
  - `npm run screenshots` (`docs/screenshots/jalon-6b/`) : **10/10 captures** sous WebGL SwiftShader (`01` dorsal, `02` trois-quarts, `03` profil, `04` mâle, `05` jeune, `06` œuf, `07` smartphone `360×800`, `08` Mode Classe TNI, `09` loupe photo 2D, `10` hub `/jeux`), **`overflow=false`, `errors=0`, `external=0`**, toutes inspectées visuellement.
  - Déploiement public Vercel : `https://mission-phyllium.vercel.app` (`GET /`, `/manifest.webmanifest`, `/sw.js`, `/media/models/phyllium-femelle.glb` → `200`).

## Passe corrective audio 100 % MP3 (voix unique Vivienne, avant Jalon 6B)

- **Date de vérification :** 9 décembre 2026
- **Périmètre :** Audit exhaustif et couverture MP3 à 100 % avec voix neurale française unique (`fr-FR-VivienneMultilingualNeural`, rythme `-4%`, compression mono 24 kHz 32 kbps via `lame`) pour l'accueil, Mimo, les hubs, les 8 missions, les 12 mini-jeux, les moteurs d'activités et le Carnet sur les 4 niveaux d'âge (Jalon 6B / 3D non commencé).
- **Architecture & lecture séquentielle :**
  - Catalogue central dédupliqué (`src/content/speechCatalog.ts`, `src/core/speech/normalizeSpeechText.ts`, `src/content/config/engine-speech.ts`) : **1 747 fichiers MP3** uniques (427 fichiers nommés dans `audioRegistry.ts` + clips dédupliqués `clip-*.mp3`, total **37 533,6 Ko**).
  - File de lecture séquentielle (`playAudioQueue` / `segments`) dans `src/core/speech/speechService.ts`, `src/core/speech/useSpeech.ts` et `src/design-system/components/ListenButton.tsx`, avec migration de 19 pages et moteurs d'activités vers `segments` (suppression de la concaténation dynamique et désactivation de la bascule silencieuse vers la synthèse navigateur sur les contenus).
- **PWA & mode hors-ligne :**
  - Précache Workbox optimisé à **496 entrées (`17380.15 KiB`)** incluant les 427 fichiers audio nommés (zéro doublon), cache `CacheFirst` (`mission-phyllium-audio-clips-v1`) pour `clip-*.mp3` dans `vite.config.ts` et bouton optionnel de préchargement hors-ligne dans `SettingsDialog.tsx` (`src/core/speech/offlineAudioCache.ts`).
- **Garde-fou & vérifications :**
  - `npm run generate:audio` (idempotent : `1747` fichiers, `0 générés`, `1747 déjà à jour`)
  - `npm run lint` et `npx tsc -b` : 0 erreur
  - `npm test` : **12 fichiers / 53 tests réussis** (incluant `src/core/speech/audioCoverage.test.ts` et `src/core/speech/speechService.test.ts`)
  - `npm run build` : bundle `dist/assets/index-Bkmbk2MA.js` (`793.04 kB`) et `dist/assets/index-DboCtvDY.css` (`53.31 kB`)

## Jalon 6A — Mini-jeux 7 à 12 (bibliothèque complète 12/12)

- **Date de vérification :** 9 décembre 2026
- **Périmètre :** Mini-jeux 7 à 12 uniquement (`g7` à `g12`), 100 % photographies `.webp` locales (zéro dessin SVG d’animal ou de plante) et zéro implémentation 3D (réservée au Jalon 6B).
- **Contenus & moteurs livrés (`/jeux` & `/jeux/:gameId`) :**
  - `7. Qui suis-je ?` (`g7-qui-suis-je.ts`, nouveau moteur [`RiddleActivity`](src/features/activities/RiddleActivity.tsx)) : 10 animaux documentés par vraies photographies, 3 indices progressifs adaptés par niveau, zéro pénalité.
  - `8. Le bon repas` (`g8-bon-repas.ts`, [`ChoiceActivity`](src/features/activities/ChoiceActivity.tsx) enrichi avec `shuffleRounds` / `sampleRoundCount?.[level]`) : végétaux comestibles vs pièges non comestibles sur photographies réelles.
  - `9. Les différences` (`g9-differences.ts`, [`CompareActivity`](src/features/activities/CompareActivity.tsx) enrichi avec `seed` / `shuffleChallenges`) : comparaison photographique mâle vs femelle (*Phyllium philippinicum*) tirée aléatoirement.
  - `10. Vrai ou faux` (`g10-vrai-faux.ts`, nouveau moteur [`TrueFalseActivity`](src/features/activities/TrueFalseActivity.tsx)) : 14 affirmations scientifiques équilibrées Vrai/Faux, flèches clavier `←`/`→`, explications détaillées par niveau.
  - `11. L’intrus` (`g11-intrus.ts`, nouveau moteur [`OddOneOutActivity`](src/features/activities/OddOneOutActivity.tsx)) : 8 séries photographiques comparatives (insectes, régimes, camouflages, familles), indice doux au 2e essai.
  - `12. Laboratoire d’observation` (`g12-laboratoire.ts`, nouveau moteur [`MagnifierLabActivity`](src/features/activities/MagnifierLabActivity.tsx)) : loupe optique circulaire proportionnelle + vue agrandie en direct (`2×`, `3×`, `4×`) souris/tactile/clavier sur 4 planches HD (femelle dorsale, portrait macro, mâle ailé, œufs) et 13 points cliquables sonorisés.
  - Mise à jour du hub [`GamesHubPage.tsx`](src/features/games/GamesHubPage.tsx) (`12/12 jeux ouverts`, cartes `UPCOMING_3D_ROADMAP` pour le Jalon 6B et le Jalon 7) et des textes [`ui-texts.ts`](src/content/config/ui-texts.ts).
- **Audio & médias hors-ligne :**
  - `npm run generate:audio` : **427 fichiers `.mp3`** (`132` générés pour `games-intro` et `g7..g12`, `295` déjà à jour ; `0` généré à la 2e passe idempotente), total **`15612.9 Ko`**.
  - **41 photographies `.webp` locales** vérifiées et créditées dans `/adultes`.
- **Contrôles exécutés et résultats :**
  - `npm run lint && npx tsc -b` : **succès** (`0` erreur ESLint / TypeScript strict).
  - `npm test` : **11 fichiers de tests, 48 tests passés (`26.96s`)**, incluant [`validate.test.ts`](src/core/content/validate.test.ts) (41 photos + 427 MP3 sur disque, 12 mini-jeux validés) et [`Games.test.tsx`](src/features/games/Games.test.tsx) (9 tests dont `0` violation `axe-core` sur `/jeux` et les 12 routes `g1..g12` + tests unitaires des 4 nouveaux moteurs).
  - `npm run build` : **succès (`1.18s`)**, bundle principal `dist/assets/index-lTgaY3qj.js` (`777.08 kB`, gzip `215.67 kB`), PWA Workbox `precache 966 entries (22486.65 KiB)`.
  - `npm run screenshots` (`docs/screenshots/jalon-6a/`) : **8/8 captures** (`1366x768`, `1920x1080`, `1020x768`, `800x1024`, `360x800`, Mode Classe TNI) avec **`overflow=false`, `errors=0`, `external=0`** et centrage optique exact de la loupe et du « Gros plan en direct » vérifié visuellement sur les 8 PNG.

## Passe de refonte photoréaliste (post-Jalon 5)

- **Date de vérification :** 9 décembre 2026
- **Objectif :** Suppression de 100 % des dessins vectoriels d’insectes et de plantes de l’interface interactive enfant (accueil, Mimo et emblème, Mission 1, Mission 3, Mission 6, Mini-jeu 1, Mini-jeu 4, dos de cartes Memory), remplacement par de vraies photographies HD libres de droits et détourage studio sans halo.
- **Pipeline & médias (`scripts/prepare-photoreal.py`, `scripts/fetch-photos.mjs`, `npm run generate:photos`) :**
  - Détourage studio topologique par composantes connexes et décontamination RGB radiale produisant 3 sprites RGBA transparents sans halo (`phyllium-sprite-femelle.webp` `52.9 Ko`, `phyllium-sprite-male.webp` `31.1 Ko`, `phyllium-sprite-jeune.webp` `47.3 Ko`), la planche dorsale `phyllium-anatomie-dorsale.webp` (`40.1 Ko`), le portrait macro `mimo-portrait.webp` (`37.6 Ko`) et 4 décors de feuillage `1280×720` (`scene-ronce.webp`, `scene-chene.webp`, `scene-canopee.webp`, `scene-lisiere.webp`).
  - Total dans [`mediaRegistry.ts`](src/content/mediaRegistry.ts) : **41 photographies `.webp` locales** avec métadonnées complètes (`CC0` / `CC BY` / `CC BY-SA` / `Domaine public`) et crédits automatiques dans `/adultes`, plus **299 fichiers `.mp3`** en local.
- **Refonte applicative :**
  - Accueil (`HomeCanopyScene.tsx`), camouflage (`HiddenObjectActivity.tsx`, `m1.ts`, `g1-cherche-trouve.ts`, `CamouflageExplorer.tsx`, `ChoiceActivity.tsx`), Mimo & emblème (`MimoIllustration.tsx`, `DesktopShell.tsx`, `TabletShell.tsx`, `MobileShell.tsx`), dos de cartes Memory (`MemoryActivity.tsx`), planche anatomique dorsale (`PhylliumAnatomyDiagram.tsx` : vraie photo macro + fines lignes de rappel SVG transparentes calibrées), suppression de `PhylliumSilhouetteSvg.tsx` et ajout de la règle stricte dans `SPECIFICATIONS.md`.
- **Contrôles exécutés et résultats :**
  - `npm run lint && npx tsc -b` : **succès** (`0` erreur ESLint / TypeScript).
  - `npm test` : **11 fichiers de tests, 44 tests passés (`26.49s`)**, incluant `MediaFrame.test.tsx`, `validate.test.ts` (`41` photos) et 0 violation `axe-core`.
  - `npm run build` : **succès (`1.18s`)**, bundle principal `dist/assets/index-DNPM-tlw.js` (`667.25 kB`, gzip `186.10 kB`), PWA Workbox `precache 710 entries (18172.92 KiB)`.
  - `npm run screenshots` (`docs/screenshots/refonte-photorealiste/`) : **8/8 captures** (`overflow=false`, `errors=0`, `external=0`) inspectées visuellement via `view_file` (zéro halo, calibration précise sur la femelle dorsale, lisibilité `360x800` à `1920x1080` et Mode Classe TNI).

## Jalon 5 — Bibliothèque de jeux, Mini-jeux 1 à 6 & Cadrage 3D photoréaliste

- **Date de vérification :** 9 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Vitest 5.1.2, Google Chrome 158 (via Playwright).
- **Cadrage 3D photoréaliste automatisé :** mise à jour de `SPECIFICATIONS.md` et `plan_architecture.md` pour `npm run generate:models` (pipeline local Node/Python extrayant des `.webp` les masques alpha, `normalMap`, `bumpMap`/`displacementMap`, `roughnessMap` et modèles `.glb` + `modelRegistry.ts`), rendu Three.js PBR (`ACESFilmicToneMapping`, `MeshPhysicalMaterial`, `PMREMGenerator` local, `PCFSoftShadowMap`, `GLTFLoader`/`DRACOLoader` offline lazy-loadés, repli 2D) pour les Jalons 6 et 7.
- **Médias libres & Voix MP3 naturelles :**
  - `node scripts/fetch-photos.mjs --only-missing` : 4 nouvelles photographies animales libres téléchargées et vérifiées visuellement (*Apis mellifera*, *Sympetrum striolatum*, *Armadillidium vulgare*, *Lumbricus terrestris*), portant la bibliothèque à **32 photographies `.webp` locales (`4706.2 Ko`)**, toutes créditées automatiquement dans `/adultes`.
  - `npm run generate:audio` : **299 fichiers `.mp3` au total (`11408.5 Ko`)**, dont `62` générés pour `/jeux` et les mini-jeux `g1` à `g6` (`0` à la 2e passe idempotente).
- **Contenus & moteurs livrés (`/jeux` & `/jeux/:gameId`) :**
  - Jeux actifs : `1. Cherche et trouve`, `2. Memory naturaliste` (`MemoryActivity`), `3. Puzzle du phasme feuille` (`PuzzleActivity`), `4. Anatomie à placer`, `5. Jeu des six pattes` (`SortingActivity` à tirage équilibré), `6. Cycle de vie dans l’ordre`.
  - Adaptation réelle aux 4 niveaux d’âge, bouton *Nouveau tirage* sans chronomètre ni pénalité, conservation d’état au redimensionnement, alternative clic/tap/clavier au glisser-déposer, et suivi non compétitif dans `/carnet`.
- **Contrôles exécutés et résultats :**
  - `npm run lint && npx tsc -b` : **succès** (`0` erreur ESLint / TypeScript strict).
  - `npm test` : **11 fichiers de tests, 43 tests passés (`24.77s`)**, incluant `Games.test.tsx` (`0` violation `axe-core` sur `/jeux` et `g1..g6`).
  - `npm run build` : **succès (`1.22s`)**, bundle principal `dist/assets/index-CEtpKhxH.js` (`678.80 kB`, gzip `189.46 kB`), PWA Workbox `precache 692 entries (17405.50 KiB)`.
  - `npm run screenshots` (`docs/screenshots/jalon-5/`) : **7/7 captures** (`1366x768`, `1920x1080`, `800x1024`, `1020x768`, `360x800`, Mode Classe TNI, `/adultes` 32 crédits) avec **`overflow=false`, `errors=0`, `external=0`** et alignement pixel exact du puzzle vérifié visuellement.

## Jalon 4 — Missions 5 à 8 (alimentation, camouflage, mâle/femelle & protection des insectes)

- **Date de vérification :** 9 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Vitest 5.1.2, Google Chrome 158 (via Playwright).

### 1. Livrables du Jalon 4

- **Missions 5 à 8 actives & adaptatives (4 niveaux d’âge, 8 missions au total) :**
  - **Mission 5 — Que mange le phasme ?** ([m5.ts](file:///home/antigravity/mission-phyllium/src/content/modules/phyllium/missions/m5.ts), moteur `ChoiceActivity`) : végétaux adaptés (ronce, chêne, framboisier, goyavier), notion d’herbivore / phytophage et précision que la ronce/chêne illustrent certaines espèces en captivité (l’alimentation dépend de chaque espèce).
  - **Mission 6 — Le champion du camouflage** ([m6.ts](file:///home/antigravity/mission-phyllium/src/content/modules/phyllium/missions/m6.ts), `CamouflageExplorer` + `ChoiceActivity` avec silhouette superposée) : forme aplatie, couleur verte, nervures, démonstration interactive du balancement mimant le vent, et cachettes multi-environnements réels.
  - **Mission 7 — Mâle ou femelle ?** ([m7.ts](file:///home/antigravity/mission-phyllium/src/content/modules/phyllium/missions/m7.ts), `SexComparisonExplorer` + `CompareActivity`) : comparaison photographique réaliste de *Phyllium philippinicum* sur la silhouette, la taille, les antennes et les ailes (sans mesure non sourcée, avec rappel explicite de variabilité selon les espèces).
  - **Mission 8 — Je protège les insectes** ([m8.ts](file:///home/antigravity/mission-phyllium/src/content/modules/phyllium/missions/m8.ts), moteur `ScenarioActivity`) : 6 situations concrètes (observer calmement, accord d’un adulte + main plate, ne pas tirer pattes/ailes ni déranger les mues, préserver les habitats sans pesticides, ne jamais relâcher des phasmes d’élevage dans la nature, respecter même ceux qui impressionnent).
- **13 nouvelles photographies libres hors-ligne** (total **28 `.webp` = 4334,2 Ko**, `public/media/photos/`), sourcées sur Wikimedia Commons (`Domaine public`, `CC0`, `CC BY`, `CC BY-SA`), inspectées visuellement, enregistrées dans `src/content/mediaRegistry.ts` et listées automatiquement dans `/adultes` (**« Crédits photographiques et licences »**).
- **239 voix MP3 naturelles en français** (`public/media/audio/*.mp3`, **9370,3 Ko** au total), générées via `npm run generate:audio` (`edge-tts` : `fr-FR-VivienneMultilingualNeural` / `fr-FR-DeniseNeural`, `--rate=-4%`) ; `resolveLevelAudioId` aligné sur le repli de `pickForLevel`.
- **Carnet de naturaliste** : 8 fiches de découvertes scientifiques enregistrées dans `localStorage` et consultables dans `/carnet`.

### 2. Contrôles qualité exécutés

| Contrôle | Commande | Résultat |
| :--- | :--- | :--- |
| Génération vocale (cache incrémental) | `npm run generate:audio` (2e passe) | **OK** — 239 fichiers (`0` régénéré, `239` à jour, **9370,3 Ko**) |
| Lint ESLint & Typage TS | `npm run lint && npx tsc -b` | **OK** — `0` erreur, `0` avertissement |
| Suite de tests Vitest + axe-core | `npm test` | **OK** — **10 fichiers / 38 tests** réussis (M1–M8 axe-core, rotation d’écran M3/M7, 28 photos & 239 MP3) |
| Build production & pré-cache PWA | `npm run build` | **OK** (`1.24 s`) — `precache 564 entries (14943.86 KiB)` (`dist/sw.js`, `dist/assets/index-CFxXTf_S.js`) |
| Captures multi-écrans & zéro réseau externe | `npm run screenshots` | **OK** — 7 captures dans `docs/screenshots/jalon-4/`, `overflow=false`, `errors=0`, `external=0` |

---

## Mise à niveau Médias & Audio (avant Jalon 4) — 15 photographies libres & 79 voix MP3

- **Date de vérification :** 8 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Vitest 5.1.2, Google Chrome 158 (via Playwright).

### 1. Livrables Médias & Audio hors-ligne

- **15 photographies naturalistes libres de droits** (`public/media/photos/*.webp`, **1437,4 Ko** au total, sans aucun filigrane ni restriction NC/ND), sourcées sur Wikimedia Commons, optimisées en local (`900x800` max, WebP qualité 82) et référencées avec leurs métadonnées complètes dans `src/content/mediaRegistry.ts` :
  - *Phylliidae* : `phyllium-femelle.webp` (*Phyllium philippinicum*, Ebe.wiki, CC BY-SA 4.0), `phyllium-male.webp` (*Phyllium philippinicum*, Drägüs, Domaine public), `phyllium-oeuf.webp` (*Pulchriphyllium giganteum*, Drägüs, Domaine public), `phyllium-eclosion.webp` (*Phyllium bioculatum* L1, Rison Thumboor, CC BY 2.0), `phyllium-jeune.webp` (*Pulchriphyllium pulchrifolium*, Doublebears, CC BY-SA 4.0), `phyllium-mue.webp` (*Pulchriphyllium giganteum*, Drägüs, Domaine public).
  - *Plantes hôtes & milieu* : `rameau-ronce.webp` (*Rubus fruticosus*, Emőke Dénes, CC BY-SA 4.0), `rameau-chene.webp` (*Quercus robur*, Emőke Dénes, CC BY-SA 4.0), `rameau-botanique.webp` (*Carpinus betulus* & *Fagus sylvatica*, AnRo0002, CC0).
  - *Animaux de la Mission 2* : `animal-papillon.webp` (*Papilio machaon*, Zeynel Cebeci, CC BY-SA 3.0), `animal-fourmi.webp` (*Formica rufa*, Richard Bartz, CC BY-SA 2.5), `animal-coccinelle.webp` (*Coccinella septempunctata*, Flocci Nivis, CC BY 4.0), `animal-araignee.webp` (*Araneus diadematus*, Lucarelli, CC BY-SA 3.0), `animal-escargot.webp` (*Cornu aspersum*, Gzen92, CC BY-SA 4.0), `animal-mille-pattes.webp` (*Tachypodoiulus niger*, Holger Krisp, CC BY 3.0).
- **Crédits & transparence** : crédit discret affiché sous les grandes planches photo (`MediaFrame.tsx`, Missions 1, 2, 4) et section dédiée **« Crédits photographiques et licences »** dans l'espace Adultes (`/adultes`, `EducatorsFoundationPage.tsx`).
- **79 fichiers audio vocaux MP3 en français naturel** (`public/media/audio/*.mp3`, **3359,3 Ko** au total), générés automatiquement depuis `src/content/audioRegistry.ts` via `npm run generate:audio` (`scripts/generate-audio.mjs` avec `edge-tts` : `fr-FR-VivienneMultilingualNeural` pour Mimo et `fr-FR-DeniseNeural` pour la narration, `--rate=-4%`) avec cache SHA-256 incrémental (`scripts/.audio-cache.json`).

### 2. Contrôles qualité exécutés

| Contrôle | Commande | Résultat |
| :--- | :--- | :--- |
| Génération vocale (cache incrémental) | `npm run generate:audio` | **OK** — 79 fichiers (`0` régénéré, `79` à jour, **3359,3 Ko**) |
| Lint ESLint | `npm run lint` | **OK** — `0` erreur, `0` avertissement |
| Suite de tests Vitest + axe-core | `npm test` | **OK** — **10 fichiers / 33 tests** réussis (existence physique des 15 WebP + 79 MP3, rejet NC/ND) |
| Build production & pré-cache PWA | `npm run build` | **OK** (`967 ms`) — `precache 218 entries (5909.10 KiB)` (`dist/sw.js`) |
| Captures multi-écrans & zéro réseau externe | `npm run screenshots` | **OK** — 7 captures dans `docs/screenshots/jalon-3/`, `overflow=false`, `errors=0`, `external=0` |

---

## Jalon 3 — Missions 1 à 4 & moteurs d'activités réutilisables

- **Date de vérification :** 8 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Vitest 5.1.2, Google Chrome 158 (via Playwright).

### 1. Livrables du Jalon 3
- **Missions 1 à 4 complètes et pilotées par les données** (`src/content/modules/phyllium/missions/m1.ts`..`m4.ts`, `audioRegistry.ts`, `mediaRegistry.ts`) :
  1. **Mission 1 — Qui se cache dans les feuilles ?** (`HiddenObjectActivity`) : scènes végétales SVG (ronce, chêne, canopée tropicale) avec difficulté progressive par niveau (1 à 2 scènes, 1 à 4 phasmes cachés, balancement foliaire, indice doux progressif, sans chronomètre).
  2. **Mission 2 — Est-ce vraiment un insecte ?** (`SortingActivity`) : tri de 3 à 7 animaux du jardin (phasme, papillon, fourmi, coccinelle vs araignée, escargot, mille-pattes) selon les critères 6 pattes / 2 antennes / 3 tagmes, en glisser-déposer Pointer Events, tactile ou clavier (`←` / `→`).
  3. **Mission 3 — Observe mon corps** (`AnatomyExplorer` + `DragToTargetActivity` + `PhylliumAnatomyDiagram`) : exploration interactive et jeu de reconstruction de 3 à 7 parties (jusqu'aux yeux et aux ailes au niveau 4) avec repères SVG centrés et étiquettes accessibles.
  4. **Mission 4 — De l'œuf au phasme adulte** (`LifeCycleExplorer` + `SequenceActivity`) : frise chronologique adaptée au niveau (3, 4 ou 5 stades hémimétaboles numérotés séquentiellement), explication illustrée de la mue et question scientifique de synthèse au niveau 4.
- **8 nouvelles illustrations SVG naturalistes** (`src/content/modules/phyllium/illustrations/` : 6 animaux + éclosion + mue, portant le registre à 16 entrées prêtes à recevoir de vraies photographies).
- **Carnet de naturaliste enrichi** (`NotebookFoundationPage.tsx`, `appStore.ts`) : enregistrement des missions réussies et affichage des 4 fiches découvertes adaptées au niveau d'âge.
- **Correctif d'architecture multi-supports** (`AppShell.tsx`) : stabilisation de l'arbre `<main>{children}</main>` entre les mises en page PC, tablette et smartphone garantissant la conservation d'état sans remontage lors d'une rotation ou d'un redimensionnement de fenêtre.

### 2. Vérifications exécutées et résultats réels

| Vérification | Commande | Résultat constaté |
|---|---|---|
| Qualité & frontières | `npm run lint` | 0 erreur, 0 avertissement |
| Tests & accessibilité | `npm test` | **10 fichiers, 31 tests réussis** (PRNG, 4 moteurs, parcours complet + carnet, conservation d'état au redimensionnement, validation contenu M1-M4, et 0 violation `axe-core` sur `/missions` et les 4 missions) |
| Build production & PWA | `npm run build` | `tsc -b && vite build` OK en `1.09s`, zéro avertissement, `dist/sw.js` et `dist/manifest.webmanifest` générés (`30` entrées précachées) |
| Recette visuelle (`docs/screenshots/jalon-3/`) | `npm run screenshots` | 0 erreur console/JS, 0 requête externe, 0 débordement horizontal sur 7 vues (hub PC `1366×768` & `1920×1080`, M1 tablette portrait `800×1024`, M2 tablette paysage `1020×768`, M3 smartphone `360×800`, M4 Mode Classe/TNI `1366×768`, M3 jeu de reconstruction `1366×768`) |
| Déploiement public | `node scripts/deploy-vercel.mjs` | Déploiement `READY` sur `https://mission-phyllium.vercel.app` (`GET /`, `/manifest.webmanifest`, `/sw.js` → `200`) |

---

## Jalon 2 & Correctif Audio — Illustrations de référence, Scène d'accueil animée, Mimo & Verrouillage parental

- **Date de vérification :** 8 décembre 2026
- **Environnement :** Node.js v22.23.5, Vite 8.4.2, React 19.3.1, TypeScript 6.0.3, Vitest 5.1.2, Google Chrome 158 (via Playwright).

### 1. Améliorations vocales intégrées
- **Priorité aux fichiers audio locaux :** création de `public/media/audio/` et `src/content/audioRegistry.ts` ; pré-chargement PWA `.mp3`/`.ogg`/`.m4a` configuré dans `vite.config.ts` ; lecture audio prioritaire avec bascule transparente vers la synthèse vocale en cas d'absence ou d'erreur.
- **Classement intelligent des voix naturelles :** priorité donnée aux voix françaises *Natural* / *Neural* / *Online* / *Google français* / prénoms naturels récents (*Denise*, *Éloïse*, *Vivienne*, *Amélie*, *Audrey*, *Thomas*…) avant les anciennes voix compactes robotiques (*Hortense*, *Paul*, *eSpeak*), paramètres `pitch = 1.0` et `rate = 0.95`, et secours automatique vers une voix locale si une voix en ligne échoue hors-ligne.
- **Sélecteur de voix dans `SettingsDialog` :** liste les voix `fr` de l'appareil avec repère `★`, indique la voix retenue en mode automatique, propose **« Tester cette voix »** et sauvegarde le choix localement.

### 2. Livrables du Jalon 2
- **Bibliothèque de 8 illustrations SVG naturalistes** (`src/content/modules/phyllium/illustrations/`) : femelle adulte, mâle adulte, œuf (capsule + opercule), jeune phasme juvénile, rameau de ronce, rameau de chêne, rameau botanique et mascotte Mimo.
- **Scène d'accueil immersive** (`HomeCanopyScene.tsx`) : feuillage de ronce animé doucement (`leaf-sway`, respecte `reducedMotion`), phasme feuille camouflé sur 3 cachettes possibles, contrôle souris/doigt/clavier, indice doux et ambiance sonore Web Audio activable/désactivable.
- **Mascotte Mimo** (`MimoCompanion.tsx`) : morphologie fidèle de *Phyllium*, bulles audio/visuelles adaptées aux 4 niveaux.
- **Verrouillage parental discret** (`ParentalGate.tsx`, `AdultGuard.tsx`) : maintien 2 secondes (avec alternative clavier/handicap) puis consigne écrite à 3 chiffres en toutes lettres sans lecture vocale ; session reverrouillable sur `/adultes`.

### 3. Vérifications exécutées et résultats réels

| Vérification | Commande | Résultat constaté |
|---|---|---|
| Qualité & frontières | `npm run lint` | 0 erreur, 0 avertissement |
| Tests & accessibilité | `npm test` | **7 fichiers, 22 tests réussis** (dont priorités audio, `ParentalGate`, validation 8 planches + registre audio, et 0 violation `axe-core` sur `/`, `/adultes` verrouillé et `/adultes` déverrouillé) |
| Build production & PWA | `npm run build` | `tsc -b && vite build` OK, zéro avertissement Vite, `dist/sw.js` et `dist/manifest.webmanifest` générés |
| Recette visuelle (`docs/screenshots/jalon-2/`) | `npm run screenshots` | 0 erreur console/JS, 0 requête externe, 0 débordement horizontal sur les 5 formats + Mode Classe + Verrouillage parental + Planches adultes |
| Déploiement public | `node scripts/deploy-vercel.mjs` | Déploiement `READY` sur `https://mission-phyllium.vercel.app` (`GET /`, `/manifest.webmanifest`, `/sw.js` → `200`) |

---

## Jalon 1 — Fondations techniques, design system, PWA & contenus initiaux (validé)

- **Date :** 8 décembre 2026
- **Résultat :** validé après vérification sur l'aperçu Vercel (design, typographie et architecture validés ; demande d'amélioration vocale traitée ci-dessus avant le Jalon 2).
