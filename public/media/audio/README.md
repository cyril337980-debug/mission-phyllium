# Voix françaises hors-ligne (MP3)

Ce dossier contient les enregistrements vocaux `.mp3` générés automatiquement à partir de `src/content/audioRegistry.ts` avec des voix neurales françaises douces (`fr-FR-VivienneMultilingualNeural` pour Mimo, `fr-FR-DeniseNeural` pour le narrateur).

## Régénérer automatiquement les fichiers audio

À chaque ajout ou modification d'une consigne dans `src/content/audioRegistry.ts`, exécutez simplement :

```bash
npm run generate:audio
```

Le script ne régénère que les phrases nouvelles ou modifiées (ou toutes avec `npm run generate:audio -- --force`), vérifie que chaque `.mp3` est valide et les prépare pour le cache hors-ligne de la PWA (`npm run build`).

## Remplacer par une vraie voix humaine

Vous pouvez remplacer n'importe quel fichier `.mp3` par votre propre enregistrement en conservant le même nom de fichier dans ce dossier. L'application lira votre voix en priorité absolue sur PC, tablette et smartphone, et ne conservera la synthèse vocale du navigateur qu'en ultime secours.
