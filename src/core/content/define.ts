/**
 * Fonctions « define… » utilisées dans les fichiers de contenu.
 * Elles ne transforment rien : elles servent uniquement à faire vérifier le contenu
 * par TypeScript au moment de `npm run build`, avec des messages d'erreur précis.
 */
import type {
  AudioEntry,
  ContentModule,
  DiscoveryDefinition,
  GameDefinition,
  IllustrationDefinition,
  LevelDefinition,
  MediaEntry,
  MissionDefinition,
  ScientificReference,
  SpeciesDefinition,
} from './types';

export function defineLevels(levels: readonly [LevelDefinition, LevelDefinition, LevelDefinition, LevelDefinition]) {
  return levels;
}

export function defineIllustrations<K extends string>(catalog: Record<K, IllustrationDefinition>) {
  return catalog;
}

export function defineMediaRegistry<IllustrationKey extends string, Id extends string>(
  entries: Record<Id, MediaEntry<IllustrationKey>>,
) {
  return entries;
}

export function defineAudioRegistry<Id extends string>(entries: Record<Id, AudioEntry>) {
  return entries;
}

export function defineReferences<const T extends readonly ScientificReference[]>(refs: T) {
  return refs;
}

export function defineSpecies(species: SpeciesDefinition) {
  return species;
}

export function defineModule<K extends string>(module: ContentModule<K>) {
  return module;
}

export function defineMission(mission: MissionDefinition) {
  return mission;
}

export function defineGame(game: GameDefinition) {
  return game;
}

export function defineDiscoveries<const T extends readonly DiscoveryDefinition[]>(discoveries: T) {
  return discoveries;
}
