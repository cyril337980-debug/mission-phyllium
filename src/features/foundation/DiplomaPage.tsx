import { Link } from 'react-router';
import { CARNET_BADGES } from '@/content/config/engine-speech';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { PHYLLIUM_GAMES } from '@/content/modules/phyllium/games';
import { PHYLLIUM_MISSIONS } from '@/content/modules/phyllium/missions';
import { evaluateUnlockedBadges } from '@/core/progress/badges';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { CheckIcon } from '@/design-system/components/Icons';
import { PrintSheet } from '@/design-system/components/PrintSheet';
import { BadgeEmblem, NaturalistSeal } from './BadgeEmblem';

export function DiplomaPage() {
  const level = useAppStore((s) => s.level);
  const progress = useAppStore((s) => s.progress);
  const setChildFirstName = useAppStore((s) => s.setChildFirstName);

  const levelDef = LEVELS_BY_ID[level];
  const unlockedBadges = evaluateUnlockedBadges(progress);
  const completedMissionsCount = PHYLLIUM_MISSIONS.filter((m) =>
    progress.completedMissions.includes(m.id),
  ).length;
  const distinctGamesCount = PHYLLIUM_GAMES.filter(
    (g) => (progress.gamesPlayed[g.id] ?? 0) > 0,
  ).length;
  const terrariumDone = (progress.gamesPlayed['terrarium-3d'] ?? 0) > 0;
  const labCount = progress.labObservations.length;

  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const recipientName =
    progress.childFirstName.trim().length > 0
      ? progress.childFirstName.trim()
      : 'Apprenti(e) Naturaliste';

  return (
    <div className="space-y-5">
      {/* Barre d'actions écran (masquée à l'impression) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage bg-sage-tint px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/carnet"
            className="min-h-[var(--target-min)] inline-flex items-center rounded-xl border border-border-warm bg-paper px-3.5 py-2 text-sm font-semibold text-forest hover:bg-sage-soft"
          >
            ← Retour au carnet
          </Link>
          <div className="flex items-center gap-2">
            <label htmlFor="diploma-firstname" className="text-xs font-semibold text-forest">
              Prénom :
            </label>
            <input
              id="diploma-firstname"
              type="text"
              maxLength={40}
              value={progress.childFirstName}
              onChange={(e) => setChildFirstName(e.target.value)}
              placeholder="Ex. Camille"
              className="min-h-[var(--target-min)] w-40 rounded-xl border border-sage bg-paper px-3 py-1.5 text-sm text-forest placeholder:text-earth-ink/60"
            />
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => window.print()}
          data-testid="print-diploma-button"
        >
          Imprimer / Enregistrer en PDF
        </Button>
      </div>

      {/* Feuille A4 imprimable */}
      <PrintSheet
        title="Diplôme d’Apprenti Naturaliste"
        subtitle="Parcours scientifique Phyllium philippinicum · Édition imprimable A4"
        className="diploma-sheet border-2 border-forest/40"
      >
        <div className="rounded-2xl border-2 border-dashed border-sage bg-[#FCFBF7] p-5 sm:p-8 space-y-6">
          <div className="text-center space-y-2 border-b border-earth/25 pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-earth-ink">
              Certificat d’exploration naturaliste
            </p>
            <p className="text-sm text-earth-ink">Ce diplôme est décerné avec félicitations à</p>
            <p
              className="font-display text-3xl sm:text-4xl font-bold text-forest pt-1"
              data-testid="diploma-recipient"
            >
              {recipientName}
            </p>
            <p className="text-sm text-earth-ink">
              Parcours suivi au niveau <strong>{levelDef.name}</strong> ({levelDef.ages}) · Délivré le{' '}
              <strong>{formattedDate}</strong>
            </p>
          </div>

          {/* Synthèse des réussites */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl border border-sage bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{completedMissionsCount}/{PHYLLIUM_MISSIONS.length}</p>
              <p className="text-xs text-earth-ink">Missions guidées</p>
            </div>
            <div className="rounded-xl border border-sage bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{labCount}</p>
              <p className="text-xs text-earth-ink">Observations Labo 3D</p>
            </div>
            <div className="rounded-xl border border-sage bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{terrariumDone ? 'Réussi' : 'En cours'}</p>
              <p className="text-xs text-earth-ink">Défi Terrarium 3D</p>
            </div>
            <div className="rounded-xl border border-sage bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{distinctGamesCount}/{PHYLLIUM_GAMES.length}</p>
              <p className="text-xs text-earth-ink">Mini-jeux & quiz</p>
            </div>
          </div>

          {/* Badges obtenus */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-forest text-center">
              Badges de naturaliste ({unlockedBadges.length}/{CARNET_BADGES.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {CARNET_BADGES.map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-2.5 text-center flex flex-col items-center gap-1.5 ${
                      isUnlocked
                        ? 'border-forest/50 bg-sage-tint'
                        : 'border-border-warm bg-paper/70 opacity-65'
                    }`}
                  >
                    <BadgeEmblem badgeId={badge.id} unlocked={isUnlocked} className="w-11 h-11" />
                    <p className="text-xs font-bold text-forest leading-tight">{badge.title}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-earth-ink">
                      {isUnlocked ? (
                        <>
                          <CheckIcon className="w-3.5 h-3.5 text-forest" />
                          Obtenu
                        </>
                      ) : (
                        'À débloquer'
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Signature & cachet officiel */}
          <div className="pt-4 border-t border-earth/25 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-sm font-semibold text-forest">
                « Mission Phyllium — Apprenti Naturaliste »
              </p>
              <p className="text-xs text-earth-ink max-w-md leading-relaxed">
                Observation bienveillante du vivant, respect des insectes et découverte du mimétisme
                foliaire chez <em>Phyllium philippinicum</em>.
              </p>
            </div>
            <NaturalistSeal className="w-28 h-28 shrink-0" />
          </div>
        </div>
      </PrintSheet>
    </div>
  );
}
