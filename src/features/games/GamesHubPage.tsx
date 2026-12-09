import { Link } from 'react-router';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { GAMES_HUB_INTRO } from '@/content/config/ui-texts';
import type { MediaId } from '@/content/mediaRegistry';
import { PHYLLIUM_GAMES } from '@/content/modules/phyllium/games';
import { pickForLevel } from '@/core/content/level';
import { useAppStore } from '@/core/storage/appStore';
import { Card } from '@/design-system/components/Card';
import { PuzzleIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { MediaFrame } from '@/design-system/components/MediaFrame';

export function GamesHubPage() {
  const level = useAppStore((s) => s.level);
  const gamesPlayed = useAppStore((s) => s.progress.gamesPlayed);
  const levelDef = LEVELS_BY_ID[level];

  const intro = pickForLevel(GAMES_HUB_INTRO, level);

  return (
    <div className="space-y-6">
      <Card as="section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
            Bibliothèque ludique · Niveau {level} ({levelDef.name}) · 12/12 jeux ouverts
          </span>
          <Link to="/" className="text-sm font-semibold text-forest hover:underline">
            ← Retour à l’accueil
          </Link>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          Jouer et apprendre : les mini-jeux
        </h1>
        <p className="text-base text-earth-ink leading-relaxed">{intro}</p>
        <ListenButton
          text={intro}
          audioId={resolveLevelAudioId('games-intro', level) ?? 'games-intro'}
        />
      </Card>

      {/* Mini-jeux actifs 1 à 6 */}
      <section aria-label="Mini-jeux disponibles" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PHYLLIUM_GAMES.map((game) => {
          const goal = pickForLevel(game.shortGoal, level);
          const count = gamesPlayed[game.id] ?? 0;

          return (
            <Card key={game.id} as="article" className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                    Mini-jeu {game.number}
                  </span>
                  {count > 0 ? (
                    <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-semibold text-forest-deep">
                      {count} partie{count > 1 ? 's' : ''} jouée{count > 1 ? 's' : ''}
                    </span>
                  ) : (
                    <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-semibold text-forest-deep">
                      Disponible · Rejouable
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-4">
                    <MediaFrame
                      mediaId={game.mediaId as MediaId}
                      showCaption={false}
                      showCredit={false}
                    />
                  </div>
                  <div className="col-span-8 space-y-1">
                    <h2 className="font-display text-lg font-semibold text-forest leading-snug">
                      {game.title}
                    </h2>
                    <p className="text-sm text-earth-ink leading-snug">{goal}</p>
                  </div>
                </div>
              </div>

              <Link
                to={`/jeux/${game.id}`}
                className="inline-flex min-h-[var(--target-min)] items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm sm:text-base font-semibold text-paper hover:bg-forest-deep transition-colors shadow-sm"
              >
                <PuzzleIcon className="w-5 h-5" />
                <span>{count > 0 ? 'Rejouer ce jeu' : 'Jouer à ce jeu'}</span>
              </Link>
            </Card>
          );
        })}
      </section>

      {/* Expériences 3D PBR actives : Visionneuse anatomique (Jalon 6B) & Terrarium vivant (Jalon 7) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card as="section" tone="sage" className="flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <span className="inline-flex rounded-full bg-forest px-2.5 py-0.5 text-xs font-semibold text-paper">
              Actif · Jalon 6B
            </span>
            <h2 className="font-display text-lg font-semibold text-forest-deep">
              Visionneuse anatomique 3D PBR (360°)
            </h2>
            <p className="text-sm text-forest-deep/90 leading-relaxed">
              Observe en 3D réaliste la femelle, le mâle, le jeune et l’œuf sous tous les angles
              (dessus, trois-quarts et profil fin) avec repères sonorisés et loupe macro.
            </p>
          </div>
          <Link
            to="/jeux/g12-laboratoire"
            className="inline-flex min-h-[var(--target-min)] items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-paper hover:bg-forest-deep transition-colors shadow-sm"
          >
            Ouvrir la visionneuse 3D →
          </Link>
        </Card>

        <Card as="section" tone="sage" className="flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <span className="inline-flex rounded-full bg-forest px-2.5 py-0.5 text-xs font-semibold text-paper">
              Nouveau · Jalon 7 actif
            </span>
            <h2 className="font-display text-lg font-semibold text-forest-deep">
              Terrarium 3D vivant (écosystème interactif)
            </h2>
            <p className="text-sm text-forest-deep/90 leading-relaxed">
              Explore un vivarium en verre et bois à 360°, retrouve les 4 stades camouflés dans les
              ronces, brumise les feuilles et accompagne le cycle du vivant sans aucune mécanique
              punitive.
            </p>
          </div>
          <Link
            to="/terrarium"
            className="inline-flex min-h-[var(--target-min)] items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-paper hover:bg-forest-deep transition-colors shadow-sm"
          >
            Ouvrir le Terrarium 3D →
          </Link>
        </Card>
      </div>
    </div>
  );
}
