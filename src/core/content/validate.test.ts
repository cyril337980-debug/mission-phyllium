import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUDIO_REGISTRY } from '@/content/audioRegistry';
import { WORKSHOP_CONTACT } from '@/content/config/contact';
import { LEVEL_DEFINITIONS } from '@/content/config/levels';
import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import { PHYLLIUM_GAMES } from '@/content/modules/phyllium/games';
import {
  PHYLLIUM_DISCOVERIES,
  PHYLLIUM_MISSIONS,
} from '@/content/modules/phyllium/missions';
import { CONTENT_MODULES } from '@/content/registry';
import { defaultAutoReadForLevel } from '@/core/storage/appStore';
import { validateContentBundle } from './validate';

describe('validateContentBundle', () => {
  it('valide l’ensemble des contenus réels (niveaux, modules, médias, audio, missions, jeux, découvertes)', () => {
    const errors = validateContentBundle({
      levels: LEVEL_DEFINITIONS,
      modules: CONTENT_MODULES,
      mediaRegistry: MEDIA_REGISTRY,
      audioRegistry: AUDIO_REGISTRY,
      missions: PHYLLIUM_MISSIONS,
      games: PHYLLIUM_GAMES,
      discoveries: PHYLLIUM_DISCOVERIES,
      contact: WORKSHOP_CONTACT,
    });
    expect(errors).toEqual([]);
    expect(PHYLLIUM_MISSIONS).toHaveLength(8);
    expect(PHYLLIUM_GAMES).toHaveLength(12);
    expect(PHYLLIUM_DISCOVERIES).toHaveLength(8);
  });

  it('vérifie que toutes les photos et tous les MP3 déclarés existent physiquement hors-ligne', () => {
    const publicDir = resolve(process.cwd(), 'public');
    let photoCount = 0;
    for (const [id, entry] of Object.entries(MEDIA_REGISTRY)) {
      if (entry.photo !== null) {
        photoCount += 1;
        const filePath = resolve(publicDir, 'media/photos', entry.photo);
        expect(existsSync(filePath), `Photo manquante pour ${id}: ${filePath}`).toBe(true);
        expect(statSync(filePath).size).toBeGreaterThan(5000);
        expect(entry.photoMeta).toBeDefined();
      }
    }
    expect(photoCount).toBe(41);
    for (const [id, entry] of Object.entries(AUDIO_REGISTRY)) {
      expect(entry.file, `Audio manquant pour ${id}`).toMatch(/\.mp3$/);
      if (entry.file) {
        const audioPath = resolve(publicDir, 'media/audio', entry.file);
        expect(existsSync(audioPath), `Fichier MP3 manquant pour ${id}: ${audioPath}`).toBe(true);
        expect(statSync(audioPath).size).toBeGreaterThan(800);
      }
    }
  });

  it('vérifie que les réglages par défaut des niveaux correspondent à LEVEL_DEFINITIONS', () => {
    for (const lvl of LEVEL_DEFINITIONS) {
      expect(defaultAutoReadForLevel(lvl.id)).toBe(lvl.autoReadByDefault);
    }
  });

  it('détecte un média orphelin, un fichier audio invalide, une licence NC et une référence inconnue', () => {
    const errors = validateContentBundle({
      levels: LEVEL_DEFINITIONS,
      modules: [
        {
          ...CONTENT_MODULES[0],
          species: {
            ...CONTENT_MODULES[0].species,
            facts: [
              {
                scope: 'espece',
                text: 'Fait test',
                references: ['ref-inexistante'],
              },
            ],
          },
        },
      ],
      mediaRegistry: {
        ...MEDIA_REGISTRY,
        broken: {
          photo: null,
          illustration: 'svg-inexistant',
          alt: 'Test',
          credit: 'Test',
        },
        badLicense: {
          photo: 'phyllium-femelle.webp',
          illustration: 'phyllium-femelle',
          alt: 'Test',
          credit: 'Test',
          photoMeta: {
            scientificName: 'Phyllium philippinicum',
            author: 'Auteur test',
            license: 'CC BY-NC 4.0',
          },
        },
      },
      audioRegistry: {
        ...AUDIO_REGISTRY,
        badAudio: {
          file: '../interdit.exe',
          text: 'Texte test',
        },
      },
      missions: PHYLLIUM_MISSIONS,
      discoveries: PHYLLIUM_DISCOVERIES,
      contact: WORKSHOP_CONTACT,
    });

    expect(errors.some((e) => e.includes('ref-inexistante'))).toBe(true);
    expect(errors.some((e) => e.includes('svg-inexistant'))).toBe(true);
    expect(errors.some((e) => e.includes('interdit.exe'))).toBe(true);
    expect(errors.some((e) => e.includes('CC BY-NC 4.0'))).toBe(true);
  });
});
