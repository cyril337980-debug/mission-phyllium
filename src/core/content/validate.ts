import { pickForLevel } from './level';
import {
  LEVELS,
  type AudioEntry,
  type ContentModule,
  type DiscoveryDefinition,
  type GameDefinition,
  type LevelDefinition,
  type MediaEntry,
  type MissionDefinition,
  type ModelEntry,
} from './types';

export interface ContactField {
  label: string;
  value: string;
}

export interface ContactBundle {
  organization: string;
  workshopTitle: string;
  summary: string;
  audience: string;
  fields: readonly ContactField[];
}

export interface ContentBundleToValidate {
  levels: readonly LevelDefinition[];
  modules: readonly ContentModule[];
  mediaRegistry: Record<string, MediaEntry>;
  modelRegistry?: Record<string, ModelEntry>;
  audioRegistry?: Record<string, AudioEntry>;
  missions?: readonly MissionDefinition[];
  games?: readonly GameDefinition[];
  discoveries?: readonly DiscoveryDefinition[];
  contact: ContactBundle;
}

const DATE_ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHOTO_FILE_RE = /^[a-z0-9._-]+\.(webp|jpg|jpeg|png|avif)$/i;
const MODEL_FILE_RE = /^[a-z0-9._-]+\.glb$/i;
const AUDIO_FILE_RE = /^[a-z0-9._-]+\.(mp3|ogg|m4a|wav)$/i;
const FORBIDDEN_LICENSE_RE = /\b(NC|ND|ALL RIGHTS RESERVED)\b|CC\s*BY[\s-]*(NC|ND)/i;
const FAKE_CONTACT_PATTERNS: readonly RegExp[] = [
  /example\.(com|org|net|fr)/i,
  /test@/i,
  /06\s*12\s*34\s*56\s*78/,
  /01\s*23\s*45\s*67\s*89/,
  /00\s*00\s*00\s*00/,
  /lorem ipsum/i,
  /\bTODO\b/,
];

/**
 * Vérifie l'intégrité complète des contenus éditoriaux :
 * niveaux, modules scientifiques, références, registre des médias et coordonnées.
 * Retourne une liste d'erreurs (vide si tout est conforme).
 */
export function validateContentBundle(bundle: ContentBundleToValidate): string[] {
  const errors: string[] = [];

  // 1. Niveaux pédagogiques (1 à 4)
  if (bundle.levels.length !== 4) {
    errors.push(`4 niveaux attendus, ${bundle.levels.length} trouvés.`);
  }
  const seenLevels = new Set<number>();
  for (const lvl of bundle.levels) {
    seenLevels.add(lvl.id);
    if (!lvl.name.trim() || !lvl.ages.trim() || !lvl.school.trim() || !lvl.description.trim()) {
      errors.push(`Niveau ${lvl.id} : un champ textuel est vide.`);
    }
    if (lvl.minTargetPx < 48) {
      errors.push(`Niveau ${lvl.id} : minTargetPx (${lvl.minTargetPx}) doit être >= 48 px.`);
    }
    if (lvl.id === 1 && lvl.minTargetPx < 56) {
      errors.push(`Niveau 1 : minTargetPx (${lvl.minTargetPx}) doit être >= 56 px pour les 3-4 ans.`);
    }
  }
  for (const expected of LEVELS) {
    if (!seenLevels.has(expected)) {
      errors.push(`Niveau ${expected} manquant.`);
    }
  }

  // 2. Modules scientifiques et illustrations disponibles
  if (bundle.modules.length === 0) {
    errors.push('Aucun module de contenu enregistré.');
  }

  const availableIllustrations = new Set<string>();
  const seenModuleIds = new Set<string>();

  for (const mod of bundle.modules) {
    if (!mod.id.trim() || !mod.title.trim()) {
      errors.push('Un module possède un id ou un titre vide.');
    }
    if (seenModuleIds.has(mod.id)) {
      errors.push(`Module dupliqué : "${mod.id}".`);
    }
    seenModuleIds.add(mod.id);

    if (
      !mod.species.scientificName.trim() ||
      !mod.species.authority.trim() ||
      !mod.species.commonName.trim() ||
      !mod.species.distribution.trim() ||
      mod.species.classification.length === 0
    ) {
      errors.push(`Module "${mod.id}" : fiche espèce incomplète.`);
    }

    const refIds = new Set<string>();
    for (const ref of mod.references) {
      if (!ref.id.trim() || !ref.authors.trim() || !ref.title.trim() || !ref.source.trim()) {
        errors.push(`Module "${mod.id}" : référence "${ref.id}" incomplète.`);
      }
      if (refIds.has(ref.id)) {
        errors.push(`Module "${mod.id}" : identifiant de référence dupliqué "${ref.id}".`);
      }
      refIds.add(ref.id);

      if (!ref.url.startsWith('https://')) {
        errors.push(`Référence "${ref.id}" : l'URL doit commencer par https://.`);
      }
      if (!DATE_ISO_RE.test(ref.checkedOn)) {
        errors.push(`Référence "${ref.id}" : checkedOn doit suivre le format AAAA-MM-JJ.`);
      }
    }

    for (const [idx, fact] of mod.species.facts.entries()) {
      if (!fact.text.trim()) {
        errors.push(`Module "${mod.id}" : le fait #${idx + 1} est vide.`);
      }
      if (fact.references.length === 0) {
        errors.push(`Module "${mod.id}" : le fait #${idx + 1} doit citer au moins une référence.`);
      }
      for (const refId of fact.references) {
        if (!refIds.has(refId)) {
          errors.push(`Module "${mod.id}" : le fait #${idx + 1} cite une référence inconnue "${refId}".`);
        }
      }
    }

    for (const [key, def] of Object.entries(mod.illustrations)) {
      if (typeof def.component !== 'function' || !(def.aspectRatio > 0)) {
        errors.push(`Module "${mod.id}" : illustration "${key}" invalide.`);
      }
      availableIllustrations.add(key);
    }
  }

  // 3. Registre des médias
  const mediaEntries = Object.entries(bundle.mediaRegistry);
  if (mediaEntries.length === 0) {
    errors.push('Le registre des médias est vide.');
  }
  for (const [mediaId, entry] of mediaEntries) {
    if (!entry.alt.trim()) {
      errors.push(`Média "${mediaId}" : texte alternatif (alt) manquant.`);
    }
    if (!entry.credit.trim()) {
      errors.push(`Média "${mediaId}" : crédit (credit) manquant.`);
    }
    if (!availableIllustrations.has(entry.illustration)) {
      errors.push(
        `Média "${mediaId}" : l'illustration de repli "${entry.illustration}" n'existe dans aucun module.`,
      );
    }
    if (entry.photo !== null) {
      if (!PHOTO_FILE_RE.test(entry.photo)) {
        errors.push(
          `Média "${mediaId}" : le nom de photo "${entry.photo}" doit être un simple nom .webp, .jpg, .jpeg, .png ou .avif dans public/media/photos/.`,
        );
      }
      if (entry.photoMeta) {
        if (
          !entry.photoMeta.scientificName.trim() ||
          !entry.photoMeta.author.trim() ||
          !entry.photoMeta.license.trim()
        ) {
          errors.push(`Média "${mediaId}" : métadonnées photoMeta incomplètes.`);
        }
        if (FORBIDDEN_LICENSE_RE.test(entry.photoMeta.license)) {
          errors.push(
            `Média "${mediaId}" : licence "${entry.photoMeta.license}" incompatible (NC/ND interdit).`,
          );
        }
        if (entry.photoMeta.sourceUrl && !entry.photoMeta.sourceUrl.startsWith('https://')) {
          errors.push(`Média "${mediaId}" : photoMeta.sourceUrl doit commencer par https://.`);
        }
      }
    }
  }

  // 3b. Registre audio vocal (facultatif lors d'appels partiels)
  if (bundle.audioRegistry) {
    for (const [audioId, entry] of Object.entries(bundle.audioRegistry)) {
      if (!entry.text.trim()) {
        errors.push(`Audio "${audioId}" : texte de secours manquant.`);
      }
      if (entry.file !== null && !AUDIO_FILE_RE.test(entry.file)) {
        errors.push(
          `Audio "${audioId}" : le fichier "${entry.file}" doit être un simple nom .mp3, .ogg, .m4a ou .wav dans public/media/audio/.`,
        );
      }
    }
  }

  // 3b-bis. Registre des modèles 3D `.glb` (facultatif lors d'appels partiels)
  if (bundle.modelRegistry) {
    const modelEntries = Object.entries(bundle.modelRegistry);
    if (modelEntries.length === 0) {
      errors.push('Le registre des modèles 3D est vide.');
    }
    for (const [modelId, entry] of modelEntries) {
      if (!MODEL_FILE_RE.test(entry.file)) {
        errors.push(
          `Modèle 3D "${modelId}" : le fichier "${entry.file}" doit être un simple nom .glb dans public/media/models/.`,
        );
      }
      if (!entry.label.trim() || !entry.scientificName.trim()) {
        errors.push(`Modèle 3D "${modelId}" : label ou scientificName manquant.`);
      }
      if (!(entry.fallbackMediaId in bundle.mediaRegistry)) {
        errors.push(
          `Modèle 3D "${modelId}" : fallbackMediaId "${entry.fallbackMediaId}" absent du registre média.`,
        );
      }
      if (!(entry.fallbackAspect > 0)) {
        errors.push(`Modèle 3D "${modelId}" : fallbackAspect doit être > 0.`);
      }
      if (Object.keys(entry.anchors).length === 0) {
        errors.push(`Modèle 3D "${modelId}" : aucune ancre anatomique définie.`);
      }
      for (const [anchorKey, pt] of Object.entries(entry.anchors)) {
        if (pt.u < 0 || pt.u > 1 || pt.v < 0 || pt.v > 1) {
          errors.push(`Modèle 3D "${modelId}" (${anchorKey}) : coordonnées (u, v) hors [0, 1].`);
        }
      }
      if (
        !entry.credit.method.trim() ||
        !entry.credit.photoAuthor.trim() ||
        !entry.credit.photoLicense.trim() ||
        !entry.credit.photoSource.trim()
      ) {
        errors.push(`Modèle 3D "${modelId}" : métadonnées de crédit incomplètes.`);
      }
      if (
        /\bvoir\s+cr[ée]dit/i.test(entry.credit.photoAuthor) ||
        /\bvoir\s+cr[ée]dit/i.test(entry.credit.photoLicense)
      ) {
        errors.push(`Modèle 3D "${modelId}" : crédit placeholder détecté dans photoAuthor/photoLicense.`);
      }
      if (FORBIDDEN_LICENSE_RE.test(entry.credit.photoLicense)) {
        errors.push(
          `Modèle 3D "${modelId}" : licence "${entry.credit.photoLicense}" incompatible (NC/ND interdit).`,
        );
      }
      if (entry.credit.photoSourceUrl && !entry.credit.photoSourceUrl.startsWith('https://')) {
        errors.push(`Modèle 3D "${modelId}" : photoSourceUrl doit commencer par https://.`);
      }
    }
  }

  // 3c. Découvertes et missions (facultatif lors d'appels partiels)
  const discoveryIds = new Set<string>();
  if (bundle.discoveries) {
    for (const disc of bundle.discoveries) {
      if (!disc.id.trim() || !disc.title.trim()) {
        errors.push('Une découverte possède un identifiant ou un titre vide.');
      }
      if (discoveryIds.has(disc.id)) {
        errors.push(`Découverte dupliquée : "${disc.id}".`);
      }
      discoveryIds.add(disc.id);
      if (!availableIllustrations.has(disc.illustration)) {
        errors.push(
          `Découverte "${disc.id}" : l'illustration "${disc.illustration}" n'existe dans aucun module.`,
        );
      }
      for (const lvl of LEVELS) {
        if (!pickForLevel(disc.summary, lvl).trim()) {
          errors.push(`Découverte "${disc.id}" : texte vide pour le niveau ${lvl}.`);
        }
      }
    }
  }

  if (bundle.missions) {
    const seenMissionIds = new Set<string>();
    const seenNumbers = new Set<number>();
    for (const mission of bundle.missions) {
      if (!mission.id.trim() || !mission.title.trim()) {
        errors.push('Une mission possède un identifiant ou un titre vide.');
      }
      if (seenMissionIds.has(mission.id)) {
        errors.push(`Mission dupliquée : "${mission.id}".`);
      }
      if (seenNumbers.has(mission.number)) {
        errors.push(`Numéro de mission dupliqué : ${mission.number}.`);
      }
      seenMissionIds.add(mission.id);
      seenNumbers.add(mission.number);

      if (!(mission.mediaId in bundle.mediaRegistry)) {
        errors.push(`Mission "${mission.id}" : mediaId "${mission.mediaId}" absent du registre média.`);
      }
      if (bundle.audioRegistry) {
        if (!(mission.introAudioId in bundle.audioRegistry)) {
          errors.push(`Mission "${mission.id}" : introAudioId "${mission.introAudioId}" absent de audioRegistry.`);
        }
        if (!(mission.conclusionAudioId in bundle.audioRegistry)) {
          errors.push(
            `Mission "${mission.id}" : conclusionAudioId "${mission.conclusionAudioId}" absent de audioRegistry.`,
          );
        }
      }
      if (bundle.discoveries) {
        for (const discId of mission.discoveries) {
          if (!discoveryIds.has(discId)) {
            errors.push(`Mission "${mission.id}" : découverte inconnue "${discId}".`);
          }
        }
      }
      for (const lvl of LEVELS) {
        if (!pickForLevel(mission.shortGoal, lvl).trim() || !pickForLevel(mission.intro, lvl).trim()) {
          errors.push(`Mission "${mission.id}" : textes incomplets pour le niveau ${lvl}.`);
        }
      }

      const hasAudioId = (baseId: string) =>
        Boolean(
          bundle.audioRegistry &&
            (baseId in bundle.audioRegistry || LEVELS.some((l) => `${baseId}-${l}` in bundle.audioRegistry!)),
        );

      if (mission.engine === 'choice') {
        const { config } = mission;
        if (bundle.audioRegistry && !hasAudioId(config.ruleAudioId)) {
          errors.push(`Mission "${mission.id}" : ruleAudioId "${config.ruleAudioId}" absent de audioRegistry.`);
        }
        if (config.explorer) {
          const exp = config.explorer;
          if (bundle.audioRegistry) {
            if (!hasAudioId(exp.instructionAudioId)) {
              errors.push(`Mission "${mission.id}" : instructionAudioId "${exp.instructionAudioId}" absent.`);
            }
            if (!hasAudioId(exp.swayAudioId)) {
              errors.push(`Mission "${mission.id}" : swayAudioId "${exp.swayAudioId}" absent.`);
            }
            for (const secret of exp.secrets) {
              if (secret.audioId && !hasAudioId(secret.audioId)) {
                errors.push(`Mission "${mission.id}" : secret "${secret.id}" audio "${secret.audioId}" absent.`);
              }
            }
          }
          const secretIds = new Set(exp.secrets.map((s) => s.id));
          for (const lvl of LEVELS) {
            for (const sid of exp.secretIdsPerLevel[lvl]) {
              if (!secretIds.has(sid)) {
                errors.push(`Mission "${mission.id}" : secret inconnu "${sid}" pour le niveau ${lvl}.`);
              }
            }
          }
        }
        const roundIds = new Set<string>();
        for (const round of config.rounds) {
          roundIds.add(round.id);
          if (bundle.audioRegistry && round.promptAudioId && !hasAudioId(round.promptAudioId)) {
            errors.push(`Mission "${mission.id}" : promptAudioId "${round.promptAudioId}" absent.`);
          }
          const optIds = new Set<string>();
          let hasCorrect = false;
          for (const opt of round.options) {
            optIds.add(opt.id);
            if (opt.isCorrect) hasCorrect = true;
            if (!(opt.mediaId in bundle.mediaRegistry)) {
              errors.push(
                `Mission "${mission.id}" (${round.id}) : mediaId "${opt.mediaId}" absent du registre média.`,
              );
            }
          }
          if (!hasCorrect) {
            errors.push(`Mission "${mission.id}" (${round.id}) : aucune bonne réponse définie.`);
          }
          if (round.optionIdsPerLevel) {
            for (const lvl of LEVELS) {
              for (const oid of round.optionIdsPerLevel[lvl]) {
                if (!optIds.has(oid)) {
                  errors.push(`Mission "${mission.id}" (${round.id}) : option inconnue "${oid}" (niv. ${lvl}).`);
                }
              }
            }
          }
        }
        for (const lvl of LEVELS) {
          for (const rid of config.perLevel[lvl].roundIds) {
            if (!roundIds.has(rid)) {
              errors.push(`Mission "${mission.id}" : manche inconnue "${rid}" pour le niveau ${lvl}.`);
            }
          }
        }
      } else if (mission.engine === 'compare') {
        const { config } = mission;
        if (!(config.femaleMediaId in bundle.mediaRegistry)) {
          errors.push(`Mission "${mission.id}" : femaleMediaId "${config.femaleMediaId}" absent.`);
        }
        if (!(config.maleMediaId in bundle.mediaRegistry)) {
          errors.push(`Mission "${mission.id}" : maleMediaId "${config.maleMediaId}" absent.`);
        }
        if (bundle.audioRegistry) {
          if (!hasAudioId(config.exploreInstructionAudioId)) {
            errors.push(
              `Mission "${mission.id}" : exploreInstructionAudioId "${config.exploreInstructionAudioId}" absent.`,
            );
          }
          if (!hasAudioId(config.speciesVariationAudioId)) {
            errors.push(
              `Mission "${mission.id}" : speciesVariationAudioId "${config.speciesVariationAudioId}" absent.`,
            );
          }
        }
        const traitIds = new Set<string>();
        for (const t of config.traits) {
          traitIds.add(t.id);
          if (bundle.audioRegistry && t.audioId && !hasAudioId(t.audioId)) {
            errors.push(`Mission "${mission.id}" : trait audio "${t.audioId}" absent.`);
          }
        }
        const challengeIds = new Set<string>();
        for (const ch of config.challenges) {
          challengeIds.add(ch.id);
          if (bundle.audioRegistry && ch.promptAudioId && !hasAudioId(ch.promptAudioId)) {
            errors.push(`Mission "${mission.id}" : challenge audio "${ch.promptAudioId}" absent.`);
          }
          if (!ch.choices.some((c) => c.isCorrect)) {
            errors.push(`Mission "${mission.id}" (${ch.id}) : aucune bonne réponse définie.`);
          }
          for (const c of ch.choices) {
            if (c.mediaId && !(c.mediaId in bundle.mediaRegistry)) {
              errors.push(`Mission "${mission.id}" (${ch.id}) : mediaId "${c.mediaId}" absent.`);
            }
          }
        }
        for (const lvl of LEVELS) {
          for (const tid of config.perLevel[lvl].traitIds) {
            if (!traitIds.has(tid)) {
              errors.push(`Mission "${mission.id}" : critère inconnu "${tid}" (niveau ${lvl}).`);
            }
          }
          for (const cid of config.perLevel[lvl].challengeIds) {
            if (!challengeIds.has(cid)) {
              errors.push(`Mission "${mission.id}" : défi inconnu "${cid}" (niveau ${lvl}).`);
            }
          }
        }
      } else if (mission.engine === 'scenario') {
        const { config } = mission;
        if (bundle.audioRegistry && !hasAudioId(config.ruleAudioId)) {
          errors.push(`Mission "${mission.id}" : ruleAudioId "${config.ruleAudioId}" absent.`);
        }
        const sitIds = new Set<string>();
        for (const sit of config.situations) {
          sitIds.add(sit.id);
          if (!(sit.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mission "${mission.id}" (${sit.id}) : mediaId "${sit.mediaId}" absent.`);
          }
          if (bundle.audioRegistry && sit.promptAudioId && !hasAudioId(sit.promptAudioId)) {
            errors.push(`Mission "${mission.id}" (${sit.id}) : promptAudioId "${sit.promptAudioId}" absent.`);
          }
          if (!sit.options.some((o) => o.isRespectful)) {
            errors.push(`Mission "${mission.id}" (${sit.id}) : aucune option respectueuse définie.`);
          }
          const optIds = new Set(sit.options.map((o) => o.id));
          if (sit.optionIdsPerLevel) {
            for (const lvl of LEVELS) {
              for (const oid of sit.optionIdsPerLevel[lvl]) {
                if (!optIds.has(oid)) {
                  errors.push(`Mission "${mission.id}" (${sit.id}) : option inconnue "${oid}" (niv. ${lvl}).`);
                }
              }
            }
          }
        }
        for (const lvl of LEVELS) {
          for (const sid of config.perLevel[lvl].situationIds) {
            if (!sitIds.has(sid)) {
              errors.push(`Mission "${mission.id}" : situation inconnue "${sid}" (niveau ${lvl}).`);
            }
          }
        }
      }
    }
  }

  // 3d. Mini-jeux (facultatif lors d'appels partiels)
  if (bundle.games) {
    const hasAudio = (baseId: string) =>
      Boolean(
        bundle.audioRegistry &&
          (baseId in bundle.audioRegistry || LEVELS.some((l) => `${baseId}-${l}` in bundle.audioRegistry!)),
      );
    const seenGameIds = new Set<string>();
    const seenGameNumbers = new Set<number>();

    for (const game of bundle.games) {
      if (!game.id.trim() || !game.title.trim()) {
        errors.push('Un mini-jeu possède un identifiant ou un titre vide.');
      }
      if (seenGameIds.has(game.id)) {
        errors.push(`Mini-jeu dupliqué : "${game.id}".`);
      }
      if (seenGameNumbers.has(game.number)) {
        errors.push(`Numéro de mini-jeu dupliqué : ${game.number}.`);
      }
      seenGameIds.add(game.id);
      seenGameNumbers.add(game.number);

      if (!(game.mediaId in bundle.mediaRegistry)) {
        errors.push(`Mini-jeu "${game.id}" : mediaId "${game.mediaId}" absent du registre média.`);
      }
      if (bundle.audioRegistry) {
        if (!hasAudio(game.introAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : introAudioId "${game.introAudioId}" absent de audioRegistry.`);
        }
        if (!hasAudio(game.completionAudioId)) {
          errors.push(
            `Mini-jeu "${game.id}" : completionAudioId "${game.completionAudioId}" absent de audioRegistry.`,
          );
        }
      }
      for (const lvl of LEVELS) {
        if (
          !pickForLevel(game.shortGoal, lvl).trim() ||
          !pickForLevel(game.intro, lvl).trim() ||
          !pickForLevel(game.completionMessage, lvl).trim()
        ) {
          errors.push(`Mini-jeu "${game.id}" : textes incomplets pour le niveau ${lvl}.`);
        }
      }

      if (game.engine === 'memory') {
        if (bundle.audioRegistry && !hasAudio(game.config.instructionAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : instructionAudioId "${game.config.instructionAudioId}" absent.`);
        }
        for (const item of game.config.items) {
          if (!(item.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mini-jeu "${game.id}" : mediaId "${item.mediaId}" absent.`);
          }
          for (const lvl of LEVELS) {
            if (!pickForLevel(item.fact, lvl).trim()) {
              errors.push(`Mini-jeu "${game.id}" (${item.id}) : anecdote vide (niv. ${lvl}).`);
            }
          }
        }
        for (const lvl of LEVELS) {
          const pc = game.config.perLevel[lvl].pairCount;
          if (pc < 2 || pc > game.config.items.length) {
            errors.push(
              `Mini-jeu "${game.id}" : pairCount (${pc}) invalide pour ${game.config.items.length} cartes (niv. ${lvl}).`,
            );
          }
        }
      } else if (game.engine === 'puzzle') {
        if (bundle.audioRegistry && !hasAudio(game.config.instructionAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : instructionAudioId "${game.config.instructionAudioId}" absent.`);
        }
        if (game.config.subjects.length === 0) {
          errors.push(`Mini-jeu "${game.id}" : aucun modèle photo défini.`);
        }
        for (const subject of game.config.subjects) {
          if (!(subject.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mini-jeu "${game.id}" : mediaId "${subject.mediaId}" absent.`);
          }
        }
        for (const lvl of LEVELS) {
          const { cols, rows } = game.config.perLevel[lvl];
          if (cols < 2 || rows < 2) {
            errors.push(`Mini-jeu "${game.id}" : grille ${cols}×${rows} trop petite (niv. ${lvl}).`);
          }
        }
      } else if (game.engine === 'sorting') {
        for (const item of game.config.items) {
          if (!(item.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mini-jeu "${game.id}" : mediaId "${item.mediaId}" absent.`);
          }
        }
      } else if (game.engine === 'riddle') {
        if (bundle.audioRegistry && !hasAudio(game.config.instructionAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : instructionAudioId "${game.config.instructionAudioId}" absent.`);
        }
        for (const animal of game.config.animals) {
          if (!(animal.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mini-jeu "${game.id}" (${animal.id}) : mediaId "${animal.mediaId}" absent.`);
          }
        }
        for (const lvl of LEVELS) {
          const rules = game.config.perLevel[lvl];
          if (rules.roundCount < 1 || rules.roundCount > game.config.animals.length) {
            errors.push(`Mini-jeu "${game.id}" : roundCount invalide (niv. ${lvl}).`);
          }
          if (rules.choiceCount < 2 || rules.choiceCount > game.config.animals.length) {
            errors.push(`Mini-jeu "${game.id}" : choiceCount invalide (niv. ${lvl}).`);
          }
        }
      } else if (game.engine === 'choice') {
        if (bundle.audioRegistry && !hasAudio(game.config.ruleAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : ruleAudioId "${game.config.ruleAudioId}" absent.`);
        }
        const roundIds = new Set<string>();
        for (const round of game.config.rounds) {
          roundIds.add(round.id);
          if (bundle.audioRegistry && round.promptAudioId && !hasAudio(round.promptAudioId)) {
            errors.push(`Mini-jeu "${game.id}" (${round.id}) : promptAudioId "${round.promptAudioId}" absent.`);
          }
          let hasCorrect = false;
          for (const opt of round.options) {
            if (opt.isCorrect) hasCorrect = true;
            if (!(opt.mediaId in bundle.mediaRegistry)) {
              errors.push(`Mini-jeu "${game.id}" (${round.id}) : mediaId "${opt.mediaId}" absent.`);
            }
          }
          if (!hasCorrect) {
            errors.push(`Mini-jeu "${game.id}" (${round.id}) : aucune bonne réponse.`);
          }
        }
        for (const lvl of LEVELS) {
          for (const rid of game.config.perLevel[lvl].roundIds) {
            if (!roundIds.has(rid)) {
              errors.push(`Mini-jeu "${game.id}" : manche inconnue "${rid}" (niv. ${lvl}).`);
            }
          }
        }
      } else if (game.engine === 'compare') {
        if (!(game.config.femaleMediaId in bundle.mediaRegistry)) {
          errors.push(`Mini-jeu "${game.id}" : femaleMediaId "${game.config.femaleMediaId}" absent.`);
        }
        if (!(game.config.maleMediaId in bundle.mediaRegistry)) {
          errors.push(`Mini-jeu "${game.id}" : maleMediaId "${game.config.maleMediaId}" absent.`);
        }
        const chIds = new Set(game.config.challenges.map((c) => c.id));
        if (bundle.audioRegistry) {
          if (!hasAudio(game.config.speciesVariationAudioId)) {
            errors.push(`Mini-jeu "${game.id}" : speciesVariationAudioId absent.`);
          }
          for (const ch of game.config.challenges) {
            if (ch.promptAudioId && !hasAudio(ch.promptAudioId)) {
              errors.push(`Mini-jeu "${game.id}" (${ch.id}) : promptAudioId "${ch.promptAudioId}" absent.`);
            }
          }
        }
        for (const lvl of LEVELS) {
          for (const cid of game.config.perLevel[lvl].challengeIds) {
            if (!chIds.has(cid)) {
              errors.push(`Mini-jeu "${game.id}" : défi inconnu "${cid}" (niv. ${lvl}).`);
            }
          }
        }
      } else if (game.engine === 'true-false') {
        if (bundle.audioRegistry && !hasAudio(game.config.instructionAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : instructionAudioId "${game.config.instructionAudioId}" absent.`);
        }
        for (const item of game.config.items) {
          if (!(item.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mini-jeu "${game.id}" (${item.id}) : mediaId "${item.mediaId}" absent.`);
          }
        }
        for (const lvl of LEVELS) {
          const available = game.config.items.filter((it) => it.minLevel <= lvl).length;
          if (game.config.perLevel[lvl].count > available || game.config.perLevel[lvl].count < 1) {
            errors.push(`Mini-jeu "${game.id}" : count (${game.config.perLevel[lvl].count}) > ${available} (niv. ${lvl}).`);
          }
        }
      } else if (game.engine === 'odd-one-out') {
        if (bundle.audioRegistry && !hasAudio(game.config.instructionAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : instructionAudioId "${game.config.instructionAudioId}" absent.`);
        }
        for (const group of game.config.groups) {
          let intruderCount = 0;
          for (const opt of group.options) {
            if (opt.isIntruder) intruderCount += 1;
            if (!(opt.mediaId in bundle.mediaRegistry)) {
              errors.push(`Mini-jeu "${game.id}" (${group.id}) : mediaId "${opt.mediaId}" absent.`);
            }
          }
          if (intruderCount !== 1 || group.options.length < 3) {
            errors.push(`Mini-jeu "${game.id}" (${group.id}) : doit avoir >= 3 options et exactement 1 intrus.`);
          }
        }
        for (const lvl of LEVELS) {
          const available = game.config.groups.filter((g) => g.minLevel <= lvl).length;
          if (game.config.perLevel[lvl].roundCount > available || game.config.perLevel[lvl].roundCount < 1) {
            errors.push(`Mini-jeu "${game.id}" : roundCount invalide (niv. ${lvl}).`);
          }
        }
      } else if (game.engine === 'magnifier') {
        if (bundle.audioRegistry && !hasAudio(game.config.instructionAudioId)) {
          errors.push(`Mini-jeu "${game.id}" : instructionAudioId "${game.config.instructionAudioId}" absent.`);
        }
        if (bundle.audioRegistry && !hasAudio(game.config.viewer3dInstructionAudioId)) {
          errors.push(
            `Mini-jeu "${game.id}" : viewer3dInstructionAudioId "${game.config.viewer3dInstructionAudioId}" absent.`,
          );
        }
        if (game.config.models3d.length === 0) {
          errors.push(`Mini-jeu "${game.id}" : aucun modèle 3D configuré.`);
        }
        let total3dSpots = 0;
        for (const modelSpec of game.config.models3d) {
          const regEntry = bundle.modelRegistry?.[modelSpec.modelId];
          if (bundle.modelRegistry && !regEntry) {
            errors.push(`Mini-jeu "${game.id}" : modelId "${modelSpec.modelId}" absent de modelRegistry.`);
          }
          if (modelSpec.hotspots.length === 0) {
            errors.push(`Mini-jeu "${game.id}" (${modelSpec.modelId}) : aucun repère 3D défini.`);
          }
          for (const spot of modelSpec.hotspots) {
            total3dSpots += 1;
            if (regEntry && !(spot.anchorKey in regEntry.anchors)) {
              errors.push(
                `Mini-jeu "${game.id}" (${modelSpec.modelId}) : ancre "${spot.anchorKey}" absente de modelRegistry.`,
              );
            }
          }
        }
        let totalSpots = 0;
        for (const spec of game.config.specimens) {
          if (!(spec.mediaId in bundle.mediaRegistry)) {
            errors.push(`Mini-jeu "${game.id}" (${spec.id}) : mediaId "${spec.mediaId}" absent.`);
          }
          for (const spot of spec.hotspots) {
            totalSpots += 1;
            if (bundle.audioRegistry && spot.audioId && !hasAudio(spot.audioId)) {
              errors.push(`Mini-jeu "${game.id}" (${spot.id}) : audioId "${spot.audioId}" absent.`);
            }
          }
        }
        for (const lvl of LEVELS) {
          const req = game.config.perLevel[lvl].requiredDiscoveries;
          if (req < 1 || req > totalSpots || req > total3dSpots) {
            errors.push(`Mini-jeu "${game.id}" : requiredDiscoveries invalide (niv. ${lvl}).`);
          }
        }
      }
    }
  }

  // 4. Coordonnées atelier (zéro coordonnée fictive ni TODO)
  if (
    !bundle.contact.organization.trim() ||
    !bundle.contact.workshopTitle.trim() ||
    !bundle.contact.summary.trim() ||
    bundle.contact.fields.length === 0
  ) {
    errors.push('La configuration de contact atelier est incomplète.');
  }
  for (const field of bundle.contact.fields) {
    if (!field.label.trim() || !field.value.trim()) {
      errors.push(`Contact : le champ "${field.label || 'sans libellé'}" est vide.`);
    }
    for (const pattern of FAKE_CONTACT_PATTERNS) {
      if (pattern.test(field.value)) {
        errors.push(
          `Contact : valeur suspecte ou fictive détectée dans "${field.label}" (${field.value}).`,
        );
      }
    }
  }

  return errors;
}
