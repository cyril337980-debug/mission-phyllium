import { GAME_1 } from './g1-cherche-trouve';
import { GAME_2 } from './g2-memory';
import { GAME_3 } from './g3-puzzle';
import { GAME_4 } from './g4-anatomie';
import { GAME_5 } from './g5-six-pattes';
import { GAME_6 } from './g6-cycle-vie';
import { GAME_7 } from './g7-qui-suis-je';
import { GAME_8 } from './g8-bon-repas';
import { GAME_9 } from './g9-differences';
import { GAME_10 } from './g10-vrai-faux';
import { GAME_11 } from './g11-intrus';
import { GAME_12 } from './g12-laboratoire';

export const PHYLLIUM_GAMES = [
  GAME_1,
  GAME_2,
  GAME_3,
  GAME_4,
  GAME_5,
  GAME_6,
  GAME_7,
  GAME_8,
  GAME_9,
  GAME_10,
  GAME_11,
  GAME_12,
] as const;

export const UPCOMING_3D_ROADMAP = [
  {
    id: 'jalon-6b',
    badge: 'Prochainement · Jalon 6B',
    title: 'Visionneuse anatomique 3D PBR (360°)',
    note: 'Observation libre en 3D photoréaliste (profil fin foliaire, relief dorsal et repères interactifs issus de nos photographies).',
  },
  {
    id: 'jalon-7',
    badge: 'Ensuite · Jalon 7',
    title: 'Terrarium virtuel 3D PBR interactif',
    note: 'Vivarium en verre et bois naturel avec rameaux réalistes, stades de développement cliquables, zoom macro et balancement mimétique.',
  },
] as const;

export function getGameById(id: string | undefined) {
  return PHYLLIUM_GAMES.find((g) => g.id === id);
}
