import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import { MEDIA_REGISTRY, type MediaId } from '@/content/mediaRegistry';
import { getIllustration } from '@/content/registry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, PuzzleConfig, PuzzleSubjectConfig } from '@/core/content/types';
import { usePointerDrag } from '@/core/input/usePointerDrag';
import { createRng, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';

export interface PuzzleActivityProps {
  config: PuzzleConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

interface PuzzlePiece {
  index: number;
  col: number;
  row: number;
}

function createShuffledPieces(cols: number, rows: number, seed?: number): PuzzlePiece[] {
  const pieces: PuzzlePiece[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      pieces.push({ index: row * cols + col, col, row });
    }
  }
  const rng = createRng(seed);
  let shuffled = shuffleArray(pieces, rng);
  if (shuffled.length > 1 && shuffled.every((p, idx) => p.index === idx)) {
    shuffled = [...shuffled.slice(1), shuffled[0]!];
  }
  return shuffled;
}

function PuzzlePhotoTile({
  mediaId,
  pieceIndex,
  cols,
  rows,
  failedPath,
  onPhotoError,
}: {
  mediaId: MediaId;
  pieceIndex: number;
  cols: number;
  rows: number;
  failedPath: string | null;
  onPhotoError: (path: string) => void;
}) {
  const entry = MEDIA_REGISTRY[mediaId];
  const illustration = getIllustration(entry.illustration);
  const photoPath = entry.photo ? `./media/photos/${entry.photo}` : null;
  const col = pieceIndex % cols;
  const row = Math.floor(pieceIndex / cols);

  if (photoPath && failedPath !== photoPath) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src={photoPath}
          alt=""
          aria-hidden="true"
          draggable={false}
          onError={() => onPhotoError(photoPath)}
          className="block max-w-none select-none pointer-events-none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${cols * 100}%`,
            height: `${rows * 100}%`,
            transform: `translate(${-(col / cols) * 100}%, ${-(row / rows) * 100}%)`,
            objectFit: 'cover',
          }}
        />
      </div>
    );
  }

  const Svg = illustration?.component;
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-sage-tint">
      {Svg ? <Svg className="h-full w-full opacity-45" aria-hidden="true" /> : null}
      <span className="absolute rounded-full bg-forest px-2 py-0.5 text-xs font-bold text-paper">
        #{pieceIndex + 1}
      </span>
    </div>
  );
}

export function PuzzleActivity({ config, level, seed, onComplete }: PuzzleActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const { cols, rows, showGhostGuide } = config.perLevel[level];
  const totalPieces = cols * rows;

  const initialSubject =
    config.subjects[(seed ?? 0) % config.subjects.length] ?? config.subjects[0]!;

  const [subject, setSubject] = useState<PuzzleSubjectConfig>(initialSubject);
  const [trayPieces, setTrayPieces] = useState<PuzzlePiece[]>(() =>
    createShuffledPieces(cols, rows, seed),
  );
  const [placedSlots, setPlacedSlots] = useState<Array<number | null>>(() =>
    Array.from({ length: totalPieces }, () => null),
  );
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(
    () => trayPieces[0]?.index ?? null,
  );
  const [wrongCount, setWrongCount] = useState(0);
  const [showGuide, setShowGuide] = useState(showGhostGuide);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [solvedSegments, setSolvedSegments] = useState<readonly string[] | null>(null);
  const [failedPhotoPath, setFailedPhotoPath] = useState<string | null>(null);

  const placedCount = placedSlots.filter((v) => v !== null).length;
  const remainingPieces = trayPieces.filter((p) => !placedSlots.includes(p.index));
  const solved = placedCount === totalPieces;
  const mediaEntry = MEDIA_REGISTRY[subject.mediaId as MediaId];
  const fullPhotoPath = mediaEntry.photo ? `./media/photos/${mediaEntry.photo}` : null;

  const handleChangeSubject = (nextSubj: PuzzleSubjectConfig) => {
    setSubject(nextSubj);
    const freshTray = createShuffledPieces(cols, rows, (seed ?? 1) + nextSubj.id.length);
    setTrayPieces(freshTray);
    setPlacedSlots(Array.from({ length: totalPieces }, () => null));
    setSelectedPieceIndex(freshTray[0]?.index ?? null);
    setWrongCount(0);
    setFeedback(null);
    setSolvedSegments(null);
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const attemptPlace = (pieceIndex: number, slotIndex: number) => {
    if (placedSlots[slotIndex] !== null) return;

    if (pieceIndex === slotIndex) {
      const nextPlaced = placedSlots.map((v, idx) => (idx === slotIndex ? pieceIndex : v));
      setPlacedSlots(nextPlaced);
      setWrongCount(0);

      const nextRemaining = trayPieces.filter((p) => !nextPlaced.includes(p.index));
      setSelectedPieceIndex(nextRemaining[0]?.index ?? null);

      if (nextRemaining.length === 0) {
        if (soundEffects) ambientAudio.playSoftChime();
        const fact = pickForLevel(subject.fact, level);
        const msg = `Bravo ! ${subject.title} reconstitué ! ${fact}`;
        const segments = [ENGINE_SPEECH.puzzleSolvedPrefix, subject.title, fact];
        setFeedback(msg);
        setSolvedSegments(segments);
        if (autoRead && voiceEnabled) speak(msg, { segments });
      } else {
        if (soundEffects) ambientAudio.playSoftTap();
        setFeedback(`Bien placé ! Encore ${nextRemaining.length} pièce${nextRemaining.length > 1 ? 's' : ''}.`);
      }
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      setFeedback(
        nextWrong >= 2
          ? 'Indice : observe la case entourée en vert/terre sur le plateau, puis réessaie !'
          : 'Ce morceau va dans une autre case. Regarde les bords, les pattes ou les feuilles !',
      );
    }
  };

  const drag = usePointerDrag({
    disabled: solved,
    onDrop: (itemId, zoneId) => {
      if (!zoneId.startsWith('slot-')) return;
      const pieceIndex = Number(itemId);
      const slotIndex = Number(zoneId.slice(5));
      if (Number.isInteger(pieceIndex) && Number.isInteger(slotIndex)) {
        setSelectedPieceIndex(pieceIndex);
        attemptPlace(pieceIndex, slotIndex);
      }
    },
  });

  const instructionText = pickForLevel(config.instruction, level);
  const hintSlotIndex = wrongCount >= 2 ? selectedPieceIndex : null;

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Puzzle {cols}×{rows} ({totalPieces} pièces) · Placées : {placedCount} / {totalPieces}
          </p>
          <p className="text-sm sm:text-base font-semibold text-forest">{instructionText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ListenButton
            text={instructionText}
            audioId={resolveLevelAudioId(config.instructionAudioId, level)}
          />
          <Button
            variant="secondary"
            size="md"
            onClick={() => setShowGuide((g) => !g)}
          >
            {showGuide ? 'Masquer le modèle' : 'Afficher le modèle'}
          </Button>
        </div>
      </div>

      {/* Sélecteur de photo modèle */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choisir une photographie">
        <span className="text-xs font-semibold uppercase tracking-wide text-earth-ink mr-1">
          Modèle photo :
        </span>
        {config.subjects.map((subj) => {
          const active = subj.id === subject.id;
          return (
            <button
              key={subj.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleChangeSubject(subj)}
              className={`min-h-[var(--target-min)] rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-forest bg-forest text-paper'
                  : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
              }`}
            >
              {subj.title}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Plateau cible du puzzle */}
        <div className="lg:col-span-7">
          <div className="relative mx-auto w-full max-w-md aspect-[9/8] overflow-hidden rounded-2xl border-2 border-sage bg-paper shadow-sm">
            {showGuide && fullPhotoPath && failedPhotoPath !== fullPhotoPath ? (
              <img
                src={fullPhotoPath}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
              />
            ) : null}

            <div
              className="relative z-10 grid h-full w-full"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              }}
            >
              {placedSlots.map((pieceVal, slotIdx) => {
                const isFilled = pieceVal !== null;
                const isHovered = drag.hoveredZone === `slot-${slotIdx}`;
                const isHinted = hintSlotIndex === slotIdx && !isFilled;

                if (isFilled) {
                  return (
                    <div
                      key={`slot-${slotIdx}`}
                      className="relative h-full w-full overflow-hidden border border-paper/40"
                    >
                      <PuzzlePhotoTile
                        mediaId={subject.mediaId as MediaId}
                        pieceIndex={pieceVal}
                        cols={cols}
                        rows={rows}
                        failedPath={failedPhotoPath}
                        onPhotoError={setFailedPhotoPath}
                      />
                    </div>
                  );
                }

                return (
                  <button
                    key={`slot-${slotIdx}`}
                    type="button"
                    data-drop-zone={`slot-${slotIdx}`}
                    aria-label={`Case ${slotIdx + 1} sur ${totalPieces}`}
                    onClick={() => {
                      if (selectedPieceIndex !== null) {
                        attemptPlace(selectedPieceIndex, slotIdx);
                      } else {
                        setFeedback('Choisis d’abord un morceau dans la réserve.');
                      }
                    }}
                    className={`flex items-center justify-center border border-dashed text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      isHovered
                        ? 'border-forest bg-sage-soft/80 text-forest-deep'
                        : isHinted
                          ? 'border-2 border-earth bg-blush-soft/75 text-forest-deep animate-pulse'
                          : 'border-sage/75 bg-beige/35 text-earth-ink hover:bg-sage-tint/60'
                    }`}
                  >
                    {slotIdx + 1}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-earth-ink">{mediaEntry.credit}</p>
        </div>

        {/* Réserve des pièces à placer */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-3">
            <p className="text-sm font-semibold text-forest-deep">
              {solved
                ? 'Toutes les pièces sont assemblées !'
                : 'Glisse une pièce sur le plateau ou touche une pièce puis sa case :'}
            </p>

            {!solved ? (
              <div
                className="grid grid-cols-3 sm:grid-cols-4 gap-2"
                role="group"
                aria-label="Pièces du puzzle disponibles"
              >
                {remainingPieces.map((piece) => {
                  const selected = selectedPieceIndex === piece.index;
                  return (
                    <button
                      key={piece.index}
                      type="button"
                      aria-label={`Pièce ${piece.index + 1}`}
                      aria-pressed={selected}
                      {...drag.getDragHandlers(String(piece.index))}
                      onClick={() => setSelectedPieceIndex(piece.index)}
                      style={{
                        aspectRatio: `${9 * rows} / ${8 * cols}`,
                        touchAction: 'none',
                      }}
                      className={`relative block w-full overflow-hidden rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing ${
                        selected
                          ? 'border-forest ring-2 ring-forest/35 scale-[1.03] shadow-sm'
                          : 'border-border-warm bg-paper hover:border-forest'
                      }`}
                    >
                      <div className="absolute inset-0">
                        <PuzzlePhotoTile
                          mediaId={subject.mediaId as MediaId}
                          pieceIndex={piece.index}
                          cols={cols}
                          rows={rows}
                          failedPath={failedPhotoPath}
                          onPhotoError={setFailedPhotoPath}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {feedback ? (
            <div
              aria-live="polite"
              className={`rounded-2xl border p-3.5 space-y-2 ${
                solved
                  ? 'bg-sage-soft border-forest text-forest-deep'
                  : 'bg-beige border-border-warm text-forest'
              }`}
            >
              <p className="text-sm font-medium leading-snug">{feedback}</p>
              {solved && solvedSegments ? (
                <ListenButton text={feedback} segments={solvedSegments} label="Réécouter" />
              ) : null}
            </div>
          ) : null}

          {solved ? (
            <Button
              variant="primary"
              size="lg"
              icon={<CheckIcon className="w-5 h-5" />}
              onClick={onComplete}
              className="w-full"
            >
              Terminer le puzzle →
            </Button>
          ) : null}
        </div>
      </div>

      {drag.draggingId && drag.ghostPos ? (
        <div
          aria-hidden="true"
          style={{
            left: drag.ghostPos.x,
            top: drag.ghostPos.y,
            transform: 'translate(-50%, -50%)',
          }}
          className="fixed z-50 pointer-events-none rounded-xl border-2 border-forest bg-forest px-3 py-1.5 text-sm font-semibold text-paper shadow-lg"
        >
          Pièce #{Number(drag.draggingId) + 1}
        </div>
      ) : null}
    </Card>
  );
}
