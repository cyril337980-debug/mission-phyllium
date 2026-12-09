import { useState } from 'react';
import { Link } from 'react-router';
import { APP_IDENTITY } from '@/content/config/app';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { getMimoAudioId, MIMO_MESSAGES } from '@/content/config/mimo';
import { HOME_TEXTS } from '@/content/config/ui-texts';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level } from '@/core/content/types';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import {
  AcademicIcon,
  CompassIcon,
  LeafSoundOffIcon,
  LeafSoundOnIcon,
  LockIcon,
  NotebookIcon,
  PuzzleIcon,
} from '@/design-system/components/Icons';
import { LevelPicker } from '@/design-system/components/LevelPicker';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MimoCompanion } from '@/features/mascot/MimoCompanion';
import { HomeCanopyScene } from './HomeCanopyScene';

const ENTRY_ICONS = {
  missions: CompassIcon,
  games: PuzzleIcon,
  notebook: NotebookIcon,
  educators: AcademicIcon,
} as const;

export function HomePage() {
  const level = useAppStore((s) => s.level);
  const ambientSound = useAppStore((s) => s.settings.ambientSound);
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const setLevel = useAppStore((s) => s.setLevel);
  const toggleAmbientSound = useAppStore((s) => s.toggleAmbientSound);

  const { speak } = useSpeech();

  const [spotIndex, setSpotIndex] = useState(0);
  const [found, setFound] = useState(false);
  const [hintShown, setHintShown] = useState(false);

  const levelDef = LEVELS_BY_ID[level];
  const introText = pickForLevel(HOME_TEXTS.intro, level);
  const entriesTitle = pickForLevel(HOME_TEXTS.entriesIntro, level);

  const mimoKind = found ? 'trouve' : hintShown ? 'indice' : 'accueil';
  const mimoSource = found
    ? MIMO_MESSAGES.spotted
    : hintShown
      ? MIMO_MESSAGES.hint
      : MIMO_MESSAGES.welcome;
  const mimoMessage = pickForLevel(mimoSource, level);
  const mimoAudioId = getMimoAudioId(mimoKind, level);
  const mimoMood = found ? 'encouragement' : hintShown ? 'observation' : 'accueil';

  const handleSpot = () => {
    setFound(true);
    setHintShown(false);
    if (soundEffects) ambientAudio.playSoftChime();
    if (autoRead && voiceEnabled) {
      const msg = pickForLevel(MIMO_MESSAGES.spotted, level);
      speak(msg, { audioId: getMimoAudioId('trouve', level) });
    }
  };

  const handleHint = () => {
    setHintShown(true);
    if (soundEffects) ambientAudio.playSoftTap();
    if (autoRead && voiceEnabled) {
      const msg = pickForLevel(MIMO_MESSAGES.hint, level);
      speak(msg, { audioId: getMimoAudioId('indice', level) });
    }
  };

  const handleReplay = () => {
    setFound(false);
    setHintShown(false);
    setSpotIndex((prev) => (prev + 1) % 3);
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const handleLevelChange = (next: Level) => {
    setLevel(next);
    if (soundEffects) ambientAudio.playSoftTap();
    const nextAutoRead =
      useAppStore.getState().settings.autoRead && useAppStore.getState().settings.voiceEnabled;
    if (nextAutoRead) {
      const msg = pickForLevel(MIMO_MESSAGES.welcome, next);
      speak(msg, { audioId: getMimoAudioId('accueil', next) });
    }
  };

  const handleToggleAmbient = () => {
    const next = !ambientSound;
    toggleAmbientSound();
    if (next) ambientAudio.startAmbient();
    else ambientAudio.stopAmbient();
  };

  return (
    <div className="space-y-7">
      {/* En-tête naturaliste + Scène immersive + Mimo */}
      <Card as="section" className="p-5 sm:p-7 space-y-6">
        <div className="space-y-3 pb-4 notebook-rule">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-earth-ink">
              {APP_IDENTITY.brand} · {levelDef.name} ({levelDef.ages})
            </p>
            <Button
              variant={ambientSound ? 'primary' : 'secondary'}
              icon={
                ambientSound ? (
                  <LeafSoundOnIcon className="w-4 h-4" />
                ) : (
                  <LeafSoundOffIcon className="w-4 h-4" />
                )
              }
              aria-pressed={ambientSound}
              onClick={handleToggleAmbient}
            >
              {ambientSound ? HOME_TEXTS.scene.ambientOn : HOME_TEXTS.scene.ambientOff}
            </Button>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-forest leading-tight">
            {APP_IDENTITY.homeHeadline}
          </h1>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ListenButton
              text={`${APP_IDENTITY.homeHeadline} ${introText}`}
              segments={[APP_IDENTITY.homeHeadline, introText]}
            />
            <Link
              to="/missions"
              className="inline-flex min-h-[var(--target-min)] items-center justify-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm sm:text-base font-semibold text-paper hover:bg-forest-deep transition-colors shadow-sm"
            >
              <CompassIcon className="w-5 h-5" />
              <span>Commencer l&apos;aventure</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 lg:col-span-8">
            <HomeCanopyScene
              level={level}
              spotIndex={spotIndex}
              found={found}
              hintShown={hintShown}
              onSpot={handleSpot}
              onHint={handleHint}
              onReplay={handleReplay}
            />
          </div>

          <div className="md:col-span-5 lg:col-span-4">
            <MimoCompanion message={mimoMessage} audioId={mimoAudioId} mood={mimoMood} />
          </div>
        </div>
      </Card>

      {/* Sélecteur de niveau immédiat */}
      <section aria-labelledby="level-picker-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="level-picker-heading"
            className="font-display text-xl sm:text-2xl font-semibold text-forest"
          >
            Choisis ton niveau d&apos;observation
          </h2>
          <p className="text-xs sm:text-sm text-earth-ink">
            Modifiable à tout moment ·{' '}
            {level === 1 ? 'Boutons agrandis (56 px)' : 'Lecture et textes adaptés'}
          </p>
        </div>

        <LevelPicker variant="cards" value={level} onChange={handleLevelChange} />
      </section>

      {/* 4 entrées principales */}
      <section aria-labelledby="entries-heading" className="space-y-3">
        <h2
          id="entries-heading"
          className="font-display text-xl sm:text-2xl font-semibold text-forest"
        >
          {entriesTitle}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HOME_TEXTS.cards.map((card) => {
            const Icon = ENTRY_ICONS[card.id];
            const summary = pickForLevel(card.summary, level);
            const isProtected = card.id === 'educators';
            return (
              <Link
                key={card.id}
                to={card.to}
                className="notebook-card group flex min-h-[var(--target-min)] flex-col justify-between rounded-2xl border border-border-warm bg-paper p-5 shadow-[var(--shadow-sheet)] transition-colors hover:border-forest hover:bg-sage-tint"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-forest-deep group-hover:bg-forest group-hover:text-paper transition-colors">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-beige border border-border-warm px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-earth-ink text-right leading-tight">
                      {isProtected ? <LockIcon className="w-3.5 h-3.5 shrink-0" /> : null}
                      <span>{card.badge}</span>
                    </span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-forest pt-1">
                    {card.title}
                  </h3>
                  <p className="text-sm sm:text-base text-earth-ink leading-relaxed">{summary}</p>
                </div>

                <span className="mt-4 inline-flex items-center text-sm font-semibold text-forest group-hover:underline">
                  Ouvrir cette rubrique →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Modèle éthique */}
      <Card as="section" tone="sage" aria-labelledby="commitments-heading">
        <h2
          id="commitments-heading"
          className="font-display text-lg sm:text-xl font-semibold text-forest-deep mb-3"
        >
          Un carnet pensé dans le respect des enfants
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {APP_IDENTITY.commitments.map((item) => (
            <div key={item.id} className="rounded-xl bg-paper/90 border border-sage/70 p-3.5">
              <p className="font-semibold text-sm text-forest">{item.title}</p>
              <p className="mt-1 text-xs sm:text-sm text-earth-ink leading-snug">{item.detail}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
