import { useState, type KeyboardEvent } from 'react';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type {
  Level,
  OddOneOutConfig,
  OddOneOutGroupConfig,
  OddOneOutOptionConfig,
} from '@/core/content/types';
import { createRng, pickRandomSubset, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface OddOneOutActivityProps {
  config: OddOneOutConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface PreparedOddRound {
  group: OddOneOutGroupConfig;
  options: readonly OddOneOutOptionConfig[];
}

function buildOddRounds(
  config: OddOneOutConfig,
  level: Level,
  seed?: number,
): PreparedOddRound[] {
  const rules = config.perLevel[level];
  const eligible = config.groups.filter((g) => g.minLevel <= level);
  const rng = createRng(seed);
  const picked = pickRandomSubset(eligible, rules.roundCount, rng);

  return picked.map((group, idx) => {
    const intruder = group.options.find((o) => o.isIntruder)!;
    const regulars = group.options.filter((o) => !o.isIntruder);
    const keepRegulars = pickRandomSubset(
      regulars,
      Math.max(2, rules.optionsPerRound - 1),
      createRng((seed ?? 7) + idx * 31),
    );
    const options = shuffleArray([intruder, ...keepRegulars], createRng((seed ?? 7) + idx * 43));
    return { group, options };
  });
}

export function OddOneOutActivity({ config, level, seed, onComplete }: OddOneOutActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const [rounds] = useState(() => buildOddRounds(config, level, seed));
  const [roundIdx, setRoundIdx] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [triedId, setTriedId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; segments: readonly string[] } | null>(
    null,
  );

  const current = rounds[roundIdx]!;
  const isLast = roundIdx >= rounds.length - 1;
  const instructionText = pickForLevel(config.instruction, level);
  const promptText = pickForLevel(current.group.prompt, level);
  const hintText = pickForLevel(current.group.hint, level);
  const noteText = pickForLevel(current.group.scientificNote, level);

  const handleChoose = (opt: OddOneOutOptionConfig) => {
    if (solved) return;
    setTriedId(opt.id);
    const fb = pickForLevel(opt.feedback, level);

    if (opt.isIntruder) {
      setSolved(true);
      if (soundEffects) ambientAudio.playSoftChime();
      const msg = `${fb} ${noteText}`;
      const segments = [fb, noteText];
      setFeedback({ text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      const msg = nextWrong >= 2 ? `${fb} Indice : ${hintText}` : fb;
      const segments = nextWrong >= 2 ? [fb, ENGINE_SPEECH.hintPrefix, hintText] : [fb];
      setFeedback({ text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    }
  };

  const handleKeyNavigation = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const parent = e.currentTarget.parentElement;
    if (!parent) return;
    const buttons = Array.from(
      parent.querySelectorAll<HTMLButtonElement>('button[data-odd-option="true"]'),
    );
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      buttons[(idx + 1) % buttons.length]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      buttons[(idx - 1 + buttons.length) % buttons.length]?.focus();
    }
  };

  const handleNext = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setRoundIdx((i) => i + 1);
    setWrongCount(0);
    setTriedId(null);
    setSolved(false);
    setFeedback(null);
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Série {roundIdx + 1} sur {rounds.length} · {instructionText}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">{promptText}</h2>
        </div>
        <ListenButton
          text={`${instructionText} ${promptText}`}
          segments={[instructionText, promptText]}
        />
      </div>

      <div
        className={`grid gap-4 ${
          current.options.length === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2'
        }`}
        role="group"
        aria-label="Photographies à comparer"
      >
        {current.options.map((opt, idx) => {
          const isSolvedThis = solved && opt.isIntruder;
          const isTriedWrong = triedId === opt.id && !opt.isIntruder;
          return (
            <button
              key={opt.id}
              type="button"
              data-odd-option="true"
              disabled={solved && !opt.isIntruder}
              onClick={() => handleChoose(opt)}
              onKeyDown={(e) => handleKeyNavigation(e, idx)}
              className={`group flex flex-col gap-2.5 rounded-2xl border-2 p-3 text-left transition-all cursor-pointer disabled:cursor-default ${
                isSolvedThis
                  ? 'border-forest bg-sage-soft shadow-sm'
                  : isTriedWrong
                    ? 'border-blush bg-blush-soft/75'
                    : 'border-border-warm bg-paper hover:border-forest hover:bg-sage-tint/60'
              }`}
            >
              <MediaFrame mediaId={opt.mediaId as MediaId} showCaption={false} showCredit={false} />
              <div className="flex items-center justify-between gap-2 px-1 min-h-[var(--target-min)]">
                <span className="font-display text-base sm:text-lg font-semibold text-forest">
                  {opt.label}
                </span>
                {isSolvedThis ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-paper shrink-0">
                    <CheckIcon className="w-3.5 h-3.5" />
                    <span>Intrus</span>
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
          onClick={handleNext}
          className="w-full sm:w-auto"
        >
          {isLast ? 'Terminer L’intrus →' : 'Série suivante →'}
        </Button>
      ) : null}
    </Card>
  );
}
