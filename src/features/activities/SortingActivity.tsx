import { useMemo, useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH, buildSortingRetryText } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, SortingAnimalItem, SortingConfig } from '@/core/content/types';
import { usePointerDrag } from '@/core/input/usePointerDrag';
import { createRng, pickRandomSubset, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface SortingActivityProps {
  config: SortingConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

export function SortingActivity({
  config,
  level,
  seed,
  onComplete,
}: SortingActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const rules = config.perLevel[level];

  const [queue] = useState<SortingAnimalItem[]>(() => {
    const rng = createRng(seed);
    const selected = rules.itemIds
      .map((id) => config.items.find((item) => item.id === id))
      .filter((x): x is SortingAnimalItem => Boolean(x));

    if (rules.sampleCount !== undefined && rules.sampleCount < selected.length) {
      const insects = selected.filter((item) => item.isInsect);
      const others = selected.filter((item) => !item.isInsect);
      const targetInsects = Math.min(insects.length, Math.ceil(rules.sampleCount / 2));
      const targetOthers = Math.min(others.length, rules.sampleCount - targetInsects);
      const picked = [
        ...pickRandomSubset(insects, targetInsects, rng),
        ...pickRandomSubset(others, targetOthers, rng),
      ];
      if (picked.length < rules.sampleCount) {
        const usedIds = new Set(picked.map((p) => p.id));
        const rest = selected.filter((item) => !usedIds.has(item.id));
        picked.push(...pickRandomSubset(rest, rules.sampleCount - picked.length, rng));
      }
      return shuffleArray(picked, rng);
    }

    return shuffleArray(selected, rng);
  });

  const [index, setIndex] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'retry';
    text: string;
    segments: readonly string[];
  } | null>(null);

  const currentItem = queue[index]!;
  const isLast = index >= queue.length - 1;
  const ruleText = pickForLevel(config.ruleReminder, level);

  const evaluateChoice = (choiceIsInsect: boolean) => {
    if (solvedCurrent) return;

    if (choiceIsInsect === currentItem.isInsect) {
      setSolvedCurrent(true);
      if (soundEffects) ambientAudio.playSoftChime();
      const explanation = pickForLevel(currentItem.explanation, level);
      const detail = rules.requireGroupDetail ? ` (${currentItem.groupName})` : '';
      const fullText = `${explanation}${detail}`;
      const segments = rules.requireGroupDetail
        ? [explanation, currentItem.groupName]
        : [explanation];
      setFeedback({ kind: 'ok', text: fullText, segments });
      if (autoRead && voiceEnabled) speak(fullText, { segments });
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      const hint = pickForLevel(currentItem.hint, level);
      const retryText = buildSortingRetryText(currentItem.name);
      const msg = nextWrong >= 2 ? `Indice : ${hint}` : retryText;
      const segments = nextWrong >= 2 ? [ENGINE_SPEECH.hintPrefix, hint] : [retryText];
      setFeedback({ kind: 'retry', text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    }
  };

  const drag = usePointerDrag({
    disabled: solvedCurrent,
    onDrop: (_itemId, zoneId) => {
      if (zoneId === 'insect') evaluateChoice(true);
      else if (zoneId === 'not-insect') evaluateChoice(false);
    },
  });

  const handleNext = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setIndex((i) => i + 1);
    setWrongCount(0);
    setSolvedCurrent(false);
    setFeedback(null);
  };

  const progressText = useMemo(
    () => `Animal ${index + 1} sur ${queue.length}`,
    [index, queue.length],
  );

  return (
    <Card
      as="section"
      className="space-y-5"
      onKeyDown={(e) => {
        if (solvedCurrent) return;
        if (e.key === 'ArrowLeft') evaluateChoice(true);
        else if (e.key === 'ArrowRight') evaluateChoice(false);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            {progressText}
          </p>
          <p className="text-sm sm:text-base font-semibold text-forest">{ruleText}</p>
        </div>
        <ListenButton text={ruleText} audioId={resolveLevelAudioId('m2-rule', level)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Carte animal (glissable ou simplement observable) */}
        <div className="md:col-span-6 space-y-3">
          <div
            {...drag.getDragHandlers(currentItem.id)}
            style={{ touchAction: solvedCurrent ? 'auto' : 'none' }}
            className={`rounded-2xl border-2 p-3 bg-beige/55 transition-shadow ${
              drag.draggingId === currentItem.id
                ? 'border-forest shadow-[var(--shadow-float)] opacity-85 cursor-grabbing'
                : solvedCurrent
                  ? 'border-sage'
                  : 'border-border-warm cursor-grab'
            }`}
          >
            <MediaFrame mediaId={currentItem.mediaId as MediaId} />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="font-display text-xl font-semibold text-forest">
                {currentItem.name}
              </h2>
              {rules.showClues ? (
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-full bg-sage-soft px-2.5 py-0.5 font-semibold text-forest-deep">
                    {currentItem.legsLabel}
                  </span>
                  <span className="rounded-full bg-paper border border-sage px-2.5 py-0.5 text-forest">
                    {currentItem.antennaeLabel}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
          {!solvedCurrent ? (
            <p className="text-xs text-earth-ink">
              Glisse cette carte dans un bac ou touche directement ton choix à droite (flèches ← / → au clavier).
            </p>
          ) : null}
        </div>

        {/* Deux bacs de tri (clic, tap, dépôt, clavier) */}
        <div className="md:col-span-6 space-y-3">
          <div className="grid grid-cols-1 gap-3">
            <button
              type="button"
              data-drop-zone="insect"
              disabled={solvedCurrent}
              onClick={() => evaluateChoice(true)}
              className={`flex min-h-[72px] flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition-all cursor-pointer disabled:cursor-default ${
                drag.hoveredZone === 'insect'
                  ? 'border-forest bg-sage-soft scale-[1.02]'
                  : solvedCurrent && currentItem.isInsect
                    ? 'border-forest bg-forest text-paper'
                    : 'border-sage bg-paper text-forest hover:bg-sage-tint hover:border-forest'
              }`}
            >
              <span className="font-display text-lg font-semibold">C&apos;est un insecte</span>
              <span
                className={`text-xs sm:text-sm mt-0.5 ${
                  solvedCurrent && currentItem.isInsect ? 'text-sage-soft' : 'text-earth-ink'
                }`}
              >
                6 pattes, 2 antennes et 3 parties du corps
              </span>
            </button>

            <button
              type="button"
              data-drop-zone="not-insect"
              disabled={solvedCurrent}
              onClick={() => evaluateChoice(false)}
              className={`flex min-h-[72px] flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition-all cursor-pointer disabled:cursor-default ${
                drag.hoveredZone === 'not-insect'
                  ? 'border-forest bg-blush-soft scale-[1.02]'
                  : solvedCurrent && !currentItem.isInsect
                    ? 'border-forest bg-forest text-paper'
                    : 'border-border-warm bg-paper text-forest hover:bg-blush-soft/60 hover:border-forest'
              }`}
            >
              <span className="font-display text-lg font-semibold">Ce n&apos;est pas un insecte</span>
              <span
                className={`text-xs sm:text-sm mt-0.5 ${
                  solvedCurrent && !currentItem.isInsect ? 'text-sage-soft' : 'text-earth-ink'
                }`}
              >
                Nombre de pattes ou organisation différente
              </span>
            </button>
          </div>

          {feedback ? (
            <div
              aria-live="polite"
              className={`rounded-xl border p-3.5 space-y-2 ${
                feedback.kind === 'ok'
                  ? 'bg-sage-soft border-forest text-forest-deep'
                  : 'bg-blush-soft border-blush text-forest-deep'
              }`}
            >
              <p className="text-sm sm:text-base font-medium leading-snug">{feedback.text}</p>
              <ListenButton
                text={feedback.text}
                segments={feedback.segments}
                label="Réécouter"
              />
            </div>
          ) : null}

          {solvedCurrent ? (
            <Button
              variant="primary"
              icon={<CheckIcon className="w-5 h-5" />}
              onClick={handleNext}
              className="w-full"
            >
              {isLast ? 'Terminer le tri →' : 'Animal suivant →'}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Fantôme visuel léger pendant un glisser souris/doigt */}
      {drag.draggingId && drag.ghostPos ? (
        <div
          aria-hidden="true"
          style={{
            left: drag.ghostPos.x,
            top: drag.ghostPos.y,
            transform: 'translate(-50%, -50%)',
          }}
          className="fixed z-50 pointer-events-none rounded-xl border-2 border-forest bg-paper px-3 py-1.5 text-sm font-semibold text-forest shadow-lg"
        >
          {currentItem.name}
        </div>
      ) : null}
    </Card>
  );
}
