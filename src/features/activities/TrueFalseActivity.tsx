import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, TrueFalseConfig, TrueFalseItemConfig } from '@/core/content/types';
import { createRng, pickRandomSubset, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface TrueFalseActivityProps {
  config: TrueFalseConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

function drawBalancedQuestions(
  config: TrueFalseConfig,
  level: Level,
  seed?: number,
): TrueFalseItemConfig[] {
  const count = config.perLevel[level].count;
  const eligible = config.items.filter((item) => item.minLevel <= level);
  const trues = eligible.filter((item) => item.isTrue);
  const falses = eligible.filter((item) => !item.isTrue);
  const rng = createRng(seed);

  const half = Math.floor(count / 2);
  const pickedTrue = pickRandomSubset(trues, Math.min(half, trues.length), rng);
  const pickedFalse = pickRandomSubset(
    falses,
    Math.min(count - pickedTrue.length, falses.length),
    rng,
  );
  const selectedIds = new Set([...pickedTrue, ...pickedFalse].map((x) => x.id));
  const missing = count - selectedIds.size;
  const extras =
    missing > 0
      ? pickRandomSubset(
          eligible.filter((x) => !selectedIds.has(x.id)),
          missing,
          rng,
        )
      : [];

  return shuffleArray([...pickedTrue, ...pickedFalse, ...extras], rng);
}

export function TrueFalseActivity({ config, level, seed, onComplete }: TrueFalseActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const [questions] = useState(() => drawBalancedQuestions(config, level, seed));
  const [index, setIndex] = useState(0);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'retry';
    text: string;
    segments: readonly string[];
  } | null>(null);

  const current = questions[index]!;
  const isLast = index >= questions.length - 1;
  const instructionText = pickForLevel(config.instruction, level);
  const statementText = pickForLevel(current.statement, level);
  const hintText = pickForLevel(current.hint, level);
  const explanationText = pickForLevel(current.explanation, level);

  const evaluate = (answer: boolean) => {
    if (solved) return;
    if (answer === current.isTrue) {
      setSolved(true);
      setWrongAttempt(false);
      if (soundEffects) ambientAudio.playSoftChime();
      setFeedback({ kind: 'ok', text: explanationText, segments: [explanationText] });
      if (autoRead && voiceEnabled) speak(explanationText);
    } else {
      setWrongAttempt(true);
      if (soundEffects) ambientAudio.playSoftTap();
      const msg = `Réfléchissons ensemble… Indice : ${hintText}`;
      const segments = [ENGINE_SPEECH.thinkTogetherHintPrefix, hintText];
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
    setWrongAttempt(false);
    setSolved(false);
    setFeedback(null);
  };

  return (
    <Card
      as="section"
      className="space-y-5"
      onKeyDown={(e) => {
        if (solved) return;
        if (e.key === 'ArrowLeft') evaluate(true);
        else if (e.key === 'ArrowRight') evaluate(false);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Affirmation {index + 1} sur {questions.length}
          </p>
          <p className="text-sm sm:text-base font-medium text-earth-ink">{instructionText}</p>
        </div>
        <ListenButton
          text={instructionText}
          audioId={resolveLevelAudioId(config.instructionAudioId, level)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5">
          <MediaFrame mediaId={current.mediaId as MediaId} showCaption showCredit />
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-4 sm:p-5 space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-forest leading-snug">
              « {statementText} »
            </h2>
            <ListenButton text={statementText} label="Écouter l’affirmation" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Choix Vrai ou Faux">
            <button
              type="button"
              disabled={solved && !current.isTrue}
              onClick={() => evaluate(true)}
              className={`min-h-[var(--target-min)] rounded-2xl border-2 px-5 py-3.5 text-left font-display text-lg font-semibold transition-all cursor-pointer disabled:cursor-default ${
                solved && current.isTrue
                  ? 'border-forest bg-forest text-paper'
                  : wrongAttempt && !current.isTrue
                    ? 'border-blush bg-blush-soft text-forest-deep'
                    : 'border-sage bg-paper text-forest hover:bg-sage-tint hover:border-forest'
              }`}
            >
              ✓ Vrai
            </button>

            <button
              type="button"
              disabled={solved && current.isTrue}
              onClick={() => evaluate(false)}
              className={`min-h-[var(--target-min)] rounded-2xl border-2 px-5 py-3.5 text-left font-display text-lg font-semibold transition-all cursor-pointer disabled:cursor-default ${
                solved && !current.isTrue
                  ? 'border-forest bg-forest text-paper'
                  : wrongAttempt && current.isTrue
                    ? 'border-blush bg-blush-soft text-forest-deep'
                    : 'border-earth/45 bg-paper text-forest hover:bg-beige hover:border-forest'
              }`}
            >
              ✕ Faux
            </button>
          </div>

          {!solved ? (
            <p className="text-xs text-earth-ink">
              Astuce clavier : flèche ← (Vrai) ou → (Faux). Aucun essai pénalisé !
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

          {solved ? (
            <Button
              variant="primary"
              size="lg"
              icon={<CheckIcon className="w-5 h-5" />}
              onClick={handleNext}
              className="w-full sm:w-auto"
            >
              {isLast ? 'Terminer le quiz →' : 'Affirmation suivante →'}
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
