import type { IllustrationDefinition } from '@/core/content/types';
import { PHYLLIUM_ILLUSTRATIONS, type PhylliumIllustrationKey } from './modules/phyllium/illustrations';
import { PHYLLIUM_MODULE } from './modules/phyllium/module';

/**
 * Liste des modules thématiques actifs dans l'application.
 * Pour ajouter plus tard un module « Papillons » ou « Abeilles »,
 * créez son dossier dans `src/content/modules/` puis ajoutez-le ici.
 */
export const CONTENT_MODULES = [PHYLLIUM_MODULE] as const;

export const DEFAULT_MODULE = PHYLLIUM_MODULE;

export type AppIllustrationKey = PhylliumIllustrationKey;

const ALL_ILLUSTRATIONS: Record<string, IllustrationDefinition> = {
  ...PHYLLIUM_ILLUSTRATIONS,
};

export function getIllustration(key: string): IllustrationDefinition | undefined {
  return ALL_ILLUSTRATIONS[key];
}
