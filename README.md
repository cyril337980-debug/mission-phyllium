# Mission Phyllium – Dans le secret des feuilles

Application éducative multi-supports (PC Windows, tablette, smartphone et tableau numérique interactif) du projet **Les P'tits Camoufleurs**, pour découvrir les insectes et le phasme feuille (*Phyllium philippinicum*) de 3 à 8 ans (PS maternelle au CE1+).

- **Hors-ligne complet (PWA)** : une fois chargée, l'application fonctionne sans connexion Internet et peut s'installer en fenêtre dédiée sur PC Windows 10/11 (Edge/Chrome), tablette et smartphone.
- **Zéro collecte de données** : aucun compte enfant, aucun traceur, aucune publicité, aucun achat intégré, aucun chronomètre ni système de vies.

---

## Commandes du projet

```bash
npm install          # Installer les dépendances
npm run dev          # Lancer le serveur de développement local
npm run build        # Vérifier TypeScript + construire la version de production (dist/)
npm test             # Exécuter les tests automatisés (Vitest + Testing Library + axe-core)
npm run lint         # Vérifier le style de code et les frontières d'architecture
npm run icons        # Régénérer les icônes PWA PNG dans public/icons/
npm run screenshots  # Capturer et contrôler les 5 formats d'écran + Mode Classe
```

---

## Guide simple pour modifier les contenus (sans toucher au code moteur)

Tous les textes, médias et coordonnées sont centralisés et protégés par vérification automatique lors de `npm run build` :

1. **Modifier l'identité, les niveaux ou les textes d'accueil :**
   - `src/content/config/app.ts` : marque, nom, titre d'accueil, engagements éthiques.
   - `src/content/config/levels.ts` : noms, tranches d'âge et descriptions des 4 niveaux.
   - `src/content/config/ui-texts.ts` : textes de navigation, introductions adaptées par niveau.
   - `src/content/config/settings.ts` : libellés des réglages.

2. **Renseigner vos coordonnées d'atelier (« Mission Phasme ») :**
   - Ouvrez `src/content/config/contact.ts` et remplacez les champs `[À compléter]` par vos informations réelles.

3. **Ajouter vos propres photographies :**
   - Déposez vos images (`.jpg`, `.webp` ou `.png`, sans espace ni accent dans le nom de fichier) dans `public/media/photos/`.
   - Indiquez le nom du fichier dans `src/content/mediaRegistry.ts` à la place de `photo: null`.
   - En cas d'absence de photo, l'application affiche automatiquement l'illustration SVG naturaliste de repli.

4. **Ajouter des voix enregistrées (voix humaine ou voix neurale) :**
   - Déposez vos fichiers `.mp3` ou `.ogg` (nom simple en minuscules, sans espace ni accent) dans `public/media/audio/`.
   - Indiquez le nom du fichier dans `src/content/audioRegistry.ts` à la place de `file: null`.
   - Si le fichier existe, il est joué **en priorité** (et pré-chargé pour le mode hors-ligne). S'il vaut `null` ou est absent, l'application bascule automatiquement vers la meilleure voix française de l'appareil.

5. **Consulter ou compléter la fiche scientifique et les messages de Mimo :**
   - `src/content/modules/phyllium/species.ts`, `src/content/modules/phyllium/references.ts` et `src/content/config/mimo.ts`.

---

## Installation hors-ligne (PWA)

- **PC Windows 10/11 (Edge ou Chrome) :** ouvrez l'application, puis cliquez sur l'icône « Installer l'application » dans la barre d'adresse (ou passez par Réglages → Installer l'application) pour l'ouvrir dans sa propre fenêtre hors-ligne.
- **Tablette / Smartphone Android (Chrome) :** menu ⋮ → *Installer l'application* ou *Ajouter à l'écran d'accueil*.
- **iPad / iPhone (Safari) :** bouton *Partager* → *Sur l'écran d'accueil*.
