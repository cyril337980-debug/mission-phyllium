import { useState } from 'react';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import { MEDIA_REGISTRY, type MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type {
  HiddenObjectConfig,
  HiddenSceneConfig,
  HiddenSpotConfig,
  Level,
} from '@/core/content/types';
import { createRng, pickRandomSubset } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';

export interface HiddenObjectActivityProps {
  config: HiddenObjectConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface PreparedScene {
  id: string;
  title: string;
  backdrop: HiddenSceneConfig['backdrop'];
  spots: readonly HiddenSpotConfig[];
}

const BACKDROP_MEDIA: Record<HiddenSceneConfig['backdrop'], MediaId> = {
  bramble: 'scene-ronce',
  oak: 'scene-chene',
  canopy: 'scene-canopee',
  'forest-edge': 'scene-lisiere',
};

const SPRITE_MEDIA: Record<'female' | 'nymph' | 'male', MediaId> = {
  female: 'phyllium-sprite-femelle',
  male: 'phyllium-sprite-male',
  nymph: 'phyllium-sprite-jeune',
};

// Harmonisation chromatique douce de l'insecte selon l'éclairage réel du décor
const BACKDROP_TONE: Record<HiddenSceneConfig['backdrop'], string> = {
  bramble: 'brightness(0.86) saturate(0.86) contrast(0.98)',
  oak: 'brightness(0.85) saturate(0.82) hue-rotate(6deg)',
  canopy: 'brightness(0.9) saturate(0.9) contrast(0.97)',
  'forest-edge': 'brightness(0.93) saturate(0.92)',
};

function prepareScenes(config: HiddenObjectConfig, level: Level, seed?: number): PreparedScene[] {
  const rng = createRng(seed);
  const rules = config.perLevel[level];
  const chosenScenes = pickRandomSubset(config.scenes, rules.sceneCount, rng);
  return chosenScenes.map((scene) => ({
    id: scene.id,
    title: scene.title,
    backdrop: scene.backdrop,
    spots: pickRandomSubset(scene.spots, rules.insectsPerScene, rng),
  }));
}

export function HiddenObjectActivity({
  config,
  level,
  seed,
  onComplete,
}: HiddenObjectActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const [scenes] = useState(() => prepareScenes(config, level, seed));
  const [sceneIdx, setSceneIdx] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [missCount, setMissCount] = useState(0);
  const [manualHint, setManualHint] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; segments: readonly string[] } | null>(
    null,
  );

  const currentScene = scenes[sceneIdx]!;
  const rules = config.perLevel[level];
  const allFoundInScene = foundIds.length >= currentScene.spots.length;
  const isLastScene = sceneIdx >= scenes.length - 1;

  const backdropId = BACKDROP_MEDIA[currentScene.backdrop];
  const backdropEntry = MEDIA_REGISTRY[backdropId];

  const nextUnfound = currentScene.spots.find((s) => !foundIds.includes(s.id));
  const showHint = !allFoundInScene && (manualHint || missCount >= 2);

  const instruction = pickForLevel(
    {
      1: `Touche le phasme feuille caché (${currentScene.title}).`,
      2: `Trouve ${currentScene.spots.length} phasmes feuilles cachés (${currentScene.title}).`,
      3: `Scène ${sceneIdx + 1}/${scenes.length} — Repère ${currentScene.spots.length} phasmes dans « ${currentScene.title} ».`,
      4: `Scène ${sceneIdx + 1}/${scenes.length} — Observe finement les nervures pour localiser ${currentScene.spots.length} spécimens (${currentScene.title}).`,
    },
    level,
  );
  const instructionSegments = [ENGINE_SPEECH.hiddenInstructionByLevel[level], currentScene.title];

  const handleSpotClick = (spot: HiddenSpotConfig) => {
    if (foundIds.includes(spot.id)) return;
    const nextFound = [...foundIds, spot.id];
    setFoundIds(nextFound);
    setManualHint(false);
    if (soundEffects) ambientAudio.playSoftChime();

    const remaining = currentScene.spots.length - nextFound.length;
    const msg =
      remaining === 0
        ? ENGINE_SPEECH.hiddenAllFound
        : `Bien vu ! Encore ${remaining} phasme${remaining > 1 ? 's' : ''} à trouver ici.`;
    const spokenSegment =
      remaining === 0
        ? ENGINE_SPEECH.hiddenAllFound
        : (ENGINE_SPEECH.hiddenRemaining[Math.min(remaining, 5)] ??
          ENGINE_SPEECH.hiddenRemaining[5]!);
    setFeedback({ text: msg, segments: [spokenSegment] });
    if (autoRead && voiceEnabled) speak(msg, { segments: [spokenSegment] });
  };

  const handleFoliageMiss = () => {
    if (allFoundInScene) return;
    const nextMiss = missCount + 1;
    setMissCount(nextMiss);
    if (soundEffects) ambientAudio.playSoftTap();
    const isHintShown = nextMiss >= 2 && Boolean(nextUnfound);
    const msg =
      isHintShown && nextUnfound
        ? `Pas celui-ci ! Petit indice : cherche ${nextUnfound.hintLabel.toLowerCase()}.`
        : ENGINE_SPEECH.hiddenFoliageMiss;
    const segments =
      isHintShown && nextUnfound
        ? [ENGINE_SPEECH.hiddenNotThisOneHint, nextUnfound.hintLabel]
        : [ENGINE_SPEECH.hiddenFoliageMiss];
    setFeedback({ text: msg, segments });
  };

  const handleNextScene = () => {
    if (isLastScene) {
      onComplete();
      return;
    }
    setSceneIdx((i) => i + 1);
    setFoundIds([]);
    setMissCount(0);
    setManualHint(false);
    setFeedback(null);
  };

  return (
    <Card as="section" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Scène {sceneIdx + 1} sur {scenes.length} · Trouvés : {foundIds.length} / {currentScene.spots.length}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            {instruction}
          </h2>
        </div>
        <ListenButton text={instruction} segments={instructionSegments} />
      </div>

      {/* Scène photographique HD interactive */}
      <div
        onClick={handleFoliageMiss}
        className="relative w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden rounded-2xl border border-sage bg-forest-deep select-none shadow-inner"
      >
        <img
          src={`./media/photos/${backdropEntry.photo}`}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
        />

        {currentScene.spots.map((spot) => {
          const isFound = foundIds.includes(spot.id);
          const isHintTarget = showHint && nextUnfound?.id === spot.id;
          const variant = spot.variant ?? 'female';
          const spriteEntry = MEDIA_REGISTRY[SPRITE_MEDIA[variant]];

          return (
            <button
              key={spot.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSpotClick(spot);
              }}
              aria-label={
                isFound
                  ? `Phasme déjà repéré : ${spot.hintLabel}`
                  : `Phasme feuille camouflé (${spot.hintLabel})`
              }
              style={{
                left: `${spot.xPct}%`,
                top: `${spot.yPct}%`,
                transform: `translate(-50%, -50%) rotate(${spot.rotateDeg}deg)`,
                opacity: isFound ? 1 : rules.blendOpacity,
              }}
              className={`absolute z-10 flex min-w-[var(--target-min)] min-h-[var(--target-min)] h-20 w-16 sm:h-24 sm:w-20 items-center justify-center rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper ${
                isFound
                  ? 'ring-3 ring-paper/95 bg-forest/20 shadow-[0_0_0_6px_rgba(48,77,60,0.45)] scale-105'
                  : isHintTarget
                    ? 'bg-blush-soft/40 ring-3 ring-dashed ring-paper animate-pulse'
                    : 'hover:bg-paper/10'
              }`}
            >
              <span className="animate-leaf-sway block h-full w-full p-1">
                <img
                  src={`./media/photos/${spriteEntry.photo}`}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="h-full w-full object-contain pointer-events-none select-none"
                  style={{
                    filter: isFound
                      ? 'drop-shadow(0 5px 10px rgba(15, 32, 18, 0.58))'
                      : `${BACKDROP_TONE[currentScene.backdrop]} drop-shadow(0 4px 7px rgba(15, 32, 18, 0.45))`,
                  }}
                />
              </span>
            </button>
          );
        })}

        <p className="pointer-events-none absolute bottom-2 right-2.5 z-10 rounded-full bg-paper/85 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-medium text-forest-deep shadow-xs">
          {backdropEntry.credit} · Spécimens : Doublebears · CC BY-SA 4.0
        </p>
      </div>

      {feedback ? (
        <div
          aria-live="polite"
          className={`rounded-xl border px-4 py-2.5 space-y-2 ${
            allFoundInScene
              ? 'bg-sage-soft border-forest text-forest-deep'
              : 'bg-beige border-border-warm text-forest'
          }`}
        >
          <p className="text-sm sm:text-base font-medium">{feedback.text}</p>
          <ListenButton text={feedback.text} segments={feedback.segments} label="Réécouter" />
        </div>
      ) : null}

      {showHint && nextUnfound ? (
        <p className="text-xs sm:text-sm text-earth-ink">
          <strong>Indice :</strong> {nextUnfound.hintLabel}.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {!allFoundInScene ? (
          <Button
            variant="secondary"
            onClick={() => {
              setManualHint(true);
              if (nextUnfound) {
                const hintMsg = `Indice : regarde ${nextUnfound.hintLabel.toLowerCase()}.`;
                const segments = [ENGINE_SPEECH.hintPrefix, nextUnfound.hintLabel];
                setFeedback({ text: hintMsg, segments });
                if (autoRead && voiceEnabled) speak(hintMsg, { segments });
              }
            }}
          >
            Un petit indice
          </Button>
        ) : (
          <Button variant="primary" icon={<CheckIcon className="w-5 h-5" />} onClick={handleNextScene}>
            {isLastScene ? 'Valider ma découverte →' : 'Scène suivante →'}
          </Button>
        )}
      </div>
    </Card>
  );
}
