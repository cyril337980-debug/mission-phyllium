import { useEffect, useRef, useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, MemoryCardItem, MemoryConfig } from '@/core/content/types';
import { useReducedMotion } from '@/core/display/useReducedMotion';
import { createRng, pickRandomSubset, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface MemoryActivityProps {
  config: MemoryConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface DeckCard {
  uid: string;
  pairId: string;
  item: MemoryCardItem;
}

export function MemoryActivity({ config, level, seed, onComplete }: MemoryActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const reducedMotion = useReducedMotion();
  const { speak } = useSpeech();

  const pairCount = config.perLevel[level].pairCount;

  const [cards] = useState<DeckCard[]>(() => {
    const rng = createRng(seed);
    const chosen = pickRandomSubset(config.items, pairCount, rng);
    const paired: DeckCard[] = chosen.flatMap((item) => [
      { uid: `${item.id}-a`, pairId: item.id, item },
      { uid: `${item.id}-b`, pairId: item.id, item },
    ]);
    return shuffleArray(paired, rng);
  });

  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [lastMatchedItem, setLastMatchedItem] = useState<MemoryCardItem | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    segments?: readonly string[];
  } | null>(null);

  const mismatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) {
        clearTimeout(mismatchTimerRef.current);
      }
    };
  }, []);

  const allMatched = matchedPairIds.length >= pairCount;
  const instructionText = pickForLevel(config.instruction, level);

  const handleCardClick = (card: DeckCard) => {
    if (allMatched) return;
    if (matchedPairIds.includes(card.pairId)) return;
    if (flippedUids.includes(card.uid) && flippedUids.length < 2) return;

    // Si deux cartes non appariées étaient temporairement visibles, on les referme tout de suite
    let activeFlipped = flippedUids;
    if (flippedUids.length >= 2) {
      if (mismatchTimerRef.current !== null) {
        clearTimeout(mismatchTimerRef.current);
        mismatchTimerRef.current = null;
      }
      activeFlipped = [];
    }

    if (soundEffects) ambientAudio.playSoftTap();
    setHintPairId(null);

    if (activeFlipped.length === 0) {
      setFlippedUids([card.uid]);
      setStatusMessage(null);
      return;
    }

    const firstCard = cards.find((c) => c.uid === activeFlipped[0]);
    if (!firstCard || firstCard.uid === card.uid) return;

    const nextFlipped = [firstCard.uid, card.uid];
    setFlippedUids(nextFlipped);

    if (firstCard.pairId === card.pairId) {
      const nextMatched = [...matchedPairIds, card.pairId];
      setMatchedPairIds(nextMatched);
      setFlippedUids([]);
      setLastMatchedItem(card.item);
      if (soundEffects) ambientAudio.playSoftChime();

      const factText = pickForLevel(card.item.fact, level);
      const segments = [ENGINE_SPEECH.pairFound, card.item.label, factText];
      setStatusMessage({
        text: `Paire trouvée : ${card.item.label} ! ${factText}`,
        segments,
      });
      if (autoRead && voiceEnabled) {
        speak(`${card.item.label}. ${factText}`, { segments });
      }
    } else {
      setWrongAttempts((n) => n + 1);
      setStatusMessage({ text: 'Pas la même image, retiens bien où elles sont placées.' });
      mismatchTimerRef.current = setTimeout(() => {
        setFlippedUids([]);
        mismatchTimerRef.current = null;
      }, reducedMotion ? 900 : 1200);
    }
  };

  const handleShowHint = () => {
    const remaining = cards.find((c) => !matchedPairIds.includes(c.pairId));
    if (!remaining) return;
    setHintPairId(remaining.pairId);
    if (soundEffects) ambientAudio.playSoftTap();
    setStatusMessage({
      text: ENGINE_SPEECH.memoryHintMessage,
      segments: [ENGINE_SPEECH.memoryHintMessage],
    });
    if (autoRead && voiceEnabled) {
      speak(ENGINE_SPEECH.memoryHintMessage);
    }
  };

  const handleKeyNavigation = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const container = e.currentTarget.parentElement;
    if (!container) return;
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button[data-memory-card]'));
    if (buttons.length === 0) return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % buttons.length
        : (idx - 1 + buttons.length) % buttons.length;
    buttons[nextIdx]?.focus();
  };

  const gridColsClass =
    cards.length <= 8
      ? 'grid-cols-2 sm:grid-cols-4'
      : cards.length <= 12
        ? 'grid-cols-3 sm:grid-cols-4'
        : cards.length <= 16
          ? 'grid-cols-4'
          : 'grid-cols-4 sm:grid-cols-5';

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Paires trouvées : {matchedPairIds.length} / {pairCount}
          </p>
          <p className="text-sm sm:text-base font-semibold text-forest">{instructionText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ListenButton
            text={instructionText}
            audioId={resolveLevelAudioId(config.instructionAudioId, level)}
          />
          {wrongAttempts >= 2 && !allMatched ? (
            <Button variant="secondary" size="md" onClick={handleShowHint}>
              Un petit indice
            </Button>
          ) : null}
        </div>
      </div>

      {/* Grille des cartes */}
      <div className={`grid ${gridColsClass} gap-2 sm:gap-3`}>
        {cards.map((card, idx) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFlipped = flippedUids.includes(card.uid);
          const isOpen = isMatched || isFlipped;
          const isHinted = hintPairId === card.pairId && !isMatched;

          return (
            <button
              key={card.uid}
              type="button"
              data-memory-card="true"
              disabled={isMatched}
              aria-pressed={isFlipped}
              aria-label={
                isMatched
                  ? `${card.item.label} (paire trouvée)`
                  : isFlipped
                    ? `${card.item.label} (retournée)`
                    : `Carte cachée ${idx + 1}`
              }
              onClick={() => handleCardClick(card)}
              onKeyDown={(e) => handleKeyNavigation(e, idx)}
              className={`group flex flex-col items-center justify-center rounded-2xl border-2 p-1.5 sm:p-2 min-h-[112px] sm:min-h-[132px] transition-all cursor-pointer disabled:cursor-default ${
                isMatched
                  ? 'border-forest bg-sage-soft/85'
                  : isFlipped
                    ? 'border-forest bg-paper shadow-sm'
                    : isHinted
                      ? 'border-earth bg-blush-soft ring-2 ring-earth'
                      : 'border-sage bg-sage-tint hover:border-forest hover:bg-sage-soft'
              }`}
            >
              {isOpen ? (
                <div className="w-full space-y-1">
                  <MediaFrame
                    mediaId={card.item.mediaId as MediaId}
                    showCaption={false}
                    showCredit={false}
                  />
                  <span className="block truncate px-0.5 text-center text-[11px] sm:text-xs font-semibold text-forest">
                    {card.item.label}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-sage/75 bg-paper/70 px-3.5 py-2.5 text-forest">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-earth-ink">
                    Herbier
                  </span>
                  <span className="font-display text-sm font-bold text-forest-deep">
                    {idx + 1}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {statusMessage ? (
        <div
          aria-live="polite"
          className={`rounded-2xl border p-3.5 sm:p-4 space-y-2 ${
            lastMatchedItem && flippedUids.length === 0
              ? 'bg-sage-soft border-forest text-forest-deep'
              : 'bg-blush-soft border-blush text-forest-deep'
          }`}
        >
          <p className="text-sm sm:text-base font-medium leading-snug">{statusMessage.text}</p>
          {statusMessage.segments ? (
            <ListenButton
              text={statusMessage.text}
              segments={statusMessage.segments}
              label="Réécouter l’anecdote"
            />
          ) : null}
        </div>
      ) : null}

      {allMatched ? (
        <Button
          variant="primary"
          size="lg"
          icon={<CheckIcon className="w-5 h-5" />}
          onClick={onComplete}
          className="w-full sm:w-auto"
        >
          Terminer cette partie →
        </Button>
      ) : null}
    </Card>
  );
}
