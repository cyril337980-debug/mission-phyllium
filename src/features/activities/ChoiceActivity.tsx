import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import { MEDIA_REGISTRY, type MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { ChoiceConfig, ChoiceOptionConfig, ChoiceRoundConfig, Level } from '@/core/content/types';
import { createRng, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface ChoiceActivityProps {
  config: ChoiceConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface PreparedChoiceRound {
  round: ChoiceRoundConfig;
  options: readonly ChoiceOptionConfig[];
}

export function ChoiceActivity({ config, level, seed, onComplete }: ChoiceActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const [rounds] = useState<PreparedChoiceRound[]>(() => {
    const baseIds = config.perLevel[level].roundIds;
    const roundRng = createRng(seed !== undefined ? seed + 7919 : undefined);
    const sampleCount = config.sampleRoundCount?.[level];
    const orderedIds =
      config.shuffleRounds || sampleCount !== undefined
        ? shuffleArray([...baseIds], roundRng)
        : baseIds;
    const selectedIds =
      sampleCount !== undefined && sampleCount < orderedIds.length
        ? orderedIds.slice(0, sampleCount)
        : orderedIds;
    return selectedIds.flatMap((id, idx) => {
      const round = config.rounds.find((r) => r.id === id);
      if (!round) return [];
      const allowedOptionIds = round.optionIdsPerLevel?.[level];
      const filteredOptions = allowedOptionIds
        ? allowedOptionIds
            .map((optId) => round.options.find((o) => o.id === optId))
            .filter((o): o is ChoiceOptionConfig => Boolean(o))
        : [...round.options];
      const rng = createRng(seed !== undefined ? seed + idx * 31 : undefined);
      return [
        {
          round,
          options: shuffleArray(filteredOptions, rng),
        },
      ];
    });
  });

  const [roundIdx, setRoundIdx] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [testedOptionId, setTestedOptionId] = useState<string | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'retry';
    text: string;
    segments: readonly string[];
  } | null>(null);

  const current = rounds[roundIdx]!;
  const isLast = roundIdx >= rounds.length - 1;
  const ruleText = pickForLevel(config.ruleReminder, level);
  const promptText = pickForLevel(current.round.prompt, level);
  const noteText = pickForLevel(current.round.scientificNote, level);

  const handleChoose = (opt: ChoiceOptionConfig) => {
    if (solvedCurrent) return;
    setTestedOptionId(opt.id);

    if (opt.isCorrect) {
      setSolvedCurrent(true);
      if (soundEffects) ambientAudio.playSoftChime();
      const fb = pickForLevel(opt.feedback, level);
      const segments = [fb, noteText];
      setFeedback({ kind: 'ok', text: fb, segments });
      if (autoRead && voiceEnabled) {
        speak(`${fb} ${noteText}`, { segments });
      }
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      const fb = pickForLevel(opt.feedback, level);
      const hint = pickForLevel(current.round.hint, level);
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
    setRoundIdx((i) => i + 1);
    setWrongCount(0);
    setTestedOptionId(null);
    setSolvedCurrent(false);
    setFeedback(null);
  };

  const handleKeyNavigation = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const container = e.currentTarget.parentElement;
    if (!container) return;
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button[data-choice-btn]'));
    if (buttons.length === 0) return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % buttons.length
        : (idx - 1 + buttons.length) % buttons.length;
    buttons[nextIdx]?.focus();
  };

  const correctOption = current.options.find((o) => o.isCorrect);
  const creditEntry = correctOption ? MEDIA_REGISTRY[correctOption.mediaId as MediaId] : undefined;

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Observation {roundIdx + 1} sur {rounds.length}
          </p>
          <p className="text-sm sm:text-base font-semibold text-forest">{ruleText}</p>
        </div>
        <ListenButton
          text={ruleText}
          audioId={resolveLevelAudioId(config.ruleAudioId, level)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
          {promptText}
        </h2>
        <ListenButton
          text={promptText}
          audioId={
            current.round.promptAudioId
              ? resolveLevelAudioId(current.round.promptAudioId, level)
              : undefined
          }
          label="Écouter la question"
        />
      </div>

      {/* Grille des photographies cliquables */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {current.options.map((opt, idx) => {
          const isChosen = testedOptionId === opt.id;
          const isSolvedThis = solvedCurrent && opt.isCorrect;
          const showInsectOverlay =
            Boolean(config.overlayInsect) && (isChosen || isSolvedThis);

          return (
            <button
              key={opt.id}
              type="button"
              data-choice-btn="true"
              disabled={solvedCurrent && !opt.isCorrect}
              onClick={() => handleChoose(opt)}
              onKeyDown={(e) => handleKeyNavigation(e, idx)}
              className={`group flex flex-col gap-2.5 rounded-2xl border-2 p-3 text-left transition-all cursor-pointer disabled:cursor-default ${
                isSolvedThis
                  ? 'border-forest bg-sage-soft shadow-sm'
                  : isChosen && !opt.isCorrect
                    ? 'border-blush bg-blush-soft/70'
                    : 'border-border-warm bg-paper hover:border-forest hover:bg-sage-tint/60'
              }`}
            >
              <div className="relative w-full">
                <MediaFrame
                  mediaId={opt.mediaId as MediaId}
                  showCaption={false}
                  showCredit={false}
                />
                {showInsectOverlay ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <img
                      src={`./media/photos/${MEDIA_REGISTRY['phyllium-sprite-femelle'].photo}`}
                      alt=""
                      draggable={false}
                      className="w-24 h-32 object-contain -rotate-12 select-none pointer-events-none"
                      style={{
                        opacity: opt.isCorrect ? 0.93 : 1,
                        filter: opt.isCorrect
                          ? 'brightness(0.92) saturate(0.9) drop-shadow(0 4px 8px rgba(15, 32, 18, 0.5))'
                          : 'drop-shadow(0 5px 10px rgba(15, 32, 18, 0.55))',
                      }}
                    />
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2 px-1 min-h-[var(--target-min)]">
                <span className="font-display text-base sm:text-lg font-semibold text-forest">
                  {opt.label}
                </span>
                {isSolvedThis ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-paper shrink-0">
                    <CheckIcon className="w-3.5 h-3.5" />
                    <span>Adapté</span>
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div
          aria-live="polite"
          className={`rounded-2xl border p-4 space-y-2.5 ${
            feedback.kind === 'ok'
              ? 'bg-sage-soft border-forest text-forest-deep'
              : 'bg-blush-soft border-blush text-forest-deep'
          }`}
        >
          <p className="text-sm sm:text-base font-semibold leading-snug">{feedback.text}</p>
          {feedback.kind === 'ok' ? (
            <>
              <p className="text-xs sm:text-sm text-forest leading-relaxed">
                <strong>À retenir :</strong> {noteText}
              </p>
              {creditEntry ? (
                <p className="text-[11px] text-earth-ink">{creditEntry.credit}</p>
              ) : null}
            </>
          ) : null}
          <ListenButton
            text={feedback.kind === 'ok' ? `${feedback.text} ${noteText}` : feedback.text}
            segments={feedback.segments}
            label="Réécouter"
          />
        </div>
      ) : (
        <p className="text-xs text-earth-ink">
          Touche ou clique sur une image pour tester ta réponse (navigation clavier : Tab puis flèches ← / →).
        </p>
      )}

      {solvedCurrent ? (
        <Button
          variant="primary"
          size="lg"
          icon={<CheckIcon className="w-5 h-5" />}
          onClick={handleNext}
          className="w-full sm:w-auto"
        >
          {isLast ? 'Terminer l’observation →' : 'Étape suivante →'}
        </Button>
      ) : null}
    </Card>
  );
}
