/**
 * Types du modèle de contenu.
 *
 * Ces types sont le « contrat » entre le moteur de l'application (src/app, src/core,
 * src/design-system, src/features) et les contenus éditables (src/content).
 * Une erreur de saisie dans un fichier de contenu est signalée par `npm run build`.
 */
import type { ComponentType, SVGProps } from 'react';

/** Les 4 niveaux pédagogiques. */
export type Level = 1 | 2 | 3 | 4;
export const LEVELS: readonly Level[] = [1, 2, 3, 4] as const;

/**
 * Un texte qui peut varier selon le niveau.
 * - soit une simple chaîne (identique pour tous les niveaux) ;
 * - soit un objet `{ 1: '…', 2: '…', 3: '…', 4: '…' }` où certains niveaux peuvent être omis :
 *   le niveau le plus proche (d'abord inférieur, puis supérieur) est alors utilisé.
 */
export type LeveledText = string | Partial<Record<Level, string>>;

/** Pictogrammes disponibles pour représenter les niveaux. */
export type LevelPictogram = 'bourgeon' | 'pousse' | 'feuille' | 'rameau';

export interface LevelDefinition {
  id: Level;
  /** Nom affiché, ex. « Petit observateur ». */
  name: string;
  /** Tranche d'âge, ex. « 3-4 ans ». */
  ages: string;
  /** Classes concernées, ex. « PS-MS ». */
  school: string;
  /** Courte description destinée aux adultes. */
  description: string;
  pictogram: LevelPictogram;
  /** Lecture vocale automatique des consignes par défaut. */
  autoReadByDefault: boolean;
  /** Taille minimale des zones tactiles en pixels CSS (48 minimum, 56 pour les 3-4 ans). */
  minTargetPx: 48 | 56 | 64;
}

/** Composant d'illustration SVG naturaliste. */
export type IllustrationComponent = ComponentType<SVGProps<SVGSVGElement> & { title?: string }>;

export interface IllustrationDefinition {
  component: IllustrationComponent;
  /** Proportions largeur / hauteur du dessin, pour réserver la place avant affichage. */
  aspectRatio: number;
}

/** Métadonnées de traçabilité scientifique et de licence d'une photographie. */
export interface MediaPhotoMetadata {
  /** Nom scientifique exact du sujet photographié (ex. Phyllium philippinicum). */
  scientificName: string;
  /** Auteur ou autrice crédité(e). */
  author: string;
  /** Licence libre vérifiée (Domaine public, CC0, CC BY, CC BY-SA). */
  license: string;
  /** URL source de référence (Wikimedia Commons / iNaturalist), facultative pour vos photos perso. */
  sourceUrl?: string;
  /** Plateforme source (ex. Wikimedia Commons) ou collection personnelle. */
  sourceName?: string;
}

/** Une entrée du registre des médias : photo libre ou personnelle + illustration de repli. */
export interface MediaEntry<IllustrationKey extends string = string> {
  /**
   * Nom du fichier photo déposé dans `public/media/photos/` (ex. 'phyllium-femelle.webp'),
   * ou `null` pour utiliser directement l'illustration SVG.
   */
  photo: string | null;
  /** Illustration SVG affichée si la photo est absente ou ne peut pas être chargée. */
  illustration: IllustrationKey;
  /** Description de l'image pour les personnes qui ne la voient pas (obligatoire). */
  alt: string;
  /** Crédit photo affiché discrètement sous la planche. */
  credit: string;
  /** Légende facultative. */
  caption?: string;
  /** Métadonnées complètes de licence et d'identification taxonomique (recommandé pour chaque photo). */
  photoMeta?: MediaPhotoMetadata;
}

/**
 * Une entrée du registre audio : fichier local facultatif (.mp3 / .ogg) dans `public/media/audio/`
 * avec bascule automatique sur la synthèse vocale `fr-FR` s'il est absent.
 */
export interface AudioEntry {
  /** Nom du fichier audio déposé dans `public/media/audio/` (ex. `mimo-accueil-1.mp3`), ou `null`. */
  file: string | null;
  /** Texte lu en secours par la synthèse vocale si le fichier est absent. */
  text: string;
  /** Voix attendue pour faciliter l'enregistrement humain ou neural. */
  speaker?: 'mimo' | 'narrateur';
  /** Indication éditoriale facultative (ex. ton ou scène concernée). */
  note?: string;
}

/** Une source scientifique vérifiable. */
export interface ScientificReference {
  id: string;
  /** Auteurs ou institution. */
  authors: string;
  year?: number;
  title: string;
  /** Revue, base de données ou éditeur. */
  source: string;
  /** Adresse web vérifiée (https). */
  url: string;
  /** Identifiant DOI, le cas échéant. */
  doi?: string;
  /** Date de la dernière vérification du lien (AAAA-MM-JJ). */
  checkedOn: string;
}

/** Portée d'un fait scientifique : général, propre aux phasmes feuilles, ou propre à l'espèce. */
export type FactScope = 'phasmes' | 'phasmes-feuilles' | 'espece';

export interface SpeciesFact {
  scope: FactScope;
  text: string;
  /** Identifiants des références qui appuient ce fait. */
  references: string[];
}

export interface TaxonRank {
  rank: string;
  name: string;
  /** Afficher en italique (genre et espèce). */
  italic?: boolean;
}

export interface SpeciesDefinition {
  scientificName: string;
  authority: string;
  commonName: string;
  classification: TaxonRank[];
  distribution: string;
  facts: SpeciesFact[];
}

/** Un module thématique (une espèce, un groupe d'animaux, un thème de biodiversité…). */
export interface ContentModule<IllustrationKey extends string = string> {
  id: string;
  title: string;
  species: SpeciesDefinition;
  references: ScientificReference[];
  illustrations: Record<IllustrationKey, IllustrationDefinition>;
}

/** Une découverte scientifique débloquée dans le carnet après une mission. */
export interface DiscoveryDefinition {
  id: string;
  missionId: string;
  title: string;
  summary: LeveledText;
  illustration: string;
}

export interface HiddenSpotConfig {
  id: string;
  xPct: number;
  yPct: number;
  rotateDeg: number;
  variant?: 'female' | 'nymph' | 'male';
  scale?: number;
  hintLabel: string;
}

export interface HiddenSceneConfig {
  id: string;
  title: string;
  backdrop: 'bramble' | 'oak' | 'canopy' | 'forest-edge';
  spots: readonly HiddenSpotConfig[];
}

export interface HiddenObjectConfig {
  scenes: readonly HiddenSceneConfig[];
  perLevel: Record<
    Level,
    {
      sceneCount: number;
      insectsPerScene: number;
      blendOpacity: number;
    }
  >;
}

export interface SortingAnimalItem {
  id: string;
  name: string;
  mediaId: string;
  isInsect: boolean;
  legsLabel: string;
  antennaeLabel: string;
  bodyPartsLabel: string;
  groupName: string;
  hint: LeveledText;
  explanation: LeveledText;
}

export interface SortingConfig {
  items: readonly SortingAnimalItem[];
  ruleReminder: LeveledText;
  perLevel: Record<
    Level,
    {
      itemIds: readonly string[];
      sampleCount?: number;
      showClues: boolean;
      requireGroupDetail?: boolean;
    }
  >;
}

export interface AnatomyPartConfig {
  id: string;
  label: string;
  shortHint: LeveledText;
  explanation: LeveledText;
  xPct: number;
  yPct: number;
  zoneSide: 'left' | 'right';
}

export interface AnatomyConfig {
  parts: readonly AnatomyPartConfig[];
  perLevel: Record<
    Level,
    {
      partIds: readonly string[];
    }
  >;
}

export interface LifeCycleStageConfig {
  id: string;
  order: number;
  title: string;
  mediaId: string;
  summary: LeveledText;
  detail: LeveledText;
}

export interface LifeCycleConfig {
  stages: readonly LifeCycleStageConfig[];
  moltNote: LeveledText;
  level4Question: {
    prompt: string;
    choices: readonly {
      id: string;
      label: string;
      correct: boolean;
      feedback: string;
    }[];
  };
  perLevel: Record<
    Level,
    {
      stageIds: readonly string[];
      askMoltQuestion: boolean;
    }
  >;
}

export interface ChoiceOptionConfig {
  id: string;
  label: string;
  mediaId: string;
  isCorrect: boolean;
  feedback: LeveledText;
  hintLabel?: string;
}

export interface ChoiceRoundConfig {
  id: string;
  prompt: LeveledText;
  promptAudioId?: string;
  hint: LeveledText;
  scientificNote: LeveledText;
  options: readonly ChoiceOptionConfig[];
  optionIdsPerLevel?: Record<Level, readonly string[]>;
}

export interface CamouflageSecretConfig {
  id: string;
  title: string;
  badge: string;
  summary: LeveledText;
  audioId?: string;
}

export interface ChoiceExplorerConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  swayButtonLabel: string;
  swayCaption: LeveledText;
  swayAudioId: string;
  startButtonLabel: string;
  secrets: readonly CamouflageSecretConfig[];
  secretIdsPerLevel: Record<Level, readonly string[]>;
}

export interface ChoiceConfig {
  ruleReminder: LeveledText;
  ruleAudioId: string;
  overlayInsect?: boolean;
  shuffleRounds?: boolean;
  sampleRoundCount?: Record<Level, number>;
  explorer?: ChoiceExplorerConfig;
  rounds: readonly ChoiceRoundConfig[];
  perLevel: Record<
    Level,
    {
      roundIds: readonly string[];
    }
  >;
}

export interface CompareTraitConfig {
  id: string;
  label: string;
  summary: LeveledText;
  femaleDetail: LeveledText;
  maleDetail: LeveledText;
  audioId?: string;
}

export interface CompareChallengeChoice {
  id: string;
  label: string;
  mediaId?: string;
  isCorrect: boolean;
  feedback: LeveledText;
}

export interface CompareChallengeConfig {
  id: string;
  traitId: string;
  prompt: LeveledText;
  promptAudioId?: string;
  hint: LeveledText;
  choices: readonly CompareChallengeChoice[];
}

export interface CompareConfig {
  femaleLabel: string;
  femaleMediaId: string;
  maleLabel: string;
  maleMediaId: string;
  shuffleChallenges?: boolean;
  exploreInstruction: LeveledText;
  exploreInstructionAudioId: string;
  speciesVariationNote: LeveledText;
  speciesVariationAudioId: string;
  traits: readonly CompareTraitConfig[];
  challenges: readonly CompareChallengeConfig[];
  perLevel: Record<
    Level,
    {
      traitIds: readonly string[];
      challengeIds: readonly string[];
    }
  >;
}

export interface ScenarioOptionConfig {
  id: string;
  label: string;
  isRespectful: boolean;
  feedback: LeveledText;
}

export interface ScenarioSituationConfig {
  id: string;
  title: string;
  badge: string;
  mediaId: string;
  situation: LeveledText;
  promptAudioId?: string;
  hint: LeveledText;
  takeaway: LeveledText;
  options: readonly ScenarioOptionConfig[];
  optionIdsPerLevel?: Record<Level, readonly string[]>;
}

export interface ScenarioConfig {
  ruleReminder: LeveledText;
  ruleAudioId: string;
  situations: readonly ScenarioSituationConfig[];
  perLevel: Record<
    Level,
    {
      situationIds: readonly string[];
    }
  >;
}

export type MissionActivityPayload =
  | { engine: 'hidden-object'; config: HiddenObjectConfig }
  | { engine: 'sorting'; config: SortingConfig }
  | { engine: 'anatomy'; config: AnatomyConfig }
  | { engine: 'life-cycle'; config: LifeCycleConfig }
  | { engine: 'choice'; config: ChoiceConfig }
  | { engine: 'compare'; config: CompareConfig }
  | { engine: 'scenario'; config: ScenarioConfig };

export type MissionDefinition = {
  id: string;
  number: number;
  title: string;
  shortGoal: LeveledText;
  intro: LeveledText;
  conclusion: LeveledText;
  introAudioId: string;
  conclusionAudioId: string;
  mediaId: string;
  discoveries: readonly string[];
} & MissionActivityPayload;

export interface MemoryCardItem {
  id: string;
  label: string;
  mediaId: string;
  fact: LeveledText;
}

export interface MemoryConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  items: readonly MemoryCardItem[];
  perLevel: Record<
    Level,
    {
      pairCount: number;
    }
  >;
}

export interface PuzzleSubjectConfig {
  id: string;
  title: string;
  mediaId: string;
  fact: LeveledText;
}

export interface PuzzleConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  subjects: readonly PuzzleSubjectConfig[];
  perLevel: Record<
    Level,
    {
      cols: number;
      rows: number;
      showGhostGuide: boolean;
    }
  >;
}

export interface RiddleAnimalConfig {
  id: string;
  label: string;
  mediaId: string;
  clues: readonly [LeveledText, LeveledText, LeveledText];
  revealNote: LeveledText;
}

export interface RiddleConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  animals: readonly RiddleAnimalConfig[];
  perLevel: Record<
    Level,
    {
      roundCount: number;
      choiceCount: number;
      initialCluesVisible: number;
    }
  >;
}

export interface TrueFalseItemConfig {
  id: string;
  mediaId: string;
  isTrue: boolean;
  minLevel: Level;
  statement: LeveledText;
  hint: LeveledText;
  explanation: LeveledText;
}

export interface TrueFalseConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  items: readonly TrueFalseItemConfig[];
  perLevel: Record<
    Level,
    {
      count: number;
    }
  >;
}

export interface OddOneOutOptionConfig {
  id: string;
  label: string;
  mediaId: string;
  isIntruder: boolean;
  feedback: LeveledText;
}

export interface OddOneOutGroupConfig {
  id: string;
  prompt: LeveledText;
  hint: LeveledText;
  scientificNote: LeveledText;
  minLevel: Level;
  options: readonly OddOneOutOptionConfig[];
}

export interface OddOneOutConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  groups: readonly OddOneOutGroupConfig[];
  perLevel: Record<
    Level,
    {
      roundCount: number;
      optionsPerRound: number;
    }
  >;
}

export interface ModelAnchor {
  u: number;
  v: number;
}

export interface ModelEntry<MediaKey extends string = string> {
  /** Fichier dans `public/media/models/`. */
  file: string;
  /** Nom court affiché sur le sélecteur de stade/sexe. */
  label: string;
  /** Nom scientifique affiché sous le modèle. */
  scientificName: string;
  /** Photo locale utilisée en repli 2D (WebGL indisponible) et source des textures. */
  fallbackMediaId: MediaKey;
  /** Ratio largeur/hauteur de la photo de repli 2D (pour positionner les repères). */
  fallbackAspect: number;
  /** Matériau foliaire légèrement translucide (phasmes) ou minéral/chorion (œuf). */
  foliage: boolean;
  /** Repères anatomiques cliquables (coordonnées dorsales normalisées). */
  anchors: Record<string, ModelAnchor>;
  /** Provenance du modèle (affichée dans l'espace Adultes). */
  credit: {
    method: string;
    photoAuthor: string;
    photoLicense: string;
    photoSource: string;
    photoSourceUrl?: string;
  };
}

export type Viewer3DAnglePreset = 'dorsal' | 'trois-quarts' | 'profil' | 'ventral';

export interface Lab3DHotspotConfig {
  id: string;
  anchorKey: string;
  label: string;
  focusAngle?: Viewer3DAnglePreset;
  observation: LeveledText;
}

export interface Lab3DSpecimenConfig {
  modelId: string;
  summary: LeveledText;
  hotspots: readonly Lab3DHotspotConfig[];
}

export interface MagnifierHotspotConfig {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  observation: LeveledText;
  audioId?: string;
}

export interface MagnifierSpecimenConfig {
  id: string;
  title: string;
  subtitle: string;
  mediaId: string;
  aspectClass: string;
  aspectRatio: number;
  hotspots: readonly MagnifierHotspotConfig[];
}

export interface MagnifierLabConfig {
  instruction: LeveledText;
  instructionAudioId: string;
  viewer3dInstruction: LeveledText;
  viewer3dInstructionAudioId: string;
  models3d: readonly Lab3DSpecimenConfig[];
  specimens: readonly MagnifierSpecimenConfig[];
  perLevel: Record<
    Level,
    {
      requiredDiscoveries: number;
      defaultZoom: 2 | 3 | 4;
    }
  >;
}

export type GameActivityPayload =
  | { engine: 'hidden-object'; config: HiddenObjectConfig }
  | { engine: 'memory'; config: MemoryConfig }
  | { engine: 'puzzle'; config: PuzzleConfig }
  | { engine: 'anatomy'; config: AnatomyConfig }
  | { engine: 'sorting'; config: SortingConfig }
  | { engine: 'life-cycle'; config: LifeCycleConfig }
  | { engine: 'riddle'; config: RiddleConfig }
  | { engine: 'choice'; config: ChoiceConfig }
  | { engine: 'compare'; config: CompareConfig }
  | { engine: 'true-false'; config: TrueFalseConfig }
  | { engine: 'odd-one-out'; config: OddOneOutConfig }
  | { engine: 'magnifier'; config: MagnifierLabConfig };

export type GameDefinition = {
  id: string;
  number: number;
  title: string;
  shortGoal: LeveledText;
  intro: LeveledText;
  completionMessage: LeveledText;
  introAudioId: string;
  completionAudioId: string;
  mediaId: string;
} & GameActivityPayload;

