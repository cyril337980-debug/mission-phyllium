import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type {
  Level,
  ScenarioConfig,
  ScenarioOptionConfig,
  ScenarioSituationConfig,
} from '@/core/content/types';
import { createRng, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface ScenarioActivityProps {
  config: ScenarioConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface PreparedSituation {
  situation: ScenarioSituationConfig;
  options: readonly ScenarioOptionConfig[];
}

export function ScenarioActivity({
  config,
  level,
  seed,
  onComplete,
}: ScenarioActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const [situations] = useState<PreparedSituation[]>(() => {
    return config.perLevel[level].situationIds.flatMap((id, idx) => {
      const sit = config.situations.find((s) => s.id === id);
      if (!sit) return [];
      const allowed = sit.optionIdsPerLevel?.[level];
      const filtered = allowed
        ? allowed
            .map((oid) => sit.options.find((o) => o.id === oid))
            .filter((o): o is ScenarioOptionConfig => Boolean(o))
        : [...sit.options];
      const rng = createRng(seed !== undefined ? seed + idx * 19 : undefined);
      return [
        {
          situation: sit,
          options: shuffleArray(filtered, rng),
        },
      ];
    });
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

  const current = situations[index]!;
  const isLast = index >= situations.length - 1;
  const ruleText = pickForLevel(config.ruleReminder, level);
  const situationText = pickForLevel(current.situation.situation, level);
  const takeawayText = pickForLevel(current.situation.takeaway, level);

  const handleChoose = (opt: ScenarioOptionConfig) => {
    if (solvedCurrent) return;
    setChosenId(opt.id);

    if (opt.isRespectful) {
      setSolvedCurrent(true);
      if (soundEffects) ambientAudio.playSoftChime();
      const fb = pickForLevel(opt.feedback, level);
      const segments = [fb, takeawayText];
      setFeedback({ kind: 'ok', text: fb, segments });
      if (autoRead && voiceEnabled) {
        speak(`${fb} ${takeawayText}`, { segments });
      }
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      const fb = pickForLevel(opt.feedback, level);
      const hint = pickForLevel(current.situation.hint, level);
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
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Situation {index + 1} sur {situations.length} · {current.situation.badge}
          </p>
          <p className="text-sm sm:text-base font-semibold text-forest">{ruleText}</p>
        </div>
        <ListenButton
          text={ruleText}
          audioId={resolveLevelAudioId(config.ruleAudioId, level)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-5">
          <MediaFrame
            mediaId={current.situation.mediaId as MediaId}
            showCaption={true}
            showCredit={true}
          />
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="space-y-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-forest">
              {current.situation.title}
            </h2>
            <p className="text-sm sm:text-base text-forest leading-relaxed">{situationText}</p>
            <ListenButton
              text={situationText}
              audioId={
                current.situation.promptAudioId
                  ? resolveLevelAudioId(current.situation.promptAudioId, level)
                  : undefined
              }
              label="Écouter la situation"
            />
          </div>

          <div className="space-y-2.5">
            {current.options.map((opt) => {
              const isSolvedThis = solvedCurrent && opt.isRespectful;
              const isTriedWrong = chosenId === opt.id && !opt.isRespectful;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={solvedCurrent && !opt.isRespectful}
                  onClick={() => handleChoose(opt)}
                  className={`flex w-full min-h-[var(--target-min)] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm sm:text-base font-semibold transition-all cursor-pointer disabled:cursor-default ${
                    isSolvedThis
                      ? 'border-forest bg-forest text-paper'
                      : isTriedWrong
                        ? 'border-blush bg-blush-soft text-forest-deep'
                        : 'border-border-warm bg-paper text-forest hover:border-forest hover:bg-sage-tint'
                  }`}
                >
                  <span className="leading-snug">{opt.label}</span>
                  {isSolvedThis ? <CheckIcon className="w-5 h-5 shrink-0" /> : null}
                </button>
              );
            })}
          </div>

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
              {feedback.kind === 'ok' ? (
                <p className="rounded-xl bg-paper/85 border border-sage px-3 py-2 text-xs sm:text-sm text-forest leading-snug">
                  <strong>Geste de protecteur :</strong> {takeawayText}
                </p>
              ) : null}
              <ListenButton
                text={feedback.kind === 'ok' ? `${feedback.text} ${takeawayText}` : feedback.text}
                segments={feedback.segments}
                label="Réécouter"
              />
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
              {isLast ? 'Terminer les situations →' : 'Situation suivante →'}
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
