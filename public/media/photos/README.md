# Photographies locales (hors-ligne)

Ce dossier stocke les photographies optimisées en local (`.webp` ou `.jpg`) utilisées par l'application hors-ligne et pré-cachées automatiquement par le Service Worker.

Par défaut, **15 photographies vérifiées sous licences libres** (Domaine public, CC0, CC BY, CC BY-SA issues de Wikimedia Commons) sont déjà fournies et référencées dans `src/content/mediaRegistry.ts`.

## Remplacer facilement par vos propres photographies

1. **Préparez votre image** :
   - Format conseillé : `.webp` ou `.jpg` (ou `.png`).
   - Nom de fichier simple, en minuscules, sans accent ni espace : par exemple `ma-femelle-phyllium.jpg`.
   - Largeur conseillée : entre `800 px` et `1600 px` (poids cible < 250 Ko).

2. **Déposez le fichier** dans ce dossier (`public/media/photos/`).

3. **Reliez-le dans `src/content/mediaRegistry.ts`** :
   - Mettez à jour `photo: 'ma-femelle-phyllium.jpg'`, `credit`, `caption` et `photoMeta` (ou écrasez simplement le fichier `.webp` existant en conservant son nom, puis relancez `npm run build`).

## Repli automatique

Si une image venait à manquer ou à être supprimée, `MediaFrame` bascule automatiquement sur l'illustration SVG naturaliste correspondante sans aucune erreur.
