import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, LifeCycleConfig, LifeCycleStageConfig } from '@/core/content/types';
import { usePointerDrag } from '@/core/input/usePointerDrag';
import { createRng, shuffleArray } from '@/core/random/prng';
import { stripStepPrefix } from '@/core/speech/normalizeSpeechText';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface SequenceActivityProps {
  config: LifeCycleConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

function buildShuffledStages(stages: readonly LifeCycleStageConfig[], seed?: number) {
  const rng = createRng(seed);
  let shuffled = shuffleArray(stages, rng);
  // Évite de tomber dès le départ sur l'ordre déjà résolu
  if (
    shuffled.length > 1 &&
    shuffled.every((item, idx) => item.id === stages[idx]?.id)
  ) {
    shuffled = [...shuffled.slice(1), shuffled[0]!];
  }
  return shuffled;
}

export function SequenceActivity({
  config,
  level,
  seed,
  onComplete,
}: SequenceActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const rules = config.perLevel[level];
  const expectedStages = rules.stageIds
    .map((id) => config.stages.find((s) => s.id === id))
    .filter((s): s is LifeCycleStageConfig => Boolean(s));

  const [trayStages] = useState<LifeCycleStageConfig[]>(() =>
    buildShuffledStages(expectedStages, seed),
  );
  const [slots, setSlots] = useState<Array<string | null>>(() =>
    Array.from({ length: expectedStages.length }, () => null),
  );
  const [selectedStageId, setSelectedStageId] = useState<string | null>(() => trayStages[0]?.id ?? null);
  const [verifiedCorrect, setVerifiedCorrect] = useState<boolean[]>(() =>
    Array.from({ length: expectedStages.length }, () => false),
  );
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; segments?: readonly string[] } | null>(
    null,
  );
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [moltChoiceId, setMoltChoiceId] = useState<string | null>(null);

  const placedSet = new Set(slots.filter((x): x is string => x !== null));
  const remaining = trayStages.filter((s) => !placedSet.has(s.id));

  const placeInSlot = (stageId: string, slotIndex: number) => {
    if (orderCompleted || verifiedCorrect[slotIndex]) return;

    const nextSlots = slots.map((existing, idx) => {
      if (idx === slotIndex) return stageId;
      // Si la carte était déjà dans une autre case non verrouillée, on la déplace
      if (existing === stageId && !verifiedCorrect[idx]) return null;
      return existing;
    });
    setSlots(nextSlots);

    const nextPlaced = new Set(nextSlots.filter((x): x is string => x !== null));
    const nextRem = trayStages.filter((s) => !nextPlaced.has(s.id));
    setSelectedStageId(nextRem[0]?.id ?? null);
    setFeedback(null);
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const clearSlot = (slotIndex: number) => {
    if (orderCompleted || verifiedCorrect[slotIndex]) return;
    const removed = slots[slotIndex];
    if (!removed) return;
    setSlots((prev) => prev.map((v, idx) => (idx === slotIndex ? null : v)));
    setSelectedStageId(removed);
  };

  const drag = usePointerDrag({
    disabled: orderCompleted,
    onDrop: (stageId, zoneId) => {
      if (zoneId.startsWith('slot-')) {
        const idx = Number(zoneId.slice(5));
        if (Number.isInteger(idx) && idx >= 0 && idx < slots.length) {
          placeInSlot(stageId, idx);
        }
      }
    },
  });

  const handleCheckOrder = () => {
    const allFilled = slots.every((s) => s !== null);
    if (!allFilled) {
      setFeedback({
        text: ENGINE_SPEECH.seqFillAllSlots,
        segments: [ENGINE_SPEECH.seqFillAllSlots],
      });
      return;
    }

    const nextVerified = slots.map((id, idx) => id === expectedStages[idx]?.id);
    const isAllCorrect = nextVerified.every(Boolean);

    if (isAllCorrect) {
      setVerifiedCorrect(nextVerified);
      setOrderCompleted(true);
      if (soundEffects) ambientAudio.playSoftChime();
      const msg = rules.askMoltQuestion
        ? ENGINE_SPEECH.seqOrderPerfectWithMolt
        : ENGINE_SPEECH.seqOrderPerfectDone;
      setFeedback({ text: msg, segments: [msg] });
      if (autoRead && voiceEnabled) speak(msg, { segments: [msg] });
      return;
    }

    // Garde les cartes bien placées et remet les autres dans la réserve pour aider calmement
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setVerifiedCorrect(nextVerified);
    setSlots((prev) => prev.map((id, idx) => (nextVerified[idx] ? id : null)));
    if (soundEffects) ambientAudio.playSoftTap();

    const firstMissingIdx = nextVerified.findIndex((ok) => !ok);
    const hintStage = expectedStages[firstMissingIdx];
    const msg =
      nextAttempts >= 2 && hintStage
        ? `Les cartes vertes sont déjà bien placées ! Indice pour l’étape ${firstMissingIdx + 1} : pense à « ${hintStage.title} ».`
        : ENGINE_SPEECH.seqAlmostTryAgain;
    const segments =
      nextAttempts >= 2 && hintStage
        ? [ENGINE_SPEECH.seqGreenCardsHintPrefix, stripStepPrefix(hintStage.title)]
        : [ENGINE_SPEECH.seqAlmostTryAgain];
    setFeedback({ text: msg, segments });
  };

  const selectedMoltChoice = config.level4Question.choices.find((c) => c.id === moltChoiceId);
  const canFinish = orderCompleted && (!rules.askMoltQuestion || Boolean(selectedMoltChoice?.correct));

  const instruction = pickForLevel(
    {
      1: 'Place les 3 images dans l’ordre : d’abord l’œuf, puis le petit, puis le grand phasme.',
      2: 'Remets les étapes du début à la fin (touche une carte puis touche sa case).',
      3: 'Reconstitue dans l’ordre les 5 étapes du cycle de vie, de l’œuf à l’adulte.',
      4: 'Ordonne les 5 stades de développement hémimétabole, puis explique le rôle de la mue.',
    },
    level,
  );

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Étape 2 : Jeu d’ordre chronologique ({expectedStages.length} étapes)
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            {instruction}
          </h2>
        </div>
        <ListenButton
          text={instruction}
          audioId={resolveLevelAudioId('m4-seq-instruction', level)}
        />
      </div>

      {/* Cases numérotées */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          expectedStages.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
        } gap-3`}
      >
        {expectedStages.map((_expected, idx) => {
          const placedId = slots[idx];
          const placedStage = placedId ? config.stages.find((s) => s.id === placedId) : null;
          const isLocked = verifiedCorrect[idx];
          const zoneId = `slot-${idx}`;

          return (
            <div
              key={zoneId}
              data-drop-zone={zoneId}
              className={`flex flex-col rounded-2xl border-2 p-2.5 transition-colors ${
                isLocked
                  ? 'border-forest bg-sage-soft'
                  : drag.hoveredZone === zoneId
                    ? 'border-forest bg-sage-tint scale-[1.02]'
                    : 'border-dashed border-earth bg-beige/45'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="text-xs font-bold uppercase tracking-wide text-forest">
                  Étape {idx + 1}
                </span>
                {placedStage && !isLocked ? (
                  <button
                    type="button"
                    onClick={() => clearSlot(idx)}
                    className="text-[11px] font-semibold text-earth-ink underline cursor-pointer"
                  >
                    Retirer
                  </button>
                ) : null}
              </div>

              {placedStage ? (
                <div className="space-y-1.5">
                  <MediaFrame
                    mediaId={placedStage.mediaId as MediaId}
                    showCaption={false}
                    showCredit={false}
                  />
                  <p className="text-xs font-semibold text-forest text-center">
                    {placedStage.title.replace(/^\d+\.\s*/, '')}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedStageId) placeInSlot(selectedStageId, idx);
                    else setFeedback({ text: 'Sélectionne d’abord une carte ci-dessous.' });
                  }}
                  aria-label={`Placer la carte choisie en étape ${idx + 1}`}
                  className="flex flex-1 min-h-[120px] items-center justify-center rounded-xl border border-dashed border-sage/70 bg-paper/70 px-2 py-4 text-xs font-semibold text-earth-ink hover:bg-sage-tint hover:text-forest cursor-pointer"
                >
                  {selectedStageId ? 'Toucher pour placer ici' : 'Case vide'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Réserve des cartes mélangées */}
      {remaining.length > 0 ? (
        <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-3">
          <p className="text-sm font-semibold text-forest-deep">
            Glisse une carte vers une case ou touche une carte puis touche une case :
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {remaining.map((stage) => {
              const selected = selectedStageId === stage.id;
              const shortLabel = stage.title.replace(/^\d+\.\s*/, '');
              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-label={shortLabel}
                  aria-pressed={selected}
                  {...drag.getDragHandlers(stage.id)}
                  onClick={() => setSelectedStageId(stage.id)}
                  style={{ touchAction: 'none' }}
                  className={`flex flex-col gap-1.5 rounded-xl border-2 p-2 text-left transition-all cursor-grab active:cursor-grabbing ${
                    selected
                      ? 'border-forest bg-forest text-paper shadow-sm'
                      : 'border-border-warm bg-paper text-forest hover:border-forest'
                  }`}
                >
                  <MediaFrame
                    mediaId={stage.mediaId as MediaId}
                    showCaption={false}
                    showCredit={false}
                  />
                  <span className="text-xs font-semibold text-center w-full block">
                    {shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {feedback ? (
        <div
          aria-live="polite"
          className={`rounded-xl border px-4 py-2.5 space-y-2 ${
            orderCompleted
              ? 'bg-sage-soft border-forest text-forest-deep'
              : 'bg-beige border-border-warm text-forest'
          }`}
        >
          <p className="text-sm sm:text-base font-medium">{feedback.text}</p>
          {feedback.segments ? (
            <ListenButton text={feedback.text} segments={feedback.segments} label="Réécouter" />
          ) : null}
        </div>
      ) : null}

      {/* Question complémentaire Niveau 4 sur la mue / exosquelette */}
      {orderCompleted && rules.askMoltQuestion ? (
        <div className="rounded-2xl border border-sage bg-paper p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-forest">
              Question de jeune entomologiste : {config.level4Question.prompt}
            </h3>
            <ListenButton text={config.level4Question.prompt} label="Écouter la question" />
          </div>
          <div className="grid grid-cols-1 gap-2">
            {config.level4Question.choices.map((choice) => {
              const chosen = moltChoiceId === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => {
                    setMoltChoiceId(choice.id);
                    if (soundEffects) {
                      if (choice.correct) ambientAudio.playSoftChime();
                      else ambientAudio.playSoftTap();
                    }
                    if (autoRead && voiceEnabled) {
                      speak(choice.feedback);
                    }
                  }}
                  className={`min-h-[var(--target-min)] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    chosen
                      ? choice.correct
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-blush-soft text-forest-deep border-earth'
                      : 'bg-beige/60 text-forest border-border-warm hover:bg-sage-tint'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
          {selectedMoltChoice ? (
            <div className="space-y-2 pt-1">
              <p className="text-sm text-forest-deep font-medium">{selectedMoltChoice.feedback}</p>
              <ListenButton text={selectedMoltChoice.feedback} label="Réécouter" />
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        {!orderCompleted ? (
          <Button variant="primary" onClick={handleCheckOrder}>
            Vérifier mon ordre
          </Button>
        ) : canFinish ? (
          <Button variant="primary" icon={<CheckIcon className="w-5 h-5" />} onClick={onComplete}>
            Valider mon cycle de vie →
          </Button>
        ) : null}
      </div>

      {drag.draggingId && drag.ghostPos ? (
        <div
          aria-hidden="true"
          style={{
            left: drag.ghostPos.x,
            top: drag.ghostPos.y,
            transform: 'translate(-50%, -50%)',
          }}
          className="fixed z-50 pointer-events-none rounded-xl border-2 border-forest bg-forest px-3 py-1.5 text-xs font-semibold text-paper shadow-lg"
        >
          {config.stages.find((s) => s.id === drag.draggingId)?.title}
        </div>
      ) : null}
    </Card>
  );
}
