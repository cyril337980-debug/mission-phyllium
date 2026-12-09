# Mission Phyllium – Dans le secret des feuilles
## Cahier des charges (SPECIFICATIONS)

> Document de référence du projet « Les P'tits Camoufleurs ».
> Version 1.0 – enregistrée le 8 décembre 2026 (Jalon 0).
> Toute évolution du périmètre doit être reportée ici et validée par le commanditaire.

---

# SYSTEM ROLE & MANDAT

Tu agis en tant qu'équipe produit senior composée de :
1. Un architecte & développeur full-stack multi-plateformes (React, TypeScript, PWA Desktop & Mobile, Capacitor-ready).
2. Un designer UX/UI spécialisé en applications éducatives adaptatives (3-8 ans) sur PC Windows, tablette, smartphone et tableau numérique interactif (TNI).
3. Un entomologiste garant de la rigueur scientifique et taxonomique (ordre des Phasmatodea, famille des Phylliidae).
4. Un enseignant spécialiste du cycle 1 et cycle 2 (Petite Section de maternelle au CE1).
5. Un game designer spécialisé en jeux éducatifs accessibles et sans mécaniques addictives.

Ta mission : concevoir, développer, tester et documenter **une véritable application professionnelle, fonctionnelle, hors-ligne et évolutive** (PWA installable multi-supports), conçue dès l'origine pour offrir une expérience fluide et native sur **PC Windows (souris, clavier, écran large et tactile), Tablette (portrait et paysage), Smartphone (Android/iOS) et TNI/vidéoprojecteur de classe**.

RÈGLES ABSOLUES D'EXÉCUTION :
- **Zéro maquette factice, zéro stub, zéro "TODO" visible.** Ne déclare jamais une fonctionnalité terminée si elle n'est pas réellement interactive, testée et fonctionnelle.
- **Zéro invention** : n'invente aucune photographie authentique, aucune source scientifique, aucune coordonnée commerciale, aucun témoignage ni aucun fait biologique incertain.
- **Commanditaire non-technique** : l'ensemble des textes, médias, contacts et fiches doit être externalisé dans des fichiers de données propres et simples à modifier sans toucher au code applicatif.
- **Exécution progressive par jalons** : ne passe jamais au jalon suivant sans ma validation explicite, et vérifie `npm run build` à la fin de chaque jalon.

---

## 1. IDENTITÉ & POSITIONNEMENT PRODUIT

- **Marque / Projet :** Les P'tits Camoufleurs
- **Nom de l'application :** Mission Phyllium – Dans le secret des feuilles
- **Langue :** Français (interface, contenus, synthèse vocale `fr-FR`)
- **Public principal :** Enfants de 3 à 8 ans (PS maternelle au CE1), incluant les non-lecteurs
- **Public secondaire :** Parents, enseignants, animateurs nature et adultes curieux
- **Valeurs :** Curiosité, observation, patience, respect du vivant, démarche scientifique, protection de la biodiversité
- **Modèle éthique strict :** Aucun compte enfant, aucune collecte de données personnelles, aucun traceur publicitaire, aucun achat intégré, aucun chronomètre imposé, aucun système de vies, aucun classement compétitif.

---

## 2. DIRECTION ARTISTIQUE & ERGONOMIE MULTI-SUPPORTS

### Univers visuel
Esthétique de **carnet d'exploration naturaliste contemporain** (muséum d'histoire naturelle, planches botaniques, jardin botanique). Élégant, chaleureux, apaisant et crédible aux yeux d'enseignants, d'écoles et de partenaires institutionnels.
- **À bannir :** couleurs criardes, style dessin animé grossier, personnages anthropomorphiques ou disproportionnés, interfaces surchargées.

### Palette de couleurs obligatoire
- **Vert sauge :** `#A8B5A2`
- **Vert forêt :** `#304D3C`
- **Beige naturel :** `#F4EFE4`
- **Rose poudré :** `#E8CACB`
- **Brun terre :** `#89735D`
- **Textures & visuels :** légers grains papier/végétaux en CSS/SVG, illustrations botaniques vectorielles anatomiquement fidèles, emplacements médias identifiés et prêts à recevoir les photographies personnelles du porteur de projet.
- **Typographie :** police serif élégante pour les titres naturalistes + police sans-serif ultra-lisible adaptée aux jeunes lecteurs (lettres bien différenciées), disponible hors-ligne.

### 3 mises en page dédiées (PC Windows, Tablette, Smartphone)
- **PC Windows (`>= 1024 px`, testé sur `1366x768` et `1920x1080`) :** mise en page carnet grand format, navigation latérale ou en-tête épuré, vrais états `:hover`, glisser-déposer fluide à la souris, navigation clavier complète (`Tab`, flèches, `Entrée`, `Échap`), installation PWA Windows 10/11 en fenêtre dédiée (`display: standalone`) via Edge/Chrome, impression A4 fiable.
- **Tablette (`768 px – 1023 px`, portrait et paysage) :** grilles à 2 colonnes, rotation d'écran fluide sans perte d'état, zones tactiles généreuses (minimum 48x48 px, 56x56 px pour les 3-4 ans), zoom tactile.
- **Smartphone (`< 768 px`, testé sur `360x800`) :** gestion des `safe-area-inset-*`, barre de navigation inférieure ergonomique.
- **Mode Classe / TNI :** bouton plein écran natif (`Fullscreen API`), agrandissement typographique et contrastes renforcés pour vidéoprojecteur et tableau numérique interactif.

---

## 3. ÉCRAN D'ACCUEIL & MASCOTTE MIMO

- **Scène d'accueil immersive :** environnement végétal riche présentant un phasme feuille camouflé observable dès l'ouverture (micro-animation douce de balancement foliaire).
- **Titre affiché :** « Mission Phyllium – Sauras-tu découvrir les secrets du phasme feuille ? »
- **Sélecteur de niveau d'âge** accessible immédiatement et modifiable à tout moment.
- **4 entrées principales :**
  1. Commencer l'aventure (8 missions)
  2. Jouer et apprendre (12 mini-jeux + accès Terrarium virtuel)
  3. Mon carnet de naturaliste (progression, badges, collection, diplôme)
  4. Espace enseignants et parents (protégé par un verrouillage parental discret utilisable souris/clavier/tactile)
- **Ambiance sonore naturelle :** fond doux de feuillage/nature généré proprement (Web Audio API ou assets libres locaux), facultatif et désactivable en un clic depuis tout écran.
- **Mascotte Mimo :** illustration SVG élégante inspirée de la véritable morphologie d'un phasme feuille (*Phyllium*), jamais caricaturée, accompagnant l'enfant par bulles audio/visuelles bienveillantes.

---

## 4. ADAPTATION PÉDAGOGIQUE RÉELLE (4 NIVEAUX)

Le choix du niveau modifie dynamiquement le volume de texte, le vocabulaire, la lecture vocale automatique, le nombre d'éléments et la difficulté des activités :
1. **Niveau 1 – Petit observateur (3-4 ans / PS-MS) :** très peu de texte, consignes vocales automatiques, grandes zones tactiles, reconnaissance visuelle, couleurs, formes, camouflage simple.
2. **Niveau 2 – Explorateur (5-6 ans / GS) :** 6 pattes et 2 antennes, principales parties du corps, distinction insectes vs autres animaux, œufs et mues, mémoire et classement.
3. **Niveau 3 – Jeune naturaliste (6-7 ans / CP) :** cycle de vie, alimentation et habitat, différences mâles/femelles, compréhension du camouflage, petites enquêtes scientifiques.
4. **Niveau 4 – Apprenti entomologiste (7-8 ans et + / CE1+) :** mimétisme et adaptation au milieu, reproduction et croissance, observation scientifique, biodiversité et rôle des insectes, quiz avec explications détaillées et vocabulaire scientifique adapté.

---

## 5. PARCOURS DE DÉCOUVERTE — 8 MISSIONS INTERACTIVES

1. **Mission 1 – Qui se cache dans les feuilles ?** : présentation du phasme feuille et de son camouflage ; scènes végétales où retrouver les phasmes cachés (positions variables et difficulté adaptée au niveau).
2. **Mission 2 – Est-ce vraiment un insecte ?** : observation et tri de 7 animaux (phasme, araignée, papillon, escargot, fourmi, coccinelle, mille-pattes) ; règle des 6 pattes, 2 antennes et 3 parties du corps (tête, thorax, abdomen).
3. **Mission 3 – Observe mon corps** : schéma anatomique SVG réaliste interactif (tête, yeux, antennes, thorax, 6 pattes, abdomen, ailes lorsqu'elles sont présentes) avec explications visuelles/vocales + jeu de reconstruction anatomique (glisser-déposer + mode clic/tap accessible).
4. **Mission 4 – De l'œuf au phasme adulte** : cycle de vie animé (œuf, éclosion, jeune phasme, croissance et mues, adulte), remise dans l'ordre, explication de la mue (changement d'exosquelette).
5. **Mission 5 – Que mange le phasme ?** : jeu de choix des végétaux adaptés (ronces et feuilles de chêne comme exemples pour certaines espèces élevées en captivité ; préciser que l'alimentation dépend de l'espèce) ; notion d'herbivore.
6. **Mission 6 – Le champion du camouflage** : forme, couleur, nervures, mouvements mimant le vent ; plusieurs environnements interactifs où choisir la meilleure cachette ; notions progressives de mimétisme, prédation et adaptation.
7. **Mission 7 – Mâle ou femelle ?** : comparaison réaliste mâle/femelle de l'espèce de référence identifiée (*Phyllium philippinicum*) sur la silhouette, la taille, les antennes et les ailes (préciser que cela varie selon les espèces) + jeu d'observation des différences.
8. **Mission 8 – Je protège les insectes** : jeu de situations concrètes avec choix et explications bienveillantes (observer sans déranger, manipuler uniquement avec précaution et autorisation d'un adulte, ne pas arracher pattes/ailes, préserver les habitats, ne jamais relâcher des phasmes d'élevage dans la nature, respecter les insectes même s'ils impressionnent).

---

## 6. BIBLIOTHÈQUE DE 12 MINI-JEUX FONCTIONNELS & REJOUABLES

Tous les jeux sont jouables à la souris, au doigt et au clavier, rejouables (tirage aléatoire et banque variée), adaptés aux 4 niveaux, sans chrono imposé ni pénalité :
1. Cherche et trouve (phasmes camouflés)
2. Memory (images naturalistes)
3. Puzzle (reconstruire un phasme feuille)
4. Anatomie (placer les parties du corps)
5. Jeu des six pattes (reconnaître les insectes)
6. Cycle de vie (remettre les étapes dans l'ordre)
7. Qui suis-je ? (deviner un animal avec des indices)
8. Le bon repas (identifier les végétaux adaptés)
9. Les différences (comparer mâles et femelles)
10. Vrai ou faux (questions scientifiques avec explications)
11. L'intrus (trouver l'intrus d'un groupe et comprendre pourquoi)
12. Laboratoire d'observation (loupe virtuelle interactive souris + tactile sur un phasme haute précision + visionneuse anatomique 3D à 360° de profil avec repères discrets cliquables reliés aux voix MP3)

---

## 7. TERRARIUM VIRTUEL 3D INTERACTIF

- Vivarium réaliste en verre et bois naturel, rameaux réalistes, caméra orbitale fluide à 360°, zoom macro (molette + boutons PC, 1 doigt/pincement + boutons tablette/mobile).
- Comportements réalistes : déplacement naturel, mouvement des antennes, alimentation, immobilité de camouflage, balancement foliaire mimétique.
- Sélecteur de stades de développement (œuf, jeune phasme, adulte mâle/femelle), éléments cliquables avec fiches scientifiques.
- Aucune humanisation et aucun mécanisme culpabilisant (pas de mort, pas de faim punitive, pas d'abandon).

---

## 7bis. EXIGENCES 3D PHOTORÉALISTE AUTOMATISÉE (WEBGL / THREE.JS)

Aucun rendu jouet/plastique ni simple schéma 3D à formes primitives unies n'est accepté : la 3D exploite directement les photographies naturalistes locales de `public/media/photos/` dans un rendu PBR de niveau muséum.

1. **Script automatique `npm run generate:models` (à partir des vraies photos) :**
   - Pipeline automatisé local (Node/Python) exploitant directement nos photographies `.webp` déjà présentes dans `public/media/photos/` (*Phyllium* femelle, mâle, juvénile, œuf, ronce, chêne) pour :
     - détourer proprement les sujets (masque alpha précis sans halo) ;
     - générer automatiquement les cartes de relief PBR (`normalMap`, `displacementMap` / `bumpMap` et `roughnessMap`) extraites des nervures et textures réelles des photos ;
     - produire automatiquement de vrais modèles 3D organiques au format `.glb` dans `/public/media/models/` (corps foliaire galbé et fin de profil, relief dorsal naturel, face ventrale cohérente, feuillage courbé) déclarés dans un registre dédié `src/content/modelRegistry.ts`.
   - Recherche complémentaire de vrais modèles `.glb` naturels libres de droits compatibles (**CC0 / CC-BY uniquement**) pour les éléments du terrarium (branches, feuilles, substrat) avec crédits affichés dans l'espace Adultes (`/adultes`).
   - Ouverture complète au remplacement personnel : tout fichier `.glb` déposé ultérieurement (photogrammétrie ou Image-to-3D externe) dans `/public/media/models/` et déclaré dans `src/content/modelRegistry.ts` est chargé automatiquement sans modifier le code applicatif.
2. **Rendu PBR muséum & fluidité multi-supports (Three.js en *lazy-loading*) :**
   - `ACESFilmicToneMapping`, éclairage naturel doux par environnement lumineux généré en local (`PMREMGenerator`, zéro requête réseau externe), ombres douces (`PCFSoftShadowMap`), matériaux `MeshPhysicalMaterial` (verre du terrarium avec reflets subtils, légère translucidité foliaire, zéro couleur plate).
   - Chargeur `GLTFLoader` (et `DRACOLoader` local dans `/public/` si compression Draco utilisée) 100 % hors-ligne PWA, chargé en *lazy-loading* pour préserver la vitesse de démarrage, avec repli 2D propre si WebGL est indisponible.
3. **Deux expériences 3D interactives (souris/molette PC Windows + 1 doigt/pincement tablette et mobile + clavier) :**
   - **Terrarium virtuel 3D réaliste** (Jalon 7) : vivarium verre et bois naturel, rameaux réalistes, caméra orbitale fluide à 360°, zoom macro, balancement mimétique naturel et changement de stades.
   - **Visionneuse anatomique 3D / Laboratoire d'observation** (Jalon 6) : observation à 360° (notamment de profil pour montrer la finesse foliaire) avec repères anatomiques discrets cliquables reliés aux voix MP3.

---

## 8. CARNET DE NATURALISTE & DIPLÔME IMPRIMABLE

- Missions réalisées, découvertes scientifiques, connaissances acquises, illustrations à collectionner, progression générale sans classement compétitif.
- 6 badges pédagogiques : Œil de lynx, Champion du camouflage, Expert des six pattes, Explorateur des feuilles, Protecteur des insectes, Jeune entomologiste.
- Diplôme final personnalisé (prénom stocké localement uniquement) et imprimable en A4 : « Diplôme du jeune naturaliste – Les P'tits Camoufleurs ».

---

## 9. ESPACE ENSEIGNANTS & PARENTS

- Objectifs pédagogiques par mission et compétences travaillées (maternelle PS-GS au CE1).
- Propositions d'activités collectives et conseils pour prolonger les apprentissages dans la nature.
- Ressources imprimables A4 propres (`@media print`) : fiches pédagogiques, fiches d'observation, coloriages scientifiquement réalistes en trait fin (SVG), quiz imprimables avec corrigés.
- Lexique scientifique et rubrique Références scientifiques (MNHN, institutions entomologiques, bases taxonomiques reconnues, sans lien inventé).
- Mode Classe (TNI / vidéoprojecteur plein écran).
- Présentation de l'atelier physique « Mission Phasme » (Les P'tits Camoufleurs) avec section de contact éditable dans un fichier dédié (champs `[À compléter]`, zéro coordonnée/témoignage inventé).

---

## 10. EXIGENCES SCIENTIFIQUES, ACCESSIBILITÉ & TECHNIQUE

- **Science :** espèce de référence *Phyllium philippinicum* (vérifier la nomenclature actuelle ; distinguer caractéristiques générales des phasmes vs spécificités d'espèce ; morphologie exacte à 6 pattes sur le thorax et 2 antennes sur la tête).
- **Médias & Modèles 3D :** photographies libres haute définition optimisées en local dans `/public/media/photos/` et `/src/content/mediaRegistry.ts` (y compris spécimens détourés sans halo, portrait macro muséum de Mimo, planche dorsale macro et décors de feuillage) ; **règle stricte :** aucun dessin vectoriel simpliste d’animal ou de plante dans les écrans enfants — les illustrations vectorielles au trait sont réservées exclusivement aux futurs coloriages noir & blanc imprimables A4 de l’espace Adultes (ainsi qu’aux fines lignes de rappel superposées sur photographie et aux icônes UI standard) ; modèles 3D `.glb` organiques PBR générés depuis les photos (et remplaçables par vos propres `.glb`) dans `/public/media/models/` et `/src/content/modelRegistry.ts` ; voix françaises `.mp3` pré-générées dans `/public/media/audio/` et `/src/content/audioRegistry.ts`.
- **Accessibilité :** Web Speech API `fr-FR` en secours derrière les `.mp3` locaux, compatible Windows (Edge/Chrome/Firefox), Android et iOS (gestion `voiceschanged`), bouton Réécouter systématique, pictogrammes, contrastes WCAG AA, clavier complet, désactivation sons/animations, alternative clic/tap à tout glisser-déposer, repli 2D propre si WebGL indisponible.
- **Stack (100 % gratuit, zéro API payante) :** React 18+, TypeScript strict, Vite, Tailwind CSS, Three.js (`GLTFLoader`/`DRACOLoader`/`PMREMGenerator` en *lazy-loading* hors-ligne), `vite-plugin-pwa` (hors-ligne fiable + installable PC Windows/Tablette/Mobile, compatible futur empaquetage Capacitor/Tauri), `localStorage` versionné, Vitest + Testing Library.
- **Évolutivité :** séparation stricte entre le code moteur (`src/app`, `src/core`, `src/design-system`, `src/features`) et les contenus éditables (`src/content/config/`, `src/content/mediaRegistry.ts`, `src/content/modelRegistry.ts`, `src/content/audioRegistry.ts`, `src/content/modules/phyllium/`, `src/content/registry.ts`) afin d'ajouter plus tard d'autres espèces de phasmes, papillons, abeilles, fourmis, biodiversité, nouveaux jeux ou fiches sans reconstruire l'application.

---

## INSTRUCTION POUR CETTE PREMIÈRE ÉTAPE (Jalon 0)

1. Examine le dossier actuel du projet.
2. Enregistre l'intégralité de ce cahier des charges dans un fichier `SPECIFICATIONS.md` à la racine du projet.
3. Présente-moi ton plan d'architecture technique et ton découpage par jalons.
4. **Ne commence pas encore à écrire le code de l'application** : attends ma validation pour lancer le Jalon 1.

---

## ANNEXE A – Vérification taxonomique initiale (Jalon 0)

Vérification effectuée le 8 décembre 2026 sur des bases de référence publiques.

| Rang | Taxon |
|---|---|
| Ordre | Phasmatodea (désigné « Phasmida » dans le Phasmida Species File) |
| Famille | Phylliidae |
| Sous-famille | Phylliinae |
| Tribu | Phylliini |
| Genre | *Phyllium* Illiger, 1798 |
| Espèce | *Phyllium philippinicum* Hennemann, Conle, Gottardo & Bresseel, 2009 |

- **Statut :** nom valide (Phasmida Species File) et espèce acceptée dans le GBIF Backbone Taxonomy.
- **Description originale :** Hennemann F.H., Conle O.V., Gottardo M. & Bresseel J. (2009). *Zootaxa* 2322 : 1–83.
- **Holotype :** femelle, Luçon (Philippines), conservée à la Zoologische Staatssammlung München (ZSM).
- **Répartition :** endémique des Philippines.
- **Point d'attention :** la classification des Phylliidae a été largement révisée depuis 2021 (phylogénie moléculaire de Bank *et al.*, 2021 ; nombreux genres et espèces décrits depuis). L'application n'utilisera donc pas les anciens sous-genres et citera uniquement le rang genre + espèce + auteurs.
- **Règle éditoriale :** tout fait biologique chiffré (taille, nombre de mues, durées d'incubation, etc.) ne sera intégré qu'avec une source vérifiable consignée dans `src/content/modules/phyllium/references.ts`. À défaut, la formulation restera qualitative ou le fait sera omis.
