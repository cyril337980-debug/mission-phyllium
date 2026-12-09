import { useState } from 'react';
import { ENGINE_SPEECH } from '@/content/config/engine-speech';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { AnatomyConfig, AnatomyPartConfig, Level } from '@/core/content/types';
import { usePointerDrag } from '@/core/input/usePointerDrag';
import { createRng, shuffleArray } from '@/core/random/prng';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { PhylliumAnatomyDiagram } from './PhylliumAnatomyDiagram';

export interface DragToTargetActivityProps {
  config: AnatomyConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

export function DragToTargetActivity({
  config,
  level,
  seed,
  onComplete,
}: DragToTargetActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const levelPartIds = config.perLevel[level].partIds;
  const parts = levelPartIds
    .map((id) => config.parts.find((p) => p.id === id))
    .filter((p): p is AnatomyPartConfig => Boolean(p));

  const [tray] = useState<AnatomyPartConfig[]>(() => shuffleArray(parts, createRng(seed)));
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [selectedLabelId, setSelectedLabelId] = useState<string | null>(() => tray[0]?.id ?? null);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; segments?: readonly string[] } | null>(
    null,
  );

  const remaining = tray.filter((p) => !placedIds.includes(p.id));
  const allPlaced = remaining.length === 0;

  const placedLabels: Record<string, string> = {};
  for (const id of placedIds) {
    const part = parts.find((p) => p.id === id);
    if (part) placedLabels[id] = part.label;
  }

  const attemptPlace = (labelId: string, zoneId: string) => {
    if (placedIds.includes(zoneId)) return;
    const labelPart = parts.find((p) => p.id === labelId);
    if (!labelPart) return;

    if (labelId === zoneId) {
      const nextPlaced = [...placedIds, zoneId];
      setPlacedIds(nextPlaced);
      setWrongCount(0);
      if (soundEffects) ambientAudio.playSoftChime();

      const nextRemaining = tray.filter((p) => !nextPlaced.includes(p.id));
      setSelectedLabelId(nextRemaining[0]?.id ?? null);

      const explanation = pickForLevel(labelPart.explanation, level);
      const msg =
        nextRemaining.length === 0
          ? ENGINE_SPEECH.anatomyAllPlaced
          : `Bien placé ! ${labelPart.label} : ${explanation}`;
      const segments =
        nextRemaining.length === 0
          ? [ENGINE_SPEECH.anatomyAllPlaced]
          : [ENGINE_SPEECH.wellPlaced, labelPart.label, explanation];
      setFeedback({ text: msg, segments });
      if (autoRead && voiceEnabled) speak(msg, { segments });
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (soundEffects) ambientAudio.playSoftTap();
      const hint = pickForLevel(labelPart.shortHint, level);
      const msg =
        nextWrong >= 2
          ? `Indice pour « ${labelPart.label} » : regarde la case qui clignote (${hint.toLowerCase()}).`
          : `Ce n’est pas cet endroit pour « ${labelPart.label} ». Indice : ${hint.toLowerCase()}.`;
      const segments = [
        ENGINE_SPEECH.anatomyWrongSpotPrefix,
        labelPart.label,
        ENGINE_SPEECH.hintPrefix,
        hint,
      ];
      setFeedback({ text: msg, segments });
    }
  };

  const drag = usePointerDrag({
    disabled: allPlaced,
    onDrop: (labelId, zoneId) => {
      setSelectedLabelId(labelId);
      attemptPlace(labelId, zoneId);
    },
  });

  const activeLabel = parts.find((p) => p.id === selectedLabelId) ?? null;
  const hintZoneId = wrongCount >= 2 && activeLabel ? activeLabel.id : null;

  const instruction =
    'Glisse chaque étiquette sur le schéma — ou touche d’abord une étiquette puis la case « ? » correspondante.';

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Jeu de reconstruction · Placés : {placedIds.length} / {parts.length}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            {instruction}
          </h2>
        </div>
        <ListenButton text={instruction} audioId="m3-drag-instruction" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <PhylliumAnatomyDiagram
            parts={parts}
            mode="targets"
            placedIds={placedIds}
            placedLabels={placedLabels}
            highlightedId={hintZoneId}
            hoveredDropZone={drag.hoveredZone}
            onSelectPart={(zoneId) => {
              if (!selectedLabelId) {
                setFeedback({ text: 'Choisis d’abord une étiquette ci-contre.' });
                return;
              }
              attemptPlace(selectedLabelId, zoneId);
            }}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-3">
            <p className="text-sm font-semibold text-forest-deep">
              {allPlaced
                ? 'Toutes les étiquettes sont en place !'
                : 'Étiquettes à placer :'}
            </p>

            {!allPlaced ? (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Étiquettes anatomiques">
                {remaining.map((part) => {
                  const selected = selectedLabelId === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      aria-pressed={selected}
                      {...drag.getDragHandlers(part.id)}
                      onClick={() => setSelectedLabelId(part.id)}
                      style={{ touchAction: 'none' }}
                      className={`min-h-[var(--target-min)] rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all cursor-grab active:cursor-grabbing ${
                        selected
                          ? 'bg-forest text-paper border-forest shadow-sm'
                          : 'bg-paper text-forest border-border-warm hover:bg-beige'
                      }`}
                    >
                      {part.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {activeLabel && !allPlaced ? (
              <p className="text-xs text-earth-ink">
                Étiquette choisie : <strong className="text-forest">{activeLabel.label}</strong> — touche
                maintenant la case « ? » correspondante sur le schéma.
              </p>
            ) : null}
          </div>

          {feedback ? (
            <div
              aria-live="polite"
              className={`rounded-xl border p-3.5 space-y-2 ${
                allPlaced
                  ? 'bg-sage-soft border-forest text-forest-deep font-semibold'
                  : 'bg-beige border-border-warm text-forest'
              }`}
            >
              <p className="text-sm leading-snug">{feedback.text}</p>
              {feedback.segments ? (
                <ListenButton
                  text={feedback.text}
                  segments={feedback.segments}
                  label="Réécouter"
                />
              ) : null}
            </div>
          ) : null}

          {allPlaced ? (
            <Button
              variant="primary"
              icon={<CheckIcon className="w-5 h-5" />}
              onClick={onComplete}
              className="w-full"
            >
              Valider mon schéma →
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
          {parts.find((p) => p.id === drag.draggingId)?.label}
        </div>
      ) : null}
    </Card>
  );
}
