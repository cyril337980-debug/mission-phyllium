import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import type { MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { CompareConfig, CompareTraitConfig, Level } from '@/core/content/types';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export interface SexComparisonExplorerProps {
  config: CompareConfig;
  level: Level;
  onStartGame: () => void;
}

export function SexComparisonExplorer({
  config,
  level,
  onStartGame,
}: SexComparisonExplorerProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const traits = config.perLevel[level].traitIds
    .map((id) => config.traits.find((t) => t.id === id))
    .filter((t): t is CompareTraitConfig => Boolean(t));

  const [selectedTraitId, setSelectedTraitId] = useState<string>(() => traits[0]?.id ?? '');
  const [exploredIds, setExploredIds] = useState<string[]>(() =>
    traits[0]?.id ? [traits[0].id] : [],
  );

  const activeTrait = traits.find((t) => t.id === selectedTraitId) ?? traits[0]!;
  const instructionText = pickForLevel(config.exploreInstruction, level);
  const variationText = pickForLevel(config.speciesVariationNote, level);
  const activeSummary = pickForLevel(activeTrait.summary, level);
  const femaleDetail = pickForLevel(activeTrait.femaleDetail, level);
  const maleDetail = pickForLevel(activeTrait.maleDetail, level);

  const handleSelectTrait = (trait: CompareTraitConfig) => {
    setSelectedTraitId(trait.id);
    if (!exploredIds.includes(trait.id)) {
      setExploredIds((prev) => [...prev, trait.id]);
    }
    if (soundEffects) ambientAudio.playSoftTap();
    const summary = pickForLevel(trait.summary, level);
    if (autoRead && voiceEnabled) {
      speak(`${trait.label}. ${summary}`, {
        audioId: trait.audioId ? resolveLevelAudioId(trait.audioId, level) : undefined,
      });
    }
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 notebook-rule">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Étape 1 : Comparer les deux photographies ({exploredIds.length}/{traits.length} critères vus)
          </p>
          <p className="text-sm sm:text-base font-medium text-forest mt-0.5">{instructionText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ListenButton
            text={instructionText}
            audioId={resolveLevelAudioId(config.exploreInstructionAudioId, level)}
          />
          <Button variant="primary" onClick={onStartGame}>
            Jouer aux différences →
          </Button>
        </div>
      </div>

      {/* Onglets de critères comparatifs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Critères de comparaison mâle et femelle">
        {traits.map((trait) => {
          const active = trait.id === activeTrait.id;
          const seen = exploredIds.includes(trait.id);
          return (
            <button
              key={trait.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectTrait(trait)}
              className={`inline-flex min-h-[var(--target-min)] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-forest bg-forest text-paper shadow-sm'
                  : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
              }`}
            >
              {seen ? <CheckIcon className="w-4 h-4 shrink-0" /> : null}
              <span>{trait.label}</span>
            </button>
          );
        })}
      </div>

      {/* Comparaison photographique côte à côte */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-sage bg-beige/45 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-forest px-3 py-0.5 text-xs font-semibold text-paper">
              {config.femaleLabel}
            </span>
          </div>
          <MediaFrame
            mediaId={config.femaleMediaId as MediaId}
            showCaption={false}
            showCredit={true}
          />
          <div className="rounded-xl bg-paper border border-sage p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-earth-ink">
              {activeTrait.label} chez la femelle
            </p>
            <p className="text-sm sm:text-base font-medium text-forest mt-1">{femaleDetail}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-sage bg-beige/45 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-sage-soft border border-sage px-3 py-0.5 text-xs font-semibold text-forest-deep">
              {config.maleLabel}
            </span>
          </div>
          <MediaFrame
            mediaId={config.maleMediaId as MediaId}
            showCaption={false}
            showCredit={true}
          />
          <div className="rounded-xl bg-paper border border-sage p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-earth-ink">
              {activeTrait.label} chez le mâle
            </p>
            <p className="text-sm sm:text-base font-medium text-forest mt-1">{maleDetail}</p>
          </div>
        </div>
      </div>

      {/* Résumé vocal du critère sélectionné */}
      <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-2">
        <h2 className="font-display text-lg font-semibold text-forest">
          Observation : {activeTrait.label}
        </h2>
        <p className="text-sm sm:text-base text-forest leading-relaxed">{activeSummary}</p>
        <ListenButton
          text={`${activeTrait.label}. ${activeSummary}`}
          audioId={
            activeTrait.audioId ? resolveLevelAudioId(activeTrait.audioId, level) : undefined
          }
        />
      </div>

      {/* Précision scientifique obligatoire sur la variabilité selon les espèces */}
      <div className="rounded-2xl border border-blush bg-blush-soft p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-forest-deep">
            Précision scientifique : selon les espèces
          </h3>
          <ListenButton
            text={variationText}
            audioId={resolveLevelAudioId(config.speciesVariationAudioId, level)}
            label="Écouter la précision"
          />
        </div>
        <p className="text-sm text-forest-deep leading-relaxed">{variationText}</p>
      </div>

      <Button variant="primary" size="lg" onClick={onStartGame} className="w-full sm:w-auto">
        Jouer au jeu des différences →
      </Button>
    </Card>
  );
}
