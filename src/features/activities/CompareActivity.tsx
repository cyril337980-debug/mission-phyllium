import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type {
  CompareChallengeChoice,
  CompareChallengeConfig,
  CompareConfig,
  Level,
} from '@/core/content/types';
import { createRng, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface CompareActivityProps {
  config: CompareConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

export function CompareActivity({ config, level, seed, onComplete }: CompareActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const [challenges] = useState<CompareChallengeConfig[]>(() => {
    const base = config.perLevel[level].challengeIds
      .map((id) => config.challenges.find((c) => c.id === id))
      .filter((c): c is CompareChallengeConfig => Boolean(c));
    if (!config.shuffleChallenges) return base;
    return shuffleArray(base, createRng(seed));
  });

  const [index, setIndex] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'retry';
    text: string;
    segments: readonly string[];
  } | null>(null);

  const current = challenges[index]!;
  const isLast = index >= challenges.length - 1;
  const promptText = pickForLevel(current.prompt, level);
  const variationText = pickForLevel(config.speciesVariationNote, level);

  const evaluateChoice = (choice: CompareChallengeChoice) => {
    if (solvedCurrent) return;
    setChosenId(choice.id);

    if (choice.isCorrect) {
      setSolvedCurrent(true);
      if (soundEffects) ambientAudio.playSoftChime();
      const fb = pickForLevel(choice.feedback, level);
      setFeedback({ kind: 'ok', text: fb, segments: [fb] });
      if (autoRead && voiceEnabled) speak(fb);
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      const fb = pickForLevel(choice.feedback, level);
      const hint = pickForLevel(current.hint, level);
      const msg = nextWrong >= 2 ? `${fb} Indice : ${hint}` : fb;
      const segments = nextWrong >= 2 ? [fb, ENGINE_SPEECH.hintPrefix, hint] : [fb];
      setFeedback({ kind: 'retry', text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    }
  };

  const handleNext = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setIndex((i) => i + 1);
    setWrongCount(0);
    setChosenId(null);
    setSolvedCurrent(false);
    setFeedback(null);
  };

  return (
    <Card
      as="section"
      className="space-y-5"
      onKeyDown={(e) => {
        if (solvedCurrent || current.choices.length !== 2) return;
        if (e.key === 'ArrowLeft') evaluateChoice(current.choices[0]!);
        else if (e.key === 'ArrowRight') evaluateChoice(current.choices[1]!);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Défi d’observation {index + 1} sur {challenges.length}
          </p>
          <p className="text-sm font-medium text-earth-ink">
            Observe les deux spécimens de référence pour répondre.
          </p>
        </div>
        <ListenButton
          text={variationText}
          audioId={resolveLevelAudioId(config.speciesVariationAudioId, level)}
          label="Rappel scientifique"
        />
      </div>

      {/* Planches de référence toujours visibles pour comparer */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-xl border border-sage bg-beige/45 p-2.5 space-y-1.5">
          <MediaFrame
            mediaId={config.femaleMediaId as MediaId}
            showCaption={false}
            showCredit={false}
          />
          <p className="text-center font-display text-xs sm:text-sm font-semibold text-forest">
            Femelle adulte
          </p>
        </div>
        <div className="rounded-xl border border-sage bg-beige/45 p-2.5 space-y-1.5">
          <MediaFrame
            mediaId={config.maleMediaId as MediaId}
            showCaption={false}
            showCredit={false}
          />
          <p className="text-center font-display text-xs sm:text-sm font-semibold text-forest">
            Mâle adulte
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
          {promptText}
        </h2>
        <ListenButton
          text={promptText}
          audioId={
            current.promptAudioId
              ? resolveLevelAudioId(current.promptAudioId, level)
              : undefined
          }
          label="Écouter la question"
        />
      </div>

      <div
        className={`grid gap-3 ${
          current.choices.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {current.choices.map((choice) => {
          const isSolvedThis = solvedCurrent && choice.isCorrect;
          const isTriedWrong = chosenId === choice.id && !choice.isCorrect;
          return (
            <button
              key={choice.id}
              type="button"
              disabled={solvedCurrent && !choice.isCorrect}
              onClick={() => evaluateChoice(choice)}
              className={`flex min-h-[var(--target-min)] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left font-display text-base sm:text-lg font-semibold transition-all cursor-pointer disabled:cursor-default ${
                isSolvedThis
                  ? 'border-forest bg-forest text-paper'
                  : isTriedWrong
                    ? 'border-blush bg-blush-soft text-forest-deep'
                    : 'border-border-warm bg-paper text-forest hover:border-forest hover:bg-sage-tint'
              }`}
            >
              <span>{choice.label}</span>
              {isSolvedThis ? <CheckIcon className="w-5 h-5 shrink-0" /> : null}
            </button>
          );
        })}
      </div>

      {current.choices.length === 2 && !solvedCurrent ? (
        <p className="text-xs text-earth-ink">
          Astuce clavier : utilise les flèches ← (femelle) et → (mâle), ou touche un bouton.
        </p>
      ) : null}

      {feedback ? (
        <div
          aria-live="polite"
          className={`rounded-2xl border p-4 space-y-2 ${
            feedback.kind === 'ok'
              ? 'bg-sage-soft border-forest text-forest-deep'
              : 'bg-blush-soft border-blush text-forest-deep'
          }`}
        >
          <p className="text-sm sm:text-base font-medium leading-snug">{feedback.text}</p>
          <ListenButton text={feedback.text} segments={feedback.segments} label="Réécouter" />
        </div>
      ) : null}

      {solvedCurrent ? (
        <Button
          variant="primary"
          size="lg"
          icon={<CheckIcon className="w-5 h-5" />}
          onClick={handleNext}
          className="w-full sm:w-auto"
        >
          {isLast ? 'Valider mes observations →' : 'Question suivante →'}
        </Button>
      ) : null}
    </Card>
  );
}
