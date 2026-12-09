import { pickForLevel } from '@/core/content/level';
import {
  type GameActivityPayload,
  type Level,
  type LeveledText,
  type MissionActivityPayload,
} from '@/core/content/types';
import {
  computeSpeechHash,
  normalizeSpeechText,
  stripStepPrefix,
} from '@/core/speech/normalizeSpeechText';
import { AUDIO_REGISTRY } from './audioRegistry';
import { APP_IDENTITY } from './config/app';
import {
  CARNET_BADGES,
  ENGINE_SPEECH,
  buildRiddleCorrectPrefix,
  buildRiddleWrongPrefix,
  buildSortingRetryText,
} from './config/engine-speech';
import { MIMO_MESSAGES } from './config/mimo';
import { SETTINGS_LABELS } from './config/settings';
import { GAMES_HUB_INTRO, HOME_TEXTS, MISSIONS_HUB_INTRO } from './config/ui-texts';
import { MODEL_REGISTRY, type ModelId } from './modelRegistry';
import { PHYLLIUM_GAMES } from './modules/phyllium/games';
import { PHYLLIUM_DISCOVERIES, PHYLLIUM_MISSIONS } from './modules/phyllium/missions';
import {
  TERRARIUM_CARE_SPEECH,
  TERRARIUM_ENTITIES,
  TERRARIUM_INTRO,
  TERRARIUM_LIFECYCLE_PHASES,
  TERRARIUM_MODE_LABELS,
} from './modules/phyllium/terrarium';

const ALL_LEVELS: readonly Level[] = [1, 2, 3, 4];

export interface SpeechClipEntry {
  file: string;
  text: string;
  normalizedText: string;
  source: string;
}

function buildSpeechCatalog() {
  const entries: SpeechClipEntry[] = [];
  const byNormalized = new Map<string, string>();
  const seenFiles = new Set<string>();

  const registerText = (text: string, source: string, preferredFile?: string | null) => {
    const clean = text.trim();
    const normalizedText = normalizeSpeechText(clean);
    if (!normalizedText) return;

    const existing = byNormalized.get(normalizedText);
    if (existing) return;

    let file = preferredFile ?? `clip-${computeSpeechHash(normalizedText)}.mp3`;
    if (seenFiles.has(file)) {
      file = `clip-${computeSpeechHash(normalizedText)}.mp3`;
    }
    seenFiles.add(file);
    byNormalized.set(normalizedText, file);
    entries.push({ file, text: clean, normalizedText, source });
  };

  const registerLeveled = (lt: LeveledText, source: string) => {
    for (const lvl of ALL_LEVELS) {
      registerText(pickForLevel(lt, lvl), `${source}[L${lvl}]`);
    }
  };

  const registerActivityPayload = (
    payload: MissionActivityPayload | GameActivityPayload,
    sourcePrefix: string,
  ) => {
    switch (payload.engine) {
      case 'hidden-object': {
        for (const scene of payload.config.scenes) {
          registerText(scene.title, `${sourcePrefix}.scene(${scene.id}).title`);
          for (const spot of scene.spots) {
            registerText(spot.hintLabel, `${sourcePrefix}.spot(${spot.id}).hintLabel`);
          }
        }
        break;
      }
      case 'sorting': {
        registerLeveled(payload.config.ruleReminder, `${sourcePrefix}.ruleReminder`);
        for (const item of payload.config.items) {
          registerLeveled(item.explanation, `${sourcePrefix}.item(${item.id}).explanation`);
          registerText(item.groupName, `${sourcePrefix}.item(${item.id}).groupName`);
          registerLeveled(item.hint, `${sourcePrefix}.item(${item.id}).hint`);
          registerText(
            buildSortingRetryText(item.name),
            `${sourcePrefix}.item(${item.id}).retryText`,
          );
        }
        break;
      }
      case 'anatomy': {
        for (const part of payload.config.parts) {
          registerText(part.label, `${sourcePrefix}.part(${part.id}).label`);
          registerLeveled(part.explanation, `${sourcePrefix}.part(${part.id}).explanation`);
          registerLeveled(part.shortHint, `${sourcePrefix}.part(${part.id}).shortHint`);
        }
        break;
      }
      case 'life-cycle': {
        registerLeveled(payload.config.moltNote, `${sourcePrefix}.moltNote`);
        for (const stage of payload.config.stages) {
          registerText(stripStepPrefix(stage.title), `${sourcePrefix}.stage(${stage.id}).title`);
          registerLeveled(stage.summary, `${sourcePrefix}.stage(${stage.id}).summary`);
          registerLeveled(stage.detail, `${sourcePrefix}.stage(${stage.id}).detail`);
        }
        registerText(payload.config.level4Question.prompt, `${sourcePrefix}.level4Question.prompt`);
        for (const ch of payload.config.level4Question.choices) {
          registerText(ch.label, `${sourcePrefix}.level4Question.choice(${ch.id}).label`);
          registerText(ch.feedback, `${sourcePrefix}.level4Question.choice(${ch.id}).feedback`);
        }
        break;
      }
      case 'choice': {
        registerLeveled(payload.config.ruleReminder, `${sourcePrefix}.ruleReminder`);
        if (payload.config.explorer) {
          const ex = payload.config.explorer;
          registerLeveled(ex.instruction, `${sourcePrefix}.explorer.instruction`);
          registerLeveled(ex.swayCaption, `${sourcePrefix}.explorer.swayCaption`);
          for (const sec of ex.secrets) {
            registerText(sec.title, `${sourcePrefix}.explorer.secret(${sec.id}).title`);
            registerLeveled(sec.summary, `${sourcePrefix}.explorer.secret(${sec.id}).summary`);
          }
        }
        for (const round of payload.config.rounds) {
          registerLeveled(round.prompt, `${sourcePrefix}.round(${round.id}).prompt`);
          registerLeveled(round.hint, `${sourcePrefix}.round(${round.id}).hint`);
          registerLeveled(round.scientificNote, `${sourcePrefix}.round(${round.id}).scientificNote`);
          for (const opt of round.options) {
            registerLeveled(opt.feedback, `${sourcePrefix}.round(${round.id}).opt(${opt.id})`);
          }
        }
        break;
      }
      case 'compare': {
        registerLeveled(payload.config.exploreInstruction, `${sourcePrefix}.exploreInstruction`);
        registerLeveled(payload.config.speciesVariationNote, `${sourcePrefix}.speciesVariationNote`);
        for (const trait of payload.config.traits) {
          registerText(trait.label, `${sourcePrefix}.trait(${trait.id}).label`);
          registerLeveled(trait.summary, `${sourcePrefix}.trait(${trait.id}).summary`);
        }
        for (const ch of payload.config.challenges) {
          registerLeveled(ch.prompt, `${sourcePrefix}.challenge(${ch.id}).prompt`);
          registerLeveled(ch.hint, `${sourcePrefix}.challenge(${ch.id}).hint`);
          for (const opt of ch.choices) {
            registerLeveled(opt.feedback, `${sourcePrefix}.challenge(${ch.id}).choice(${opt.id})`);
          }
        }
        break;
      }
      case 'scenario': {
        registerLeveled(payload.config.ruleReminder, `${sourcePrefix}.ruleReminder`);
        for (const sit of payload.config.situations) {
          registerText(sit.title, `${sourcePrefix}.sit(${sit.id}).title`);
          registerLeveled(sit.situation, `${sourcePrefix}.sit(${sit.id}).situation`);
          registerLeveled(sit.hint, `${sourcePrefix}.sit(${sit.id}).hint`);
          registerLeveled(sit.takeaway, `${sourcePrefix}.sit(${sit.id}).takeaway`);
          for (const opt of sit.options) {
            registerLeveled(opt.feedback, `${sourcePrefix}.sit(${sit.id}).opt(${opt.id})`);
          }
        }
        break;
      }
      case 'memory': {
        registerLeveled(payload.config.instruction, `${sourcePrefix}.instruction`);
        for (const item of payload.config.items) {
          registerText(item.label, `${sourcePrefix}.item(${item.id}).label`);
          registerLeveled(item.fact, `${sourcePrefix}.item(${item.id}).fact`);
        }
        break;
      }
      case 'puzzle': {
        registerLeveled(payload.config.instruction, `${sourcePrefix}.instruction`);
        for (const subj of payload.config.subjects) {
          registerText(subj.title, `${sourcePrefix}.subject(${subj.id}).title`);
          registerLeveled(subj.fact, `${sourcePrefix}.subject(${subj.id}).fact`);
        }
        break;
      }
      case 'riddle': {
        registerLeveled(payload.config.instruction, `${sourcePrefix}.instruction`);
        for (const animal of payload.config.animals) {
          registerText(animal.label, `${sourcePrefix}.animal(${animal.id}).label`);
          registerText(
            buildRiddleCorrectPrefix(animal.label),
            `${sourcePrefix}.animal(${animal.id}).correctPrefix`,
          );
          registerText(
            buildRiddleWrongPrefix(animal.label),
            `${sourcePrefix}.animal(${animal.id}).wrongPrefix`,
          );
          for (let ci = 0; ci < animal.clues.length; ci++) {
            registerLeveled(animal.clues[ci]!, `${sourcePrefix}.animal(${animal.id}).clue(${ci})`);
          }
          registerLeveled(animal.revealNote, `${sourcePrefix}.animal(${animal.id}).revealNote`);
        }
        break;
      }
      case 'true-false': {
        registerLeveled(payload.config.instruction, `${sourcePrefix}.instruction`);
        for (const item of payload.config.items) {
          registerLeveled(item.statement, `${sourcePrefix}.item(${item.id}).statement`);
          registerLeveled(item.hint, `${sourcePrefix}.item(${item.id}).hint`);
          registerLeveled(item.explanation, `${sourcePrefix}.item(${item.id}).explanation`);
        }
        break;
      }
      case 'odd-one-out': {
        registerLeveled(payload.config.instruction, `${sourcePrefix}.instruction`);
        for (const group of payload.config.groups) {
          registerLeveled(group.prompt, `${sourcePrefix}.group(${group.id}).prompt`);
          registerLeveled(group.hint, `${sourcePrefix}.group(${group.id}).hint`);
          registerLeveled(
            group.scientificNote,
            `${sourcePrefix}.group(${group.id}).scientificNote`,
          );
          for (const opt of group.options) {
            registerLeveled(opt.feedback, `${sourcePrefix}.group(${group.id}).opt(${opt.id})`);
          }
        }
        break;
      }
      case 'magnifier': {
        registerLeveled(payload.config.instruction, `${sourcePrefix}.instruction`);
        registerLeveled(
          payload.config.viewer3dInstruction,
          `${sourcePrefix}.viewer3dInstruction`,
        );
        for (const modelSpec of payload.config.models3d) {
          const entry = MODEL_REGISTRY[modelSpec.modelId as ModelId];
          if (entry) {
            registerText(entry.label, `${sourcePrefix}.model3d(${modelSpec.modelId}).label`);
          }
          registerLeveled(
            modelSpec.summary,
            `${sourcePrefix}.model3d(${modelSpec.modelId}).summary`,
          );
          for (const spot of modelSpec.hotspots) {
            registerText(
              spot.label,
              `${sourcePrefix}.model3d(${modelSpec.modelId}).spot(${spot.id}).label`,
            );
            registerLeveled(
              spot.observation,
              `${sourcePrefix}.model3d(${modelSpec.modelId}).spot(${spot.id}).observation`,
            );
          }
        }
        for (const spec of payload.config.specimens) {
          for (const spot of spec.hotspots) {
            registerText(spot.label, `${sourcePrefix}.spec(${spec.id}).spot(${spot.id}).label`);
            registerLeveled(
              spot.observation,
              `${sourcePrefix}.spec(${spec.id}).spot(${spot.id}).observation`,
            );
          }
        }
        break;
      }
      default: {
        const _exhaustive: never = payload;
        return _exhaustive;
      }
    }
  };

  // 1. Conserver en priorité tous les fichiers nommés déclarés dans audioRegistry.ts
  for (const [id, entry] of Object.entries(AUDIO_REGISTRY)) {
    registerText(entry.text, `audioRegistry.${id}`, entry.file);
  }

  // 2. Textes globaux, accueil, Mimo, réglages et hubs
  registerText(APP_IDENTITY.homeHeadline, 'app.homeHeadline');
  registerLeveled(HOME_TEXTS.intro, 'home.intro');
  registerLeveled(HOME_TEXTS.scene.prompt, 'home.scene.prompt');
  registerLeveled(MIMO_MESSAGES.welcome, 'mimo.welcome');
  registerLeveled(MIMO_MESSAGES.spotted, 'mimo.spotted');
  registerLeveled(MIMO_MESSAGES.hint, 'mimo.hint');
  registerText(SETTINGS_LABELS.voiceTestSample, 'settings.voiceTestSample');
  registerLeveled(MISSIONS_HUB_INTRO, 'missionsHub.intro');
  registerLeveled(GAMES_HUB_INTRO, 'gamesHub.intro');

  // 3. Phrases partagées des moteurs, découvertes, badges et Carnet
  registerText(ENGINE_SPEECH.hintPrefix, 'engine.hintPrefix');
  registerText(ENGINE_SPEECH.newCluePrefix, 'engine.newCluePrefix');
  registerText(ENGINE_SPEECH.thinkTogetherHintPrefix, 'engine.thinkTogetherHintPrefix');
  registerText(ENGINE_SPEECH.pairFound, 'engine.pairFound');
  registerText(ENGINE_SPEECH.wellPlaced, 'engine.wellPlaced');
  registerText(ENGINE_SPEECH.puzzleSolvedPrefix, 'engine.puzzleSolvedPrefix');
  registerText(ENGINE_SPEECH.anatomyWrongSpotPrefix, 'engine.anatomyWrongSpotPrefix');
  registerText(ENGINE_SPEECH.anatomyAllPlaced, 'engine.anatomyAllPlaced');
  registerText(ENGINE_SPEECH.hiddenAllFound, 'engine.hiddenAllFound');
  for (const [k, v] of Object.entries(ENGINE_SPEECH.hiddenRemaining)) {
    registerText(v, `engine.hiddenRemaining.${k}`);
  }
  registerText(ENGINE_SPEECH.hiddenFoliageMiss, 'engine.hiddenFoliageMiss');
  registerText(ENGINE_SPEECH.hiddenNotThisOneHint, 'engine.hiddenNotThisOneHint');
  registerLeveled(ENGINE_SPEECH.hiddenInstructionByLevel, 'engine.hiddenInstructionByLevel');
  registerText(ENGINE_SPEECH.seqFillAllSlots, 'engine.seqFillAllSlots');
  registerText(ENGINE_SPEECH.seqOrderPerfectWithMolt, 'engine.seqOrderPerfectWithMolt');
  registerText(ENGINE_SPEECH.seqOrderPerfectDone, 'engine.seqOrderPerfectDone');
  registerText(ENGINE_SPEECH.seqAlmostTryAgain, 'engine.seqAlmostTryAgain');
  registerText(ENGINE_SPEECH.seqGreenCardsHintPrefix, 'engine.seqGreenCardsHintPrefix');
  registerText(ENGINE_SPEECH.memoryHintMessage, 'engine.memoryHintMessage');
  registerText(ENGINE_SPEECH.notebookIntro, 'engine.notebookIntro');
  registerText(ENGINE_SPEECH.notebookFirstNameTip, 'engine.notebookFirstNameTip');
  for (const [k, v] of Object.entries(ENGINE_SPEECH.notebookMissionsCount)) {
    registerText(v, `engine.notebookMissionsCount.${k}`);
  }
  for (const badge of CARNET_BADGES) {
    registerText(badge.title, `carnet.badge(${badge.id}).title`);
    registerText(badge.description, `carnet.badge(${badge.id}).description`);
  }

  // 4. Découvertes naturalistes
  for (const disc of PHYLLIUM_DISCOVERIES) {
    registerText(disc.title, `discovery(${disc.id}).title`);
    registerLeveled(disc.summary, `discovery(${disc.id}).summary`);
  }

  // 5. Les 8 missions et les 12 mini-jeux (sur les 4 niveaux)
  for (const mission of PHYLLIUM_MISSIONS) {
    registerLeveled(mission.intro, `mission(${mission.id}).intro`);
    registerLeveled(mission.conclusion, `mission(${mission.id}).conclusion`);
    registerActivityPayload(mission, `mission(${mission.id})`);
  }
  for (const game of PHYLLIUM_GAMES) {
    registerLeveled(game.intro, `game(${game.id}).intro`);
    registerLeveled(game.completionMessage, `game(${game.id}).completionMessage`);
    registerActivityPayload(game, `game(${game.id})`);
  }

  // 6. Terrarium 3D vivant (Jalon 7)
  registerLeveled(TERRARIUM_INTRO, 'terrarium.intro');
  for (const [modeKey, modeDef] of Object.entries(TERRARIUM_MODE_LABELS)) {
    registerLeveled(modeDef.instruction, `terrarium.mode(${modeKey}).instruction`);
  }
  for (const entity of TERRARIUM_ENTITIES) {
    registerText(entity.name, `terrarium.entity(${entity.id}).name`);
    registerLeveled(entity.behavior, `terrarium.entity(${entity.id}).behavior`);
    registerLeveled(entity.fact, `terrarium.entity(${entity.id}).fact`);
    registerLeveled(entity.camouflageHint, `terrarium.entity(${entity.id}).camouflageHint`);
  }
  for (const phase of TERRARIUM_LIFECYCLE_PHASES) {
    registerText(phase.title, `terrarium.phase(${phase.id}).title`);
    registerLeveled(phase.narration, `terrarium.phase(${phase.id}).narration`);
  }
  registerLeveled(TERRARIUM_CARE_SPEECH.mist, 'terrarium.care.mist');
  registerLeveled(TERRARIUM_CARE_SPEECH.foliage, 'terrarium.care.foliage');
  registerLeveled(TERRARIUM_CARE_SPEECH.temperatureIdeal, 'terrarium.care.temperatureIdeal');
  registerLeveled(TERRARIUM_CARE_SPEECH.temperatureAdjust, 'terrarium.care.temperatureAdjust');
  registerText(TERRARIUM_CARE_SPEECH.revealOn, 'terrarium.care.revealOn');
  registerText(TERRARIUM_CARE_SPEECH.revealOff, 'terrarium.care.revealOff');
  registerText(TERRARIUM_CARE_SPEECH.challengeFoundPrefix, 'terrarium.care.challengeFoundPrefix');
  registerLeveled(TERRARIUM_CARE_SPEECH.challengeAllSpotted, 'terrarium.care.challengeAllSpotted');
  registerLeveled(TERRARIUM_CARE_SPEECH.challengeComplete, 'terrarium.care.challengeComplete');
  registerText(TERRARIUM_CARE_SPEECH.equilibriumReady, 'terrarium.care.equilibriumReady');

  return { entries, byNormalized };
}

const catalog = buildSpeechCatalog();

/** Catalogue complet et dédupliqué de tous les clips MP3 naturels de l'application. */
export const ALL_SPEECH_CLIPS: readonly SpeechClipEntry[] = catalog.entries;

/** Table O(1) associant un texte normalisé vers son fichier `.mp3` dans `/public/media/audio/`. */
export const SPEECH_TEXT_TO_FILE: ReadonlyMap<string, string> = catalog.byNormalized;

/** Résout un texte (ou identifiant explicite `audioRegistry.ts`) vers son fichier MP3 local. */
export function resolveAudioFile(text: string, audioId?: string): string | null {
  if (audioId) {
    const entry = (AUDIO_REGISTRY as Record<string, { file: string | null }>)[audioId];
    if (entry?.file) {
      return entry.file;
    }
  }
  const normalized = normalizeSpeechText(text);
  if (!normalized) return null;
  return SPEECH_TEXT_TO_FILE.get(normalized) ?? null;
}

/** Résout une séquence de segments en liste ordonnée de fichiers `.mp3` locaux à enchaîner. */
export function resolveAudioFiles(segments: readonly string[], audioId?: string): string[] {
  const clean = segments.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) {
    if (audioId) {
      const entry = (AUDIO_REGISTRY as Record<string, { file: string | null }>)[audioId];
      return entry?.file ? [entry.file] : [];
    }
    return [];
  }
  if (clean.length === 1) {
    const single = resolveAudioFile(clean[0]!, audioId);
    return single ? [single] : [];
  }
  const files: string[] = [];
  for (const seg of clean) {
    const file = resolveAudioFile(seg);
    if (!file) return [];
    files.push(file);
  }
  return files;
}
