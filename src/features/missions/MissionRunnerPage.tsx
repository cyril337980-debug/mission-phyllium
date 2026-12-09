import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { LEVELS_BY_ID } from '@/content/config/levels';
import type { MediaId } from '@/content/mediaRegistry';
import {
  getDiscoveryById,
  getMissionById,
  PHYLLIUM_MISSIONS,
} from '@/content/modules/phyllium/missions';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { Level, MissionDefinition } from '@/core/content/types';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';
import { AnatomyExplorer } from '@/features/activities/AnatomyExplorer';
import { CamouflageExplorer } from '@/features/activities/CamouflageExplorer';
import { ChoiceActivity } from '@/features/activities/ChoiceActivity';
import { CompareActivity } from '@/features/activities/CompareActivity';
import { DragToTargetActivity } from '@/features/activities/DragToTargetActivity';
import { HiddenObjectActivity } from '@/features/activities/HiddenObjectActivity';
import { LifeCycleExplorer } from '@/features/activities/LifeCycleExplorer';
import { ScenarioActivity } from '@/features/activities/ScenarioActivity';
import { SequenceActivity } from '@/features/activities/SequenceActivity';
import { SexComparisonExplorer } from '@/features/activities/SexComparisonExplorer';
import { SortingActivity } from '@/features/activities/SortingActivity';
import { MimoCompanion } from '@/features/mascot/MimoCompanion';

type MissionPhase = 'intro' | 'explore' | 'activity' | 'conclusion';

function MissionSession({
  mission,
  level,
  onReplay,
}: {
  mission: MissionDefinition;
  level: Level;
  onReplay: () => void;
}) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const completeMission = useAppStore((s) => s.completeMission);
  const { speak } = useSpeech();
  const navigate = useNavigate();

  const [phase, setPhase] = useState<MissionPhase>('intro');
  const hasExploreStep =
    mission.engine === 'anatomy' ||
    mission.engine === 'life-cycle' ||
    mission.engine === 'compare' ||
    (mission.engine === 'choice' && Boolean(mission.config.explorer));
  const levelDef = LEVELS_BY_ID[level];

  const introText = pickForLevel(mission.intro, level);
  const conclusionText = pickForLevel(mission.conclusion, level);
  const introAudioId = resolveLevelAudioId(mission.introAudioId, level) ?? 'missions-intro';
  const conclusionAudioId = resolveLevelAudioId(mission.conclusionAudioId, level) ?? 'missions-intro';

  const nextMission = PHYLLIUM_MISSIONS.find((m) => m.number === mission.number + 1);
  const unlockedDiscoveries = mission.discoveries
    .map((id) => getDiscoveryById(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const startFromIntro = () => {
    if (soundEffects) ambientAudio.playSoftTap();
    setPhase(hasExploreStep ? 'explore' : 'activity');
  };

  const handleActivityComplete = () => {
    completeMission(mission.id, mission.discoveries);
    if (soundEffects) ambientAudio.playSoftChime();
    setPhase('conclusion');
    if (autoRead && voiceEnabled) {
      speak(conclusionText, { audioId: conclusionAudioId });
    }
  };

  return (
    <div className="space-y-5">
      {/* En-tête de mission */}
      <Card as="section" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-paper">
              Mission {mission.number} / {PHYLLIUM_MISSIONS.length}
            </span>
            <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
              Niveau {level} · {levelDef.name}
            </span>
          </div>
          <Link to="/missions" className="text-sm font-semibold text-forest hover:underline">
            ← Toutes les missions
          </Link>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          {mission.title}
        </h1>

        {/* Fil d'étape simple */}
        <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-earth-ink">
          <li className={phase === 'intro' ? 'font-bold text-forest' : ''}>1. Découvrir</li>
          <li aria-hidden="true">→</li>
          <li className={phase === 'explore' || phase === 'activity' ? 'font-bold text-forest' : ''}>
            2. Observer &amp; jouer
          </li>
          <li aria-hidden="true">→</li>
          <li className={phase === 'conclusion' ? 'font-bold text-forest' : ''}>3. Ma découverte</li>
        </ol>
      </Card>

      {/* Phase 1 : Introduction avec Mimo */}
      {phase === 'intro' ? (
        <Card as="section" className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <MediaFrame mediaId={mission.mediaId as MediaId} />
            </div>
            <div className="md:col-span-7 space-y-4">
              <MimoCompanion
                message={introText}
                audioId={introAudioId}
                mood="accueil"
              />
              <Button variant="primary" size="lg" onClick={startFromIntro} className="w-full sm:w-auto">
                Commencer l&apos;observation →
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Phase 2a : Exploration guidée (M3 anatomie, M4 cycle de vie, M6 camouflage, M7 mâle/femelle) */}
      {phase === 'explore' && mission.engine === 'anatomy' ? (
        <AnatomyExplorer
          config={mission.config}
          level={level}
          onStartGame={() => setPhase('activity')}
        />
      ) : null}

      {phase === 'explore' && mission.engine === 'life-cycle' ? (
        <LifeCycleExplorer
          config={mission.config}
          level={level}
          onStartGame={() => setPhase('activity')}
        />
      ) : null}

      {phase === 'explore' && mission.engine === 'choice' && mission.config.explorer ? (
        <CamouflageExplorer
          config={mission.config.explorer}
          level={level}
          onStartGame={() => setPhase('activity')}
        />
      ) : null}

      {phase === 'explore' && mission.engine === 'compare' ? (
        <SexComparisonExplorer
          config={mission.config}
          level={level}
          onStartGame={() => setPhase('activity')}
        />
      ) : null}

      {/* Phase 2b : Activité interactive */}
      {phase === 'activity' && mission.engine === 'hidden-object' ? (
        <HiddenObjectActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {phase === 'activity' && mission.engine === 'sorting' ? (
        <SortingActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {phase === 'activity' && mission.engine === 'anatomy' ? (
        <DragToTargetActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {phase === 'activity' && mission.engine === 'life-cycle' ? (
        <SequenceActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {phase === 'activity' && mission.engine === 'choice' ? (
        <ChoiceActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {phase === 'activity' && mission.engine === 'compare' ? (
        <CompareActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {phase === 'activity' && mission.engine === 'scenario' ? (
        <ScenarioActivity
          config={mission.config}
          level={level}
          onComplete={handleActivityComplete}
        />
      ) : null}

      {/* Phase 3 : Conclusion & Découverte débloquée */}
      {phase === 'conclusion' ? (
        <Card as="section" className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-forest px-3.5 py-1 text-sm font-semibold text-paper">
            <CheckIcon className="w-4 h-4" />
            <span>Mission {mission.number} accomplie !</span>
          </div>

          <MimoCompanion
            message={conclusionText}
            audioId={conclusionAudioId}
            mood="encouragement"
          />

          {unlockedDiscoveries.length > 0 ? (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-forest">
                Fiche enregistrée dans ton carnet de naturaliste
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {unlockedDiscoveries.map((disc) => {
                  const discSummary = pickForLevel(disc.summary, level);
                  return (
                    <div
                      key={disc.id}
                      className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-2.5"
                    >
                      <h3 className="font-display text-lg font-semibold text-forest-deep">
                        {disc.title}
                      </h3>
                      <p className="text-sm sm:text-base text-forest leading-relaxed">
                        {discSummary}
                      </p>
                      <ListenButton
                        text={`${disc.title}. ${discSummary}`}
                        segments={[disc.title, discSummary]}
                        label="Écouter la fiche"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {nextMission ? (
              <Button
                variant="primary"
                onClick={() => navigate(`/missions/${nextMission.id}`)}
              >
                Mission suivante : {nextMission.title} →
              </Button>
            ) : null}
            <Button variant="secondary" onClick={onReplay}>
              Rejouer cette mission
            </Button>
            <Link
              to="/missions"
              className="inline-flex min-h-[var(--target-min)] items-center justify-center rounded-xl border border-border-warm bg-paper px-4 py-2 text-sm font-semibold text-forest hover:bg-sage-tint"
            >
              Retour aux missions
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  );
}

export function MissionRunnerPage() {
  const { missionId } = useParams();
  const level = useAppStore((s) => s.level);
  const [replayCount, setReplayCount] = useState(0);

  const mission = getMissionById(missionId);
  if (!mission) {
    return (
      <Card as="section" className="space-y-4">
        <h1 className="font-display text-2xl font-semibold text-forest">Mission introuvable</h1>
        <p className="text-base text-earth-ink">
          Cette mission n’est pas encore ouverte ou son identifiant est inconnu.
        </p>
        <Link to="/missions" className="inline-block font-semibold text-forest underline">
          ← Retourner à la liste des missions
        </Link>
      </Card>
    );
  }

  return (
    <MissionSession
      key={`${mission.id}-${level}-${replayCount}`}
      mission={mission}
      level={level}
      onReplay={() => setReplayCount((c) => c + 1)}
    />
  );
}
