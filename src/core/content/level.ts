import type { Level, LeveledText } from './types';

/**
 * Renvoie le texte adapté au niveau demandé.
 * Si le niveau exact n'est pas renseigné, on prend le niveau inférieur le plus proche
 * (texte plus simple), puis à défaut le niveau supérieur le plus proche.
 */
export function pickForLevel(value: LeveledText, level: Level): string {
  if (typeof value === 'string') return value;
  const exact = value[level];
  if (exact !== undefined) return exact;
  for (let l = level - 1; l >= 1; l--) {
    const v = value[l as Level];
    if (v !== undefined) return v;
  }
  for (let l = level + 1; l <= 4; l++) {
    const v = value[l as Level];
    if (v !== undefined) return v;
  }
  return '';
}

/** Vrai si la valeur est un niveau valide (utile pour relire des données stockées). */
export function isLevel(value: unknown): value is Level {
  return value === 1 || value === 2 || value === 3 || value === 4;
}
