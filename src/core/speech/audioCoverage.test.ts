import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUDIO_REGISTRY, resolveLevelAudioId } from '@/content/audioRegistry';
import { APP_IDENTITY } from '@/content/config/app';
import {
  CARNET_BADGES,
  ENGINE_SPEECH,
  buildNotebookSummarySegments,
  buildRiddleCorrectPrefix,
  buildRiddleWrongPrefix,
  buildSortingRetryText,
} from '@/content/config/engine-speech';
import { MIMO_MESSAGES } from '@/content/config/mimo';
import { SETTINGS_LABELS } from '@/content/config/settings';
import { GAMES_HUB_INTRO, HOME_TEXTS, MISSIONS_HUB_INTRO } from '@/content/config/ui-texts';
import { MODEL_REGISTRY, type ModelId } from '@/content/modelRegistry';
import { PHYLLIUM_GAMES } from '@/content/modules/phyllium/games';
import { PHYLLIUM_DISCOVERIES, PHYLLIUM_MISSIONS } from '@/content/modules/phyllium/missions';
import {
  TERRARIUM_CARE_SPEECH,
  TERRARIUM_ENTITIES,
  TERRARIUM_INTRO,
  TERRARIUM_LIFECYCLE_PHASES,
  TERRARIUM_MODE_LABELS,
} from '@/content/modules/phyllium/terrarium';
import {
  ALL_SPEECH_CLIPS,
  SPEECH_TEXT_TO_FILE,
  resolveAudioFile,
  resolveAudioFiles,
} from '@/content/speechCatalog';
import { pickForLevel } from '@/core/content/level';
import type { Level } from '@/core/content/types';
import { normalizeSpeechText, stripStepPrefix } from './normalizeSpeechText';

const ALL_LEVELS: readonly Level[] = [1, 2, 3, 4];

const AUDIO_DIR = resolve(process.cwd(), 'public/media/audio');

function hasValidMp3Header(filePath: string): boolean {
  const buf = readFileSync(filePath).subarray(0, 3);
  if (buf.length < 3) return false;
  const hasId3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
  const hasSync = buf[0] === 0xff && (buf[1]! & 0xe0) === 0xe0;
  return hasId3 || hasSync;
}

function collectTsxFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsxFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('Couverture audio MP3 100 % (zéro bascule robotique)', () => {
  it('garantit l’unicité des textes normalisés et l’existence physique de 100 % des clips MP3', () => {
    expect(ALL_SPEECH_CLIPS.length).toBeGreaterThan(427);
    expect(SPEECH_TEXT_TO_FILE.size).toBe(ALL_SPEECH_CLIPS.length);

    const seenFiles = new Set<string>();
    const seenNormalized = new Set<string>();

    for (const clip of ALL_SPEECH_CLIPS) {
      expect(clip.file).toMatch(/\.mp3$/);
      expect(seenFiles.has(clip.file), `Fichier en double : ${clip.file}`).toBe(false);
      seenFiles.add(clip.file);

      expect(
        seenNormalized.has(clip.normalizedText),
        `Texte normalisé en double (${clip.file}) : ${clip.normalizedText}`,
      ).toBe(false);
      seenNormalized.add(clip.normalizedText);

      const filePath = resolve(AUDIO_DIR, clip.file);
      expect(existsSync(filePath), `Clip manquant [${clip.source}] : ${filePath}`).toBe(true);
      expect(statSync(filePath).size, `Clip trop petit [${clip.source}] : ${clip.file}`).toBeGreaterThanOrEqual(800);
      expect(hasValidMp3Header(filePath), `En-tête MP3 invalide : ${clip.file}`).toBe(true);
    }
  });

  it('résout vers un MP3 valide chaque texte de l’accueil, Mimo, Carnet, découvertes, 8 missions et 12 jeux', () => {
    const assertTextCovered = (text: string, label: string, audioId?: string) => {
      const files = resolveAudioFiles([text], audioId);
      expect(files.length, `Aucun MP3 résolu pour ${label} : "${text}"`).toBeGreaterThan(0);
      for (const f of files) {
        const p = resolve(AUDIO_DIR, f);
        expect(existsSync(p), `MP3 absent pour ${label} : ${f}`).toBe(true);
      }
      expect(resolveAudioFile(text, audioId)).toBeTruthy();
    };

    const assertSegmentsCovered = (segments: readonly string[], label: string) => {
      const files = resolveAudioFiles(segments);
      expect(files, `File MP3 incomplète pour ${label}`).toHaveLength(
        segments.map((s) => s.trim()).filter(Boolean).length,
      );
      for (const f of files) {
        expect(existsSync(resolve(AUDIO_DIR, f)), `Segment absent (${label}) : ${f}`).toBe(true);
      }
    };

    // Accueil, Mimo & hubs
    for (const lvl of ALL_LEVELS) {
      assertSegmentsCovered([APP_IDENTITY.homeHeadline, HOME_TEXTS.intro[lvl]], `home-L${lvl}`);
      assertTextCovered(HOME_TEXTS.scene.prompt[lvl], `home-scene-L${lvl}`);
      assertTextCovered(MIMO_MESSAGES.welcome[lvl], `mimo-welcome-L${lvl}`);
      assertTextCovered(MIMO_MESSAGES.spotted[lvl], `mimo-spotted-L${lvl}`);
      assertTextCovered(MIMO_MESSAGES.hint[lvl], `mimo-hint-L${lvl}`);
      assertTextCovered(MISSIONS_HUB_INTRO[lvl], `missions-hub-L${lvl}`);
      assertTextCovered(GAMES_HUB_INTRO[lvl], `games-hub-L${lvl}`);
    }
    assertTextCovered(SETTINGS_LABELS.voiceTestSample, 'settings-voice-test', 'settings-voice-test');

    // Carnet, compteurs 0..8, badges et découvertes
    for (let done = 0; done <= 8; done++) {
      assertSegmentsCovered(buildNotebookSummarySegments(done, false), `notebook-no-name-${done}`);
      assertSegmentsCovered(buildNotebookSummarySegments(done, true), `notebook-with-name-${done}`);
    }
    for (const badge of CARNET_BADGES) {
      assertSegmentsCovered([badge.title, badge.description], `badge-${badge.id}`);
    }
    for (const disc of PHYLLIUM_DISCOVERIES) {
      for (const lvl of ALL_LEVELS) {
        assertSegmentsCovered([disc.title, pickForLevel(disc.summary, lvl)], `disc-${disc.id}-L${lvl}`);
      }
    }

    // 8 missions + 12 mini-jeux sur tous les niveaux
    for (const mission of PHYLLIUM_MISSIONS) {
      for (const lvl of ALL_LEVELS) {
        assertTextCovered(
          pickForLevel(mission.intro, lvl),
          `${mission.id}-intro-L${lvl}`,
          resolveLevelAudioId(mission.introAudioId, lvl),
        );
        assertTextCovered(
          pickForLevel(mission.conclusion, lvl),
          `${mission.id}-conclusion-L${lvl}`,
          resolveLevelAudioId(mission.conclusionAudioId, lvl),
        );
      }
    }
    for (const game of PHYLLIUM_GAMES) {
      for (const lvl of ALL_LEVELS) {
        assertTextCovered(
          pickForLevel(game.intro, lvl),
          `${game.id}-intro-L${lvl}`,
          resolveLevelAudioId(game.introAudioId, lvl),
        );
        assertTextCovered(
          pickForLevel(game.completionMessage, lvl),
          `${game.id}-done-L${lvl}`,
          resolveLevelAudioId(game.completionAudioId, lvl),
        );
      }

      if (game.engine === 'hidden-object') {
        for (const sc of game.config.scenes) {
          for (const lvl of ALL_LEVELS) {
            assertSegmentsCovered(
              [ENGINE_SPEECH.hiddenInstructionByLevel[lvl], sc.title],
              `${game.id}-${sc.id}-L${lvl}`,
            );
          }
          for (const sp of sc.spots) {
            assertSegmentsCovered([ENGINE_SPEECH.hintPrefix, sp.hintLabel], `${game.id}-${sp.id}`);
          }
        }
      } else if (game.engine === 'riddle') {
        for (const a of game.config.animals) {
          for (const lvl of ALL_LEVELS) {
            assertSegmentsCovered(
              [buildRiddleCorrectPrefix(a.label), pickForLevel(a.revealNote, lvl)],
              `${game.id}-ok-${a.id}-L${lvl}`,
            );
            assertSegmentsCovered(
              [buildRiddleWrongPrefix(a.label), pickForLevel(a.clues[0], lvl)],
              `${game.id}-ko-${a.id}-L${lvl}`,
            );
          }
        }
      } else if (game.engine === 'choice') {
        for (const r of game.config.rounds) {
          for (const lvl of ALL_LEVELS) {
            assertTextCovered(pickForLevel(r.prompt, lvl), `${game.id}-${r.id}-prompt-L${lvl}`);
            assertSegmentsCovered(
              [pickForLevel(r.options[0]!.feedback, lvl), pickForLevel(r.scientificNote, lvl)],
              `${game.id}-${r.id}-ok-L${lvl}`,
            );
            assertSegmentsCovered(
              [pickForLevel(r.options[0]!.feedback, lvl), ENGINE_SPEECH.hintPrefix, pickForLevel(r.hint, lvl)],
              `${game.id}-${r.id}-hint-L${lvl}`,
            );
          }
        }
      } else if (game.engine === 'sorting') {
        for (const item of game.config.items) {
          assertTextCovered(buildSortingRetryText(item.name), `${game.id}-retry-${item.id}`);
          for (const lvl of ALL_LEVELS) {
            assertSegmentsCovered(
              [pickForLevel(item.explanation, lvl), item.groupName],
              `${game.id}-ok-${item.id}-L${lvl}`,
            );
          }
        }
      } else if (game.engine === 'life-cycle') {
        for (const st of game.config.stages) {
          for (const lvl of ALL_LEVELS) {
            assertSegmentsCovered(
              [
                stripStepPrefix(st.title),
                pickForLevel(st.summary, lvl),
                pickForLevel(st.detail, lvl),
              ],
              `${game.id}-stage-${st.id}-L${lvl}`,
            );
          }
        }
      } else if (game.engine === 'odd-one-out') {
        for (const grp of game.config.groups) {
          for (const lvl of ALL_LEVELS) {
            assertSegmentsCovered(
              [pickForLevel(game.config.instruction, lvl), pickForLevel(grp.prompt, lvl)],
              `${game.id}-${grp.id}-header-L${lvl}`,
            );
          }
        }
      } else if (game.engine === 'true-false') {
        for (const item of game.config.items) {
          for (const lvl of ALL_LEVELS) {
            assertTextCovered(pickForLevel(item.statement, lvl), `${game.id}-st-${item.id}-L${lvl}`);
            assertSegmentsCovered(
              [ENGINE_SPEECH.thinkTogetherHintPrefix, pickForLevel(item.hint, lvl)],
              `${game.id}-hint-${item.id}-L${lvl}`,
            );
          }
        }
      } else if (game.engine === 'magnifier') {
        for (const lvl of ALL_LEVELS) {
          assertTextCovered(
            pickForLevel(game.config.instruction, lvl),
            `${game.id}-lab-inst-L${lvl}`,
            resolveLevelAudioId(game.config.instructionAudioId, lvl),
          );
          assertTextCovered(
            pickForLevel(game.config.viewer3dInstruction, lvl),
            `${game.id}-3d-inst-L${lvl}`,
            resolveLevelAudioId(game.config.viewer3dInstructionAudioId, lvl),
          );
        }
        for (const modelSpec of game.config.models3d) {
          const regEntry = MODEL_REGISTRY[modelSpec.modelId as ModelId];
          expect(regEntry, `Modèle absent de MODEL_REGISTRY : ${modelSpec.modelId}`).toBeDefined();
          assertTextCovered(regEntry.label, `${game.id}-3d-model-label-${modelSpec.modelId}`);
          for (const lvl of ALL_LEVELS) {
            assertTextCovered(
              pickForLevel(modelSpec.summary, lvl),
              `${game.id}-3d-summary-${modelSpec.modelId}-L${lvl}`,
            );
            for (const spot of modelSpec.hotspots) {
              assertSegmentsCovered(
                [spot.label, pickForLevel(spot.observation, lvl)],
                `${game.id}-3d-spot-${spot.id}-L${lvl}`,
              );
            }
          }
        }
        for (const spec of game.config.specimens) {
          for (const spot of spec.hotspots) {
            for (const lvl of ALL_LEVELS) {
              assertSegmentsCovered(
                [spot.label, pickForLevel(spot.observation, lvl)],
                `${game.id}-2d-spot-${spot.id}-L${lvl}`,
              );
            }
          }
        }
      }
    }

    // Terrarium 3D vivant (Jalon 7) sur les 4 niveaux
    for (const lvl of ALL_LEVELS) {
      assertTextCovered(
        pickForLevel(TERRARIUM_INTRO, lvl),
        `terrarium-intro-L${lvl}`,
        resolveLevelAudioId('terrarium-intro', lvl),
      );
      for (const [mKey, mDef] of Object.entries(TERRARIUM_MODE_LABELS)) {
        assertTextCovered(pickForLevel(mDef.instruction, lvl), `terrarium-mode-${mKey}-L${lvl}`);
      }
      for (const entity of TERRARIUM_ENTITIES) {
        assertSegmentsCovered(
          [entity.name, pickForLevel(entity.behavior, lvl), pickForLevel(entity.fact, lvl)],
          `terrarium-entity-${entity.id}-L${lvl}`,
        );
        assertTextCovered(
          pickForLevel(entity.camouflageHint, lvl),
          `terrarium-hint-${entity.id}-L${lvl}`,
        );
      }
      for (const phase of TERRARIUM_LIFECYCLE_PHASES) {
        assertSegmentsCovered(
          [phase.title, pickForLevel(phase.narration, lvl)],
          `terrarium-phase-${phase.id}-L${lvl}`,
        );
      }
      assertTextCovered(pickForLevel(TERRARIUM_CARE_SPEECH.mist, lvl), `terrarium-mist-L${lvl}`);
      assertTextCovered(
        pickForLevel(TERRARIUM_CARE_SPEECH.foliage, lvl),
        `terrarium-foliage-L${lvl}`,
      );
      assertTextCovered(
        pickForLevel(TERRARIUM_CARE_SPEECH.temperatureIdeal, lvl),
        `terrarium-temp-ok-L${lvl}`,
      );
      assertTextCovered(
        pickForLevel(TERRARIUM_CARE_SPEECH.temperatureAdjust, lvl),
        `terrarium-temp-adj-L${lvl}`,
      );
      assertTextCovered(
        pickForLevel(TERRARIUM_CARE_SPEECH.challengeAllSpotted, lvl),
        `terrarium-spotted-L${lvl}`,
      );
      assertTextCovered(
        pickForLevel(TERRARIUM_CARE_SPEECH.challengeComplete, lvl),
        `terrarium-done-L${lvl}`,
      );
    }
    assertTextCovered(TERRARIUM_CARE_SPEECH.revealOn, 'terrarium-reveal-on');
    assertTextCovered(TERRARIUM_CARE_SPEECH.revealOff, 'terrarium-reveal-off');
    assertTextCovered(TERRARIUM_CARE_SPEECH.challengeFoundPrefix, 'terrarium-found-prefix');
    assertTextCovered(TERRARIUM_CARE_SPEECH.equilibriumReady, 'terrarium-equilibrium-ready');

    // Tous les audioId déclarés sont présents et normalisés
    for (const [id, entry] of Object.entries(AUDIO_REGISTRY)) {
      expect(entry.file, `Fichier manquant dans AUDIO_REGISTRY pour ${id}`).toBeTruthy();
      expect(SPEECH_TEXT_TO_FILE.get(normalizeSpeechText(entry.text))).toBe(entry.file);
    }
  });

  it('interdit toute bascule vers la synthèse vocale hors du bouton test manuel de SettingsDialog', () => {
    const srcDirs = [
      resolve(process.cwd(), 'src/features'),
      resolve(process.cwd(), 'src/design-system'),
      resolve(process.cwd(), 'src/app'),
    ];
    for (const dir of srcDirs) {
      for (const filePath of collectTsxFiles(dir)) {
        const content = readFileSync(filePath, 'utf-8');
        expect(
          content,
          `Accès direct interdit à window.speechSynthesis dans ${filePath}`,
        ).not.toMatch(/\bwindow\.speechSynthesis\b|\bspeechSynthesis\.speak\b/);

        if (!filePath.endsWith('SettingsDialog.tsx')) {
          expect(
            content,
            `Option forceSynthesis/allowSynthesisFallback interdite hors SettingsDialog dans ${filePath}`,
          ).not.toMatch(/\bforceSynthesis\s*:\s*true\b|\ballowSynthesisFallback\s*:\s*true\b/);
        }
      }
    }
  });
});
