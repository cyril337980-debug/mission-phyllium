import { useState, type KeyboardEvent } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import {
  ENGINE_SPEECH,
  buildRiddleCorrectPrefix,
  buildRiddleWrongPrefix,
} from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, RiddleAnimalConfig, RiddleConfig } from '@/core/content/types';
import { createRng, pickRandomSubset, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface RiddleActivityProps {
  config: RiddleConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface PreparedRiddleRound {
  target: RiddleAnimalConfig;
  choices: readonly RiddleAnimalConfig[];
}

function buildRiddleRounds(
  config: RiddleConfig,
  level: Level,
  seed?: number,
): PreparedRiddleRound[] {
  const rules = config.perLevel[level];
  const rng = createRng(seed);
  const targets = pickRandomSubset(config.animals, rules.roundCount, rng);

  return targets.map((target, idx) => {
    const others = config.animals.filter((a) => a.id !== target.id);
    const decoys = pickRandomSubset(
      others,
      rules.choiceCount - 1,
      createRng((seed ?? 19) + idx * 17),
    );
    const choices = shuffleArray([target, ...decoys], createRng((seed ?? 19) + idx * 29));
    return { target, choices };
  });
}

export function RiddleActivity({ config, level, seed, onComplete }: RiddleActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const rules = config.perLevel[level];
  const [rounds] = useState(() => buildRiddleRounds(config, level, seed));
  const [roundIdx, setRoundIdx] = useState(0);
  const [visibleClues, setVisibleClues] = useState(rules.initialCluesVisible);
  const [triedWrongId, setTriedWrongId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; segments: readonly string[] } | null>(
    null,
  );

  const current = rounds[roundIdx]!;
  const isLast = roundIdx >= rounds.length - 1;
  const instructionText = pickForLevel(config.instruction, level);
  const clueTexts = current.target.clues
    .slice(0, visibleClues)
    .map((clue) => pickForLevel(clue, level));
  const revealNote = pickForLevel(current.target.revealNote, level);

  const handleRevealMore = () => {
    setVisibleClues((prev) => {
      const next = Math.min(current.target.clues.length, prev + 1);
      if (autoRead && voiceEnabled && next > prev) {
        const nextText = pickForLevel(current.target.clues[next - 1]!, level);
        speak(`Nouvel indice : ${nextText}`, {
          segments: [ENGINE_SPEECH.newCluePrefix, nextText],
        });
      }
      return next;
    });
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const handleChoose = (choice: RiddleAnimalConfig) => {
    if (solved) return;
    if (choice.id === current.target.id) {
      setSolved(true);
      setTriedWrongId(null);
      if (soundEffects) ambientAudio.playSoftChime();
      const msg = `Bravo ! C’est ${choice.label} ! ${revealNote}`;
      const segments = [buildRiddleCorrectPrefix(choice.label), revealNote];
      setFeedback({ text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    } else {
      setTriedWrongId(choice.id);
      if (soundEffects) ambientAudio.playSoftTap();
      let nextClues = visibleClues;
      if (visibleClues < current.target.clues.length) {
        nextClues = visibleClues + 1;
        setVisibleClues(nextClues);
      }
      const latestClue = pickForLevel(current.target.clues[nextClues - 1]!, level);
      const msg = `Ce n’est pas ${choice.label}. Regarde cet indice : ${latestClue}`;
      const segments = [buildRiddleWrongPrefix(choice.label), latestClue];
      setFeedback({ text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    }
  };

  const handleKeyNavigation = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const parent = e.currentTarget.parentElement;
    if (!parent) return;
    const buttons = Array.from(
      parent.querySelectorAll<HTMLButtonElement>('button[data-riddle-choice="true"]'),
    );
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      buttons[(idx + 1) % buttons.length]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      buttons[(idx - 1 + buttons.length) % buttons.length]?.focus();
    }
  };

  const handleNextRound = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setRoundIdx((i) => i + 1);
    setVisibleClues(rules.initialCluesVisible);
    setTriedWrongId(null);
    setSolved(false);
    setFeedback(null);
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Devinette {roundIdx + 1} sur {rounds.length} · Indices affichés : {visibleClues} /{' '}
            {current.target.clues.length}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            {instructionText}
          </h2>
        </div>
        <ListenButton
          text={instructionText}
          audioId={resolveLevelAudioId(config.instructionAudioId, level)}
        />
      </div>

      {/* Panneau des indices progressifs */}
      <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-deep">
            Indices d’observation
          </p>
          {!solved && visibleClues < current.target.clues.length ? (
            <Button variant="secondary" size="md" onClick={handleRevealMore}>
              Afficher un indice en plus
            </Button>
          ) : null}
        </div>

        <ol className="space-y-2">
          {clueTexts.map((text, idx) => (
            <li
              key={`clue-${idx + 1}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-warm bg-paper p-3"
            >
              <p className="text-sm sm:text-base font-medium text-forest flex-1 min-w-[200px]">
                <span className="inline-block rounded-full bg-sage-soft px-2 py-0.5 text-xs font-bold text-forest-deep mr-2">
                  Indice {idx + 1}
                </span>
                {text}
              </p>
              <ListenButton text={text} label="Écouter" />
            </li>
          ))}
        </ol>
      </div>

      {/* Grille des photographies candidates */}
      <div
        className={`grid gap-4 ${
          current.choices.length === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2'
        }`}
        role="group"
        aria-label="Animaux proposés pour la devinette"
      >
        {current.choices.map((choice, idx) => {
          const isSolvedThis = solved && choice.id === current.target.id;
          const isTriedWrong = triedWrongId === choice.id;

          return (
            <button
              key={choice.id}
              type="button"
              data-riddle-choice="true"
              disabled={solved && !isSolvedThis}
              onClick={() => handleChoose(choice)}
              onKeyDown={(e) => handleKeyNavigation(e, idx)}
              className={`group flex flex-col gap-2.5 rounded-2xl border-2 p-3 text-left transition-all cursor-pointer disabled:cursor-default ${
                isSolvedThis
                  ? 'border-forest bg-sage-soft shadow-sm'
                  : isTriedWrong
                    ? 'border-blush bg-blush-soft/75'
                    : 'border-border-warm bg-paper hover:border-forest hover:bg-sage-tint/60'
              }`}
            >
              <MediaFrame
                mediaId={choice.mediaId as MediaId}
                showCaption={false}
                showCredit={false}
              />
              <div className="flex items-center justify-between gap-2 px-1 min-h-[var(--target-min)]">
                <span className="font-display text-base sm:text-lg font-semibold text-forest">
                  {choice.label}
                </span>
                {isSolvedThis ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-paper shrink-0">
                    <CheckIcon className="w-3.5 h-3.5" />
                    <span>Trouvé</span>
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
          className={`rounded-2xl border p-4 space-y-2 ${
            solved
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
          onClick={handleNextRound}
          className="w-full sm:w-auto"
        >
          {isLast ? 'Terminer les devinettes →' : 'Devinette suivante →'}
        </Button>
      ) : null}
    </Card>
  );
}
