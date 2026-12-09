import { useState } from 'react';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, LifeCycleConfig, LifeCycleStageConfig } from '@/core/content/types';
import { stripStepPrefix } from '@/core/speech/normalizeSpeechText';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import type { MediaId } from '@/content/mediaRegistry';

export interface LifeCycleExplorerProps {
  config: LifeCycleConfig;
  level: Level;
  onStartGame: () => void;
}

export function LifeCycleExplorer({ config, level, onStartGame }: LifeCycleExplorerProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const stageIds = config.perLevel[level].stageIds;
  const stages = stageIds
    .map((id) => config.stages.find((s) => s.id === id))
    .filter((s): s is LifeCycleStageConfig => Boolean(s));

  const [stepIdx, setStepIdx] = useState(0);
  const current = stages[stepIdx] ?? stages[0]!;
  const cleanStepTitle = stripStepPrefix(current.title);
  const summary = pickForLevel(current.summary, level);
  const detail = pickForLevel(current.detail, level);
  const moltText = pickForLevel(config.moltNote, level);

  const formatStepTitle = (title: string, idx: number) =>
    `${idx + 1}. ${title.replace(/^\d+\.\s*/, '')}`;

  const selectStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(stages.length - 1, nextIdx));
    setStepIdx(clamped);
    if (soundEffects) ambientAudio.playSoftTap();
    const chosen = stages[clamped];
    if (chosen && autoRead && voiceEnabled) {
      const chosenTitle = stripStepPrefix(chosen.title);
      const chosenSummary = pickForLevel(chosen.summary, level);
      speak(`${formatStepTitle(chosen.title, clamped)}. ${chosenSummary}`, {
        segments: [chosenTitle, chosenSummary],
      });
    }
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Étape 1 : Observer la frise de vie ({stages.length} étapes)
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            Découvre chaque étape de la vie du phasme feuille
          </h2>
        </div>
        <Button variant="primary" onClick={onStartGame}>
          Remettre dans l’ordre →
        </Button>
      </div>

      {/* Boutons d'étapes cliquables */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Étapes du cycle de vie">
        {stages.map((stage, idx) => {
          const active = idx === stepIdx;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectStep(idx)}
              className={`min-h-[var(--target-min)] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-forest text-paper border-forest shadow-sm'
                  : 'bg-paper text-forest border-border-warm hover:bg-sage-tint'
              }`}
            >
              {formatStepTitle(stage.title, idx)}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-6">
          <MediaFrame mediaId={current.mediaId as MediaId} />
        </div>

        <div className="md:col-span-6 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-4 sm:p-5 space-y-2.5">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-forest">
              {formatStepTitle(current.title, stepIdx)}
            </h3>
            <p className="text-base text-forest leading-relaxed">{summary}</p>
            <p className="text-sm text-earth-ink">{detail}</p>
            <ListenButton
              text={`${formatStepTitle(current.title, stepIdx)}. ${summary} ${detail}`}
              segments={[cleanStepTitle, summary, detail]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="secondary"
              disabled={stepIdx === 0}
              onClick={() => selectStep(stepIdx - 1)}
            >
              ← Étape précédente
            </Button>
            {stepIdx < stages.length - 1 ? (
              <Button variant="secondary" onClick={() => selectStep(stepIdx + 1)}>
                Étape suivante →
              </Button>
            ) : (
              <Button variant="primary" onClick={onStartGame}>
                Jouer à remettre dans l’ordre →
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Encart dédié à l'explication de la mue */}
      <div className="rounded-2xl border border-blush bg-blush-soft p-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base sm:text-lg font-semibold text-forest-deep">
            Le secret de la mue
          </h3>
          <ListenButton
            text={moltText}
            audioId={resolveLevelAudioId('m4-molt', level)}
            label="Écouter l’explication"
          />
        </div>
        <p className="text-sm sm:text-base text-forest-deep leading-relaxed">{moltText}</p>
      </div>
    </Card>
  );
}
