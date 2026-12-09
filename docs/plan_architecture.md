# Plan d'architecture & découpage par jalons
**Mission Phyllium – Dans le secret des feuilles** · Les P'tits Camoufleurs

> [!NOTE]
> État du dossier : l'espace de travail était vide (aucun projet existant). J'ai créé le dossier projet `/home/antigravity/mission-phyllium/`, qui contient pour l'instant uniquement [SPECIFICATIONS.md](file:///home/antigravity/mission-phyllium/SPECIFICATIONS.md). Aucune ligne de code applicatif n'a été écrite.

---

## 1. Choix techniques (100 % gratuits, hors-ligne)

| Besoin | Choix | Pourquoi |
|---|---|---|
| UI | **React 19** + **TypeScript strict** | Respecte « React 18+ », large écosystème |
| Build | **Vite** (dernière version stable) | Rapide, sortie statique compatible Capacitor/Tauri |
| Styles | **Tailwind CSS v4** (tokens dans `@theme`) | Palette imposée = jetons de design uniques |
| Routage | **React Router**, mode *hash* (`#/missions/1`) | Fonctionne hors-ligne sur n'importe quel hébergement statique, en `file://` et dans Capacitor/Tauri, sans réécriture côté serveur |
| État + persistance | **Zustand** + `persist` (localStorage **versionné**, migrations) | Léger, migrations de schéma natives |
| PWA | **vite-plugin-pwa** (Workbox `generateSW`, pré-cache complet) | Hors-ligne fiable, installable Windows/Android/iOS, invite de mise à jour |
| Glisser-déposer | Moteur maison en **Pointer Events** (souris + doigt + stylet) + mode **« toucher pour choisir, toucher pour placer »** + clavier | Le DnD HTML5 natif ne marche pas au doigt ; l'alternative clic/tap est obligatoire |
| Polices hors-ligne | **@fontsource** : *Fraunces* (titres serif) + *Andika* (texte) | Andika (SIL) est conçue pour l'apprentissage de la lecture : *a* et *g* simples, I/l/1 bien différenciés |
| Voix | **MP3 locaux (voix neurales FR)** + Web Speech API `fr-FR` en secours | Fichiers `.mp3` pré-générés (`npm run generate:audio`), lecture hors-ligne fluide et naturelle |
| 3D photoréaliste PBR | **Three.js** (`GLTFLoader` + `DRACOLoader` local + `PMREMGenerator`) en *lazy-loading* | `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `MeshPhysicalMaterial`, pipeline `npm run generate:models` depuis nos photos `.webp` vers `.glb`, repli 2D hors WebGL |
| Sons | **Web Audio API** (ambiance feuillage synthétisée, retours sonores doux) | Aucun fichier audio sous licence, rien à télécharger |
| Tests | **Vitest** + **Testing Library** + **vitest-axe** (accessibilité) | Logique des jeux, persistance, intégrité des contenus |
| Recette visuelle | **Playwright** (outil de dev seulement) | Captures automatiques en 1366×768, 1920×1080, tablette portrait/paysage, 360×800 |
| Qualité | ESLint + TypeScript strict | Code homogène |

---

## 2. Arborescence cible

```
mission-phyllium/
├─ SPECIFICATIONS.md
├─ README.md                      ← guide du commanditaire (modifier textes, photos, modèles 3D, contact)
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ GUIDE-CONTENUS.md           ← « comment modifier un texte / ajouter une photo / un .glb / une espèce »
│  └─ RECETTE.md                  ← procès-verbal des tests par jalon
├─ scripts/
│  ├─ fetch-photos.mjs            ← photos libres Wikimedia Commons en .webp local
│  ├─ generate-audio.mjs          ← synthèse neurale FR hors-ligne (.mp3)
│  └─ generate-models.mjs         ← pipeline photo → masque alpha + cartes PBR + .glb organiques
├─ public/
│  ├─ media/photos/               ← photos locales .webp + README d'aide
│  ├─ media/audio/                ← voix françaises .mp3 pré-générées + README
│  ├─ media/models/               ← modèles 3D .glb organiques générés ou personnels
│  ├─ draco/                      ← décodeurs Draco locaux (si compression Draco utilisée)
│  └─ icons/                      ← icônes PWA (Windows, Android, iOS, maskable)
└─ src/
   ├─ app/                        ← MOTEUR : démarrage, routes, mises en page
   │  ├─ shells/  DesktopShell · TabletShell · MobileShell · ClassModeShell
   │  └─ providers/
   ├─ core/                       ← MOTEUR : services sans interface
   │  ├─ content/   types, chargement du registre, choix par niveau, validation
   │  ├─ storage/   localStorage versionné + migrations
   │  ├─ progress/  progression, découvertes, règles de badges
   │  ├─ speech/    audio MP3 prioritaire + synthèse vocale fr-FR de secours
   │  ├─ audio/     ambiance & retours sonores (Web Audio)
   │  ├─ three/     scène Three.js PBR, PMREMGenerator local, GLTFLoader, détection WebGL
   │  ├─ input/     glisser-déposer pointeur, pincement/zoom, clavier
   │  ├─ display/   plein écran, mode Classe, mouvements réduits, breakpoints
   │  └─ random/    tirages aléatoires reproductibles (tests)
   ├─ design-system/              ← MOTEUR : jetons, textures papier, composants accessibles
   │  ├─ tokens.css · textures/ · illustrations/ (végétaux génériques)
   │  └─ components/ Button · IconButton · ListenButton · Bubble · Card · Dialog
   │                 LevelPicker · ParentalGate · ProgressLeaf · MediaFrame · PrintSheet…
   ├─ features/                   ← MOTEUR : écrans et moteurs d'activités
   │  ├─ activities/   10 moteurs réutilisables (voir §4) + Visionneuse 3D anatomique
   │  ├─ home/ · mascot/ · missions/ · games/ · terrarium/
   │  ├─ notebook/ · diploma/ · educators/ · print/ · settings/
   └─ content/                    ← CONTENUS ÉDITABLES (aucune logique)
      ├─ config/        app.ts · levels.ts · badges.ts · ui-texts.ts · contact.ts · settings.ts
      ├─ mediaRegistry.ts          ← photo locale .webp → repli SVG automatique
      ├─ audioRegistry.ts          ← pistes .mp3 → repli synthèse vocale fr-FR
      ├─ modelRegistry.ts          ← modèles .glb PBR (générés ou personnels) + métadonnées
      ├─ registry.ts               ← liste des modules thématiques actifs
      └─ modules/phyllium/
         ├─ module.ts · species.ts · references.ts · lexicon.ts
         ├─ missions/ m1…m8.ts     ← textes par niveau, réglages de difficulté
         ├─ games/                 ← banques de questions, d'indices, de paires…
         ├─ terrarium.ts · educators.ts · printables.ts
         └─ illustrations/         ← SVG naturalistes (repli + schéma + coloriages A4)
```

**Règle de dépendance (vérifiée par ESLint)** : `content/` n'importe jamais `features/` ni `app/` ; `core/` n'importe jamais `features/`. Ajouter un module « Papillons » = créer `content/modules/papillons/` et l'inscrire dans `registry.ts`, sans toucher au moteur.

---

## 3. Modèle de contenu (aperçu)

Chaque texte peut être décliné par niveau, avec repli automatique sur le niveau le plus proche :

```ts
// src/content/modules/phyllium/missions/m2.ts  (extrait illustratif)
export default defineMission({
  id: 'm2-insecte',
  title: 'Est-ce vraiment un insecte ?',
  intro: {
    1: 'Compte ses pattes avec Mimo !',
    2: 'Un insecte a 6 pattes et 2 antennes.',
    4: 'Un insecte possède 6 pattes, 2 antennes et un corps en 3 parties : tête, thorax, abdomen.',
  },
  activity: { engine: 'sorting', items: ['phasme', 'araignee', 'papillon', 'escargot', 'fourmi', 'coccinelle', 'mille-pattes'],
              perLevel: { 1: { count: 3 }, 2: { count: 5 }, 3: { count: 7 }, 4: { count: 7, explain: true } } },
  discoveries: ['regle-six-pattes'],
});
```

- `defineMission`, `defineGame`, `defineBadge`… sont des fonctions typées : une faute de frappe dans un contenu **bloque `npm run build`** avec un message clair au lieu de casser l'application en silence.
- Un **test d'intégrité des contenus** vérifie : 4 niveaux couverts, médias référencés existants, références scientifiques complètes, aucun champ vide hors `[À compléter]` du fichier contact.
- `mediaRegistry.ts` : `{ id: 'phyllium-femelle', photo: '/media/photos/femelle.jpg' | null, svg: 'PhylliumFemale', alt: '…', credit: '…' }` → si la photo est absente ou ne se charge pas, l'illustration SVG s'affiche.

---

## 4. Moteurs d'activités partagés (missions ↔ mini-jeux)

Les 8 missions et les 12 jeux reposent sur **10 moteurs** génériques ; une mission est une configuration guidée, un jeu est la même mécanique en mode rejouable avec tirage aléatoire.

| Moteur | Missions | Mini-jeux |
|---|---|---|
| `hidden-object` (cherche et trouve) | M1 | 1 Cherche et trouve |
| `sorting` (tri en catégories) | M2 | 5 Six pattes |
| `drag-to-target` (placer sur un schéma) | M3 | 4 Anatomie |
| `sequence` (remettre dans l'ordre) | M4 | 6 Cycle de vie |
| `choice` (choix d'images + explication) | M5, M6 | 8 Le bon repas |
| `compare` (observer les différences) | M7 | 9 Les différences |
| `scenario` (situations + conséquences bienveillantes) | M8 | — |
| `quiz` (vrai/faux, qui suis-je, intrus) | — | 7 Qui suis-je · 10 Vrai ou faux · 11 L'intrus |
| `memory` / `puzzle` | — | 2 Memory · 3 Puzzle |
| `magnifier` + **Visionneuse 3D anatomique PBR** | — | 12 Laboratoire d'observation (2D loupe + 3D 360° profil + repères audio MP3) |

Principes communs : aucun chrono, aucune pénalité, essais illimités, indice proposé après 2 essais, consigne vocale + bouton **Réécouter** toujours visible, difficulté pilotée par `perLevel`.

---

## 5. Comportements transverses

- **Mises en page** : 3 coques (PC ≥ 1024 px : carnet + navigation latérale ; tablette 768–1023 px : en-tête + grilles 2 colonnes ; smartphone < 768 px : barre inférieure + `safe-area-inset-*`). L'état de jeu vit dans le store, donc **rotation et redimensionnement sans perte**.
- **Niveau d'âge** : pilote texte, vocabulaire, lecture automatique (activée par défaut aux niveaux 1-2), taille des cibles (56 px au niveau 1, 48 px minimum ailleurs), nombre d'éléments.
- **Mode Classe / TNI** : plein écran natif, échelle typographique ×1,25 à ×1,5, contrastes renforcés, cibles agrandies.
- **Verrouillage parental** : appui long de 3 s (ou maintien de `Entrée`) puis consigne écrite à suivre (ex. « touchez les nombres dans l'ordre : sept, deux, neuf »), infranchissable pour un non-lecteur, utilisable souris/clavier/tactile.
- **Réglages accessibles partout** : son d'ambiance, voix, animations (respecte aussi `prefers-reduced-motion`), mode Classe.
- **Confidentialité** : seul stockage = localStorage de l'appareil (niveau, réglages, progression, prénom du diplôme). Aucun réseau à l'exécution. Bouton « Effacer les données » dans l'espace adultes.
- **Impression** : feuilles de style `@media print` + `@page A4`, composant `PrintSheet` commun (diplôme, fiches, coloriages, quiz + corrigés).

---

## 6. Garde-fous scientifiques

- Nomenclature vérifiée : *Phyllium philippinicum* Hennemann, Conle, Gottardo & Bresseel, 2009 (valide ; Phylliidae ; endémique des Philippines) — détail dans l'annexe A de la spécification.
- Chaque fiche distingue **« Chez tous les phasmes »** / **« Chez les phasmes feuilles »** / **« Chez *P. philippinicum* »**.
- Illustrations SVG construites par segments anatomiques nommés (tête, antennes, yeux, prothorax, méso- et métathorax portant chacun une paire de pattes, abdomen foliacé, élytres/tegmina, ailes postérieures chez le mâle) : ce découpage sert à la fois au schéma, au puzzle, à la loupe et aux coloriages.
- Aucune donnée chiffrée sans référence consignée dans `references.ts` ; références limitées à des sources réelles et vérifiées en ligne avant ajout (Phasmida Species File, GBIF, MNHN, *Zootaxa*, OPIE…).
- Mimo : morphologie fidèle d'une femelle *Phyllium*, sans bouche souriante ni pupilles de dessin animé ; il « parle » uniquement par bulles narratives. Dans le terrarium, aucun comportement humanisé.

---

## 7. Découpage par jalons

Chaque jalon se termine par : `npm run build` ✔, `npm test` ✔, captures multi-écrans, note de recette dans `docs/RECETTE.md`, puis **arrêt et attente de votre validation**.

```mermaid
flowchart LR
  J0["J0 Spécification & plan"] --> J1["J1 Fondations"]
  J1 --> J2["J2 Accueil, Mimo & photos/MP3"]
  J2 --> J3["J3 Missions 1-4"]
  J3 --> J4["J4 Missions 5-8"]
  J4 --> J5["J5 Mini-jeux 1-6"]
  J5 --> J6["J6 Mini-jeux 7-12 & Labo 3D"]
  J6 --> J7["J7 Terrarium 3D PBR"]
  J7 --> J8["J8 Carnet, badges & diplôme"]
  J8 --> J9["J9 Espace adultes & imprimables"]
  J9 --> J10["J10 Recette finale & livraison"]
```

| Jalon | Contenu livré et vérifiable |
|---|---|
| **J0** ✅ | `SPECIFICATIONS.md`, vérification taxonomique, ce plan |
| **J1 – Fondations** ✅ | Projet Vite/React/TS strict/Tailwind ; jetons de couleurs, polices hors-ligne, textures papier ; 3 coques + routage ; services `storage` (versionné), `speech`, `audio`, `display` ; architecture `content/` + registres + `mediaRegistry` ; PWA ; tests ; README |
| **J2 – Accueil & Médias** ✅ | Bibliothèque naturaliste + photos libres locales `.webp` et voix neurales `.mp3` (`npm run generate:audio`) ; scène d'accueil animée ; Mimo ; sélecteur de niveau ; verrouillage parental |
| **J3 – Missions 1-4** ✅ | Moteurs `hidden-object`, `sorting`, `drag-to-target`, `sequence` ; schéma anatomique interactif ; cycle de vie |
| **J4 – Missions 5-8** ✅ | Moteurs `choice`, `compare`, `scenario` ; alimentation, camouflage multi-environnements, comparaison mâle/femelle *P. philippinicum*, protection des insectes |
| **J5 – Mini-jeux 1-6** | Bibliothèque `/jeux`, lecteur `/jeux/:gameId`, tirages aléatoires reproductibles, banques enrichies (+ 4 photos animales), moteurs `MemoryActivity` et `PuzzleActivity`, voix MP3 |
| **J6 – Mini-jeux 7-12 & Labo 3D** | Moteur `quiz` (Qui suis-je, Vrai ou faux, L'intrus) ; Le bon repas ; Les différences ; pipeline `npm run generate:models` (`.webp` → masque alpha + cartes PBR + `.glb` PBR), `modelRegistry.ts`, service Three.js lazy-loadé + Visionneuse anatomique 3D à 360° de profil avec repères MP3 et loupe haute précision |
| **J7 – Terrarium 3D PBR** | Vivarium verre/bois naturel (`MeshPhysicalMaterial`, `PMREMGenerator` local, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `GLTFLoader`/`DRACOLoader`), modèles `.glb` organiques et libres CC0/CC-BY, caméra orbitale 360° + zoom macro (molette/pincement/boutons), balancement mimétique, stades, fiches cliquables, repli 2D hors WebGL |
| **J8 – Carnet** | Progression, découvertes, collection d'illustrations, 6 badges à règles déclaratives, diplôme personnalisé imprimable A4 |
| **J9 – Espace adultes** | Objectifs & compétences par mission, activités collectives, fiches pédagogiques, fiches d'observation, coloriages en trait fin, quiz + corrigés, lexique, références, crédits photos & modèles 3D, mode Classe, atelier « Mission Phasme » + contact `[À compléter]` |
| **J10 – Recette finale** | Audit accessibilité (clavier, axe, contrastes AA), tests sur les 5 formats d'écran, hors-ligne/installation, impression, performances (chunking 3D lazy), documentation finale (`GUIDE-CONTENUS.md`, ajout d'un module), déploiement final |

> [!IMPORTANT]
> Les jalons J3 à J6 sont volontairement découpés en lots de 4 à 6 activités pour que chaque livraison soit réellement jouable et testée de bout en bout, plutôt que partiellement esquissée.
