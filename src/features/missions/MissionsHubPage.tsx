import { Link } from 'react-router';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { MISSIONS_HUB_INTRO } from '@/content/config/ui-texts';
import type { MediaId } from '@/content/mediaRegistry';
import { PHYLLIUM_MISSIONS } from '@/content/modules/phyllium/missions';
import { pickForLevel } from '@/core/content/level';
import { useAppStore } from '@/core/storage/appStore';
import { Card } from '@/design-system/components/Card';
import { CheckIcon, CompassIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export function MissionsHubPage() {
  const level = useAppStore((s) => s.level);
  const completedMissions = useAppStore((s) => s.progress.completedMissions);
  const levelDef = LEVELS_BY_ID[level];

  const completedCount = PHYLLIUM_MISSIONS.filter((m) =>
    completedMissions.includes(m.id),
  ).length;

  const intro = pickForLevel(MISSIONS_HUB_INTRO, level);

  return (
    <div className="space-y-6">
      <Card as="section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
            Parcours d’aventure · Niveau {level} ({levelDef.name}) · {completedCount}/
            {PHYLLIUM_MISSIONS.length} réussies
          </span>
          <Link to="/" className="text-sm font-semibold text-forest hover:underline">
            ← Retour à l’accueil
          </Link>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          Commencer l&apos;aventure : les missions
        </h1>
        <p className="text-base text-earth-ink leading-relaxed">{intro}</p>
        <ListenButton text={intro} audioId={resolveLevelAudioId('missions-intro', level)} />
      </Card>

      {/* Les 8 missions actives */}
      <section aria-label="Missions disponibles" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PHYLLIUM_MISSIONS.map((mission) => {
          const isDone = completedMissions.includes(mission.id);
          const goal = pickForLevel(mission.shortGoal, level);

          return (
            <Card key={mission.id} as="article" className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                    Mission {mission.number}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-0.5 text-xs font-semibold text-paper">
                      <CheckIcon className="w-3.5 h-3.5" />
                      <span>Découverte</span>
                    </span>
                  ) : (
                    <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-semibold text-forest-deep">
                      Disponible
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-4">
                    <MediaFrame
                      mediaId={mission.mediaId as MediaId}
                      showCaption={false}
                      showCredit={false}
                    />
                  </div>
                  <div className="col-span-8 space-y-1">
                    <h2 className="font-display text-lg font-semibold text-forest leading-snug">
                      {mission.title}
                    </h2>
                    <p className="text-sm text-earth-ink leading-snug">{goal}</p>
                  </div>
                </div>
              </div>

              <Link
                to={`/missions/${mission.id}`}
                className="inline-flex min-h-[var(--target-min)] items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm sm:text-base font-semibold text-paper hover:bg-forest-deep transition-colors shadow-sm"
              >
                <CompassIcon className="w-5 h-5" />
                <span>{isDone ? 'Rejouer la mission' : 'Commencer cette mission'}</span>
              </Link>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
