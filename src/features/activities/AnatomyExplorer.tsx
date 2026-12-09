import { useState } from 'react';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { AnatomyConfig, AnatomyPartConfig, Level } from '@/core/content/types';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { ListenButton } from '@/design-system/components/ListenButton';
import { PhylliumAnatomyDiagram } from './PhylliumAnatomyDiagram';

export interface AnatomyExplorerProps {
  config: AnatomyConfig;
  level: Level;
  onStartGame: () => void;
}

export function AnatomyExplorer({ config, level, onStartGame }: AnatomyExplorerProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const levelPartIds = config.perLevel[level].partIds;
  const parts = levelPartIds
    .map((id) => config.parts.find((p) => p.id === id))
    .filter((p): p is AnatomyPartConfig => Boolean(p));

  const [selectedId, setSelectedId] = useState<string>(() => parts[0]?.id ?? 'tete');
  const [visitedIds, setVisitedIds] = useState<string[]>(() => (parts[0] ? [parts[0].id] : []));

  const selectedPart = parts.find((p) => p.id === selectedId) ?? parts[0]!;
  const explanation = pickForLevel(selectedPart.explanation, level);

  const handleSelect = (partId: string) => {
    setSelectedId(partId);
    setVisitedIds((prev) => (prev.includes(partId) ? prev : [...prev, partId]));
    if (soundEffects) ambientAudio.playSoftTap();
    const part = parts.find((p) => p.id === partId);
    if (part && autoRead && voiceEnabled) {
      const partExplanation = pickForLevel(part.explanation, level);
      speak(`${part.label}. ${partExplanation}`, {
        segments: [part.label, partExplanation],
      });
    }
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Étape 1 : Observer le schéma ({visitedIds.length}/{parts.length} parties explorées)
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            Touche chaque partie du corps du phasme feuille pour l’observer
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ListenButton
            text="Touche chaque partie du corps du phasme feuille sur le schéma pour l’observer."
            audioId="m3-explore-instruction"
          />
          <Button variant="primary" onClick={onStartGame}>
            Passer au jeu d’anatomie →
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <PhylliumAnatomyDiagram
            parts={parts}
            mode="explore"
            selectedId={selectedPart.id}
            onSelectPart={handleSelect}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
              Partie sélectionnée
            </p>
            <h3 className="font-display text-2xl font-semibold text-forest">{selectedPart.label}</h3>
            <p className="text-sm sm:text-base text-forest leading-relaxed">{explanation}</p>
            <ListenButton
              text={`${selectedPart.label}. ${explanation}`}
              segments={[selectedPart.label, explanation]}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
              Liste rapide ({parts.length} parties)
            </p>
            <div className="flex flex-wrap gap-2">
              {parts.map((part) => {
                const active = part.id === selectedPart.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelect(part.id)}
                    className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-forest text-paper border-forest'
                        : 'bg-paper text-forest border-border-warm hover:bg-sage-tint'
                    }`}
                  >
                    {part.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Button variant="primary" onClick={onStartGame} className="w-full">
            Reconstruire le phasme →
          </Button>
        </div>
      </div>
    </Card>
  );
}
