import { useState } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { CamouflageSecretConfig, ChoiceExplorerConfig, Level } from '@/core/content/types';
import { useReducedMotion } from '@/core/display/useReducedMotion';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';

export interface CamouflageExplorerProps {
  config: ChoiceExplorerConfig;
  level: Level;
  onStartGame: () => void;
}

export function CamouflageExplorer({ config, level, onStartGame }: CamouflageExplorerProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const reducedMotion = useReducedMotion();
  const { speak } = useSpeech();

  const secrets = config.secretIdsPerLevel[level]
    .map((id) => config.secrets.find((s) => s.id === id))
    .filter((s): s is CamouflageSecretConfig => Boolean(s));

  const [selectedId, setSelectedId] = useState<string>(() => secrets[0]?.id ?? '');
  const [exploredIds, setExploredIds] = useState<string[]>(() =>
    secrets[0]?.id ? [secrets[0].id] : [],
  );
  const [swaying, setSwaying] = useState(false);

  const activeSecret = secrets.find((s) => s.id === selectedId) ?? secrets[0]!;
  const instructionText = pickForLevel(config.instruction, level);
  const swayText = pickForLevel(config.swayCaption, level);
  const activeSummary = pickForLevel(activeSecret.summary, level);
  const activeAudioId = activeSecret.audioId
    ? resolveLevelAudioId(activeSecret.audioId, level)
    : undefined;
  const backdropEntry = MEDIA_REGISTRY['scene-canopee'];
  const spriteEntry = MEDIA_REGISTRY['phyllium-sprite-femelle'];

  const handleSelectSecret = (secret: CamouflageSecretConfig) => {
    setSelectedId(secret.id);
    if (!exploredIds.includes(secret.id)) {
      setExploredIds((prev) => [...prev, secret.id]);
    }
    if (soundEffects) ambientAudio.playSoftTap();
    const summary = pickForLevel(secret.summary, level);
    if (autoRead && voiceEnabled) {
      speak(`${secret.title}. ${summary}`, {
        audioId: secret.audioId ? resolveLevelAudioId(secret.audioId, level) : undefined,
      });
    }
  };

  const handleToggleSway = () => {
    setSwaying((prev) => !prev);
    if (soundEffects) ambientAudio.playSoftTap();
    if (autoRead && voiceEnabled) {
      speak(swayText, { audioId: resolveLevelAudioId(config.swayAudioId, level) });
    }
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 notebook-rule">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Étape 1 : Observer les secrets du camouflage ({exploredIds.length}/{secrets.length} observés)
          </p>
          <p className="text-sm sm:text-base font-medium text-forest mt-0.5">{instructionText}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ListenButton
            text={instructionText}
            audioId={resolveLevelAudioId(config.instructionAudioId, level)}
          />
          <Button variant="primary" onClick={onStartGame}>
            {config.startButtonLabel}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Démonstration photographique interactive du balancement mimant le vent */}
        <div className="md:col-span-5 rounded-2xl border border-sage bg-sage-tint/70 p-4 space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-sage bg-forest-deep aspect-[6/5] shadow-inner">
            <img
              src={`./media/photos/${backdropEntry.photo}`}
              alt="Feuillage de goyavier où se camoufle le phasme feuille"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
            />

            <div
              className={`absolute left-[54%] top-[46%] -translate-x-1/2 -translate-y-1/2 w-24 h-32 transition-transform duration-500 ${
                swaying && !reducedMotion ? 'animate-leaf-sway' : ''
              }`}
            >
              <img
                src={`./media/photos/${spriteEntry.photo}`}
                alt="Spécimen de Phyllium philippinicum se balançant comme une feuille"
                draggable={false}
                className="h-full w-full object-contain -rotate-[26deg] select-none pointer-events-none"
                style={{
                  filter:
                    'brightness(0.92) saturate(0.92) drop-shadow(0 5px 9px rgba(15, 32, 18, 0.5))',
                }}
              />
            </div>

            {swaying && reducedMotion ? (
              <span className="absolute bottom-2 left-2 rounded-lg bg-paper/95 px-2.5 py-1 text-xs font-semibold text-forest border border-sage">
                Mouvement lent simulé (animations réduites actives)
              </span>
            ) : (
              <p className="pointer-events-none absolute bottom-1.5 right-2 rounded-full bg-paper/85 px-2 py-0.5 text-[10px] font-medium text-forest-deep">
                {backdropEntry.credit}
              </p>
            )}
          </div>

          <Button
            variant={swaying ? 'primary' : 'secondary'}
            onClick={handleToggleSway}
            className="w-full"
          >
            {swaying ? 'Arrêter la brise' : config.swayButtonLabel}
          </Button>

          <p className="text-xs sm:text-sm text-forest leading-relaxed">{swayText}</p>
          <ListenButton
            text={swayText}
            audioId={resolveLevelAudioId(config.swayAudioId, level)}
            label="Écouter l’astuce du vent"
          />
        </div>

        {/* Cartes des secrets du camouflage */}
        <div className="md:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="Secrets du camouflage">
            {secrets.map((secret) => {
              const active = secret.id === activeSecret.id;
              const seen = exploredIds.includes(secret.id);
              return (
                <button
                  key={secret.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectSecret(secret)}
                  className={`min-h-[var(--target-min)] rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer space-y-1 ${
                    active
                      ? 'border-forest bg-forest text-paper shadow-sm'
                      : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        active ? 'bg-sage text-forest-deep' : 'bg-sage-soft text-forest-deep'
                      }`}
                    >
                      {secret.badge}
                    </span>
                    {seen ? <CheckIcon className="w-4 h-4 shrink-0" /> : null}
                  </div>
                  <p className="font-display text-base font-semibold leading-snug">{secret.title}</p>
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="rounded-2xl border border-sage bg-sage-tint p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-forest">
                {activeSecret.title}
              </h2>
              <span className="rounded-full bg-paper border border-sage px-2.5 py-0.5 text-xs font-semibold text-forest-deep">
                {activeSecret.badge}
              </span>
            </div>
            <p className="text-sm sm:text-base text-forest leading-relaxed">{activeSummary}</p>
            <ListenButton text={`${activeSecret.title}. ${activeSummary}`} audioId={activeAudioId} />
          </div>

          <Button variant="primary" size="lg" onClick={onStartGame} className="w-full sm:w-auto">
            {config.startButtonLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}
