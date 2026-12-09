import { defineLevels } from '@/core/content/define';
import type { Level } from '@/core/content/types';

/**
 * Définition des 4 niveaux pédagogiques (de la Petite Section au CE1+).
 * Le choix du niveau adapte automatiquement les textes, la lecture vocale
 * et la taille des zones tactiles.
 */
export const LEVEL_DEFINITIONS = defineLevels([
  {
    id: 1,
    name: 'Petit observateur',
    ages: '3-4 ans',
    school: 'PS-MS',
    description:
      'Phrases très courtes, lecture vocale automatique et grands boutons faciles à toucher.',
    pictogram: 'bourgeon',
    autoReadByDefault: true,
    minTargetPx: 56,
  },
  {
    id: 2,
    name: 'Explorateur',
    ages: '5-6 ans',
    school: 'GS',
    description:
      'Découverte des 6 pattes, des 2 antennes, des parties du corps et du monde des insectes.',
    pictogram: 'pousse',
    autoReadByDefault: true,
    minTargetPx: 48,
  },
  {
    id: 3,
    name: 'Jeune naturaliste',
    ages: '6-7 ans',
    school: 'CP',
    description:
      'Cycle de vie, alimentation, différences entre mâle et femelle et secrets du camouflage.',
    pictogram: 'feuille',
    autoReadByDefault: false,
    minTargetPx: 48,
  },
  {
    id: 4,
    name: 'Apprenti entomologiste',
    ages: '7-8 ans et +',
    school: 'CE1+',
    description:
      'Mimétisme, adaptation au milieu, croissance par mues, biodiversité et vocabulaire scientifique.',
    pictogram: 'rameau',
    autoReadByDefault: false,
    minTargetPx: 48,
  },
] as const);

export const LEVELS_BY_ID = Object.fromEntries(
  LEVEL_DEFINITIONS.map((lvl) => [lvl.id, lvl]),
) as Record<Level, (typeof LEVEL_DEFINITIONS)[number]>;
