import { CARNET_BADGES } from '@/content/config/engine-speech';
import type { AppProgress } from '@/core/storage/appStore';

export type BadgeId = (typeof CARNET_BADGES)[number]['id'];

/**
 * Évalue de manière déterministe les badges débloqués à partir de la progression locale.
 */
export function evaluateUnlockedBadges(progress: AppProgress): BadgeId[] {
  const unlocked = new Set<BadgeId>();
  const { completedMissions, gamesPlayed, labObservations } = progress;

  const hasGame = (id: string) => (gamesPlayed[id] ?? 0) > 0;
  const hasMission = (id: string) => completedMissions.includes(id);

  // 1. Observateur de phyllies : Labo 3D (≥ 3 repères) ou mission/jeu d'anatomie
  if (
    labObservations.length >= 3 ||
    hasMission('m3-anatomie') ||
    hasGame('g12-laboratoire') ||
    hasGame('g4-anatomie')
  ) {
    unlocked.add('badge-observateur-phyllies');
  }

  // 2. Soigneur du vivarium : défi Terrarium 3D ou mission/jeu alimentation
  if (
    hasGame('terrarium-3d') ||
    hasMission('m5-alimentation') ||
    hasGame('g8-bon-repas')
  ) {
    unlocked.add('badge-soigneur-vivarium');
  }

  // 3. Expert du camouflage : missions camouflage ou jeux de repérage
  if (
    hasMission('m1-camouflage') ||
    hasMission('m6-camouflage') ||
    hasGame('g1-cherche-trouve') ||
    hasGame('g11-intrus')
  ) {
    unlocked.add('badge-expert-camouflage');
  }

  // 4. Maître du cycle de vie : mission cycle de vie, jeu séquence ou Vrai/Faux
  if (
    hasMission('m4-cycle-vie') ||
    hasGame('g6-cycle-vie') ||
    hasGame('g10-vrai-faux')
  ) {
    unlocked.add('badge-maitre-cycle-vie');
  }

  // 5. Naturaliste accompli : les 4 premiers badges ou parcours complet avancé
  const firstFourUnlocked =
    unlocked.has('badge-observateur-phyllies') &&
    unlocked.has('badge-soigneur-vivarium') &&
    unlocked.has('badge-expert-camouflage') &&
    unlocked.has('badge-maitre-cycle-vie');

  if (
    firstFourUnlocked ||
    (completedMissions.length >= 4 && Object.keys(gamesPlayed).length >= 3)
  ) {
    unlocked.add('badge-naturaliste-accompli');
  }

  return CARNET_BADGES.map((b) => b.id).filter((id) => unlocked.has(id));
}
