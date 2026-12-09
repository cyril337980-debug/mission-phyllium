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

function BrambleCornerOrnament({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={`pointer-events-none w-16 h-16 sm:w-20 sm:h-20 ${className}`}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Rameau doré principal */}
      <path
        d="M8 86C14 54 32 30 86 10"
        stroke="#B67E1C"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M22 60C20 44 26 32 38 22"
        stroke="#C9963B"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Feuilles de ronce vertes et dorées */}
      <path
        d="M16 70C10 56 16 44 28 42C27 55 23 64 16 70Z"
        fill="#3F7A48"
        fillOpacity="0.88"
        stroke="#2F5E38"
        strokeWidth="1.2"
      />
      <path
        d="M36 42C34 28 43 18 56 18C52 30 45 38 36 42Z"
        fill="#5D9448"
        fillOpacity="0.86"
        stroke="#2F5E38"
        strokeWidth="1.2"
      />
      <path
        d="M44 28C54 16 68 12 78 16C70 26 57 30 44 28Z"
        fill="#C9963B"
        fillOpacity="0.38"
        stroke="#B67E1C"
        strokeWidth="1.2"
      />
      {/* Petites baies/boutons dorés */}
      <circle cx="14" cy="40" r="2.6" fill="#C9963B" />
      <circle cx="62" cy="14" r="2.4" fill="#C9963B" />
      <circle cx="28" cy="24" r="2" fill="#3F7A48" />
    </svg>
  );
}

function PhylliumIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 92"
      className={className}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Pattes foliacées stylisées */}
      <path
        d="M72 34C56 26 42 20 30 24C36 32 50 36 66 38"
        fill="#70A354"
        stroke="#2F5E38"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M108 34C124 26 138 20 150 24C144 32 130 36 114 38"
        fill="#70A354"
        stroke="#2F5E38"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M66 50C48 48 34 52 24 62C36 66 52 62 66 56"
        fill="#5D9146"
        stroke="#2F5E38"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M114 50C132 48 146 52 156 62C144 66 128 62 114 56"
        fill="#5D9146"
        stroke="#2F5E38"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M72 64C56 70 46 78 40 86C52 84 64 76 74 68"
        fill="#4A7E3C"
        stroke="#2F5E38"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M108 64C124 70 134 78 140 86C128 84 116 76 106 68"
        fill="#4A7E3C"
        stroke="#2F5E38"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Abdomen en forme de feuille */}
      <path
        d="M90 28C72 34 62 50 66 68C70 80 80 86 90 88C100 86 110 80 114 68C118 50 108 34 90 28Z"
        fill="#5F9A49"
        stroke="#254C2E"
        strokeWidth="2"
      />
      {/* Élytres / nervure centrale et nervures secondaires */}
      <path d="M90 28V87" stroke="#E8F2DF" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M90 42C82 46 76 52 72 58" stroke="#D8EAC8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M90 42C98 46 104 52 108 58" stroke="#D8EAC8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M90 56C82 60 76 66 74 72" stroke="#D8EAC8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M90 56C98 60 104 66 106 72" stroke="#D8EAC8" strokeWidth="1.2" strokeLinecap="round" />
      {/* Liseré doré mimétique */}
      <path
        d="M90 28C72 34 62 50 66 68C70 80 80 86 90 88C100 86 110 80 114 68C118 50 108 34 90 28Z"
        stroke="#C28A22"
        strokeOpacity="0.55"
        strokeWidth="1"
      />

      {/* Thorax et tête */}
      <ellipse cx="90" cy="24" rx="7" ry="6.5" fill="#4A7E3C" stroke="#254C2E" strokeWidth="1.6" />
      <circle cx="90" cy="15.5" r="4.5" fill="#5F9A49" stroke="#254C2E" strokeWidth="1.6" />
      {/* Antennes */}
      <path d="M87 12C82 7 76 6 72 8" stroke="#7A5311" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M93 12C98 7 104 6 108 8" stroke="#7A5311" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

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
        className="diploma-sheet border-2 border-[#B67E1C]/55 bg-[#FCFBF7]"
      >
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#B67E1C]/45 bg-[#FCFBF7] p-6 sm:p-8 space-y-6 shadow-inner">
          {/* Ornements botaniques dorés et verts dans les 4 coins */}
          <BrambleCornerOrnament className="absolute top-1.5 left-1.5 -scale-y-100" />
          <BrambleCornerOrnament className="absolute top-1.5 right-1.5 scale-x-[-1] -scale-y-100" />
          <BrambleCornerOrnament className="absolute bottom-1.5 left-1.5" />
          <BrambleCornerOrnament className="absolute bottom-1.5 right-1.5 -scale-x-100" />

          {/* Filigrane léger en arrière-plan */}
          <PhylliumIllustration className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 w-64 h-36 opacity-[0.07]" />

          <div className="relative text-center space-y-2 border-b border-[#B67E1C]/30 pb-5">
            <div className="flex justify-center pb-1">
              <PhylliumIllustration className="w-28 h-14 drop-shadow-sm" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5311]">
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
          <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl border border-[#B67E1C]/35 bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{completedMissionsCount}/{PHYLLIUM_MISSIONS.length}</p>
              <p className="text-xs text-earth-ink">Missions guidées</p>
            </div>
            <div className="rounded-xl border border-[#B67E1C]/35 bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{labCount}</p>
              <p className="text-xs text-earth-ink">Observations Labo 3D</p>
            </div>
            <div className="rounded-xl border border-[#B67E1C]/35 bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{terrariumDone ? 'Réussi' : 'En cours'}</p>
              <p className="text-xs text-earth-ink">Défi Terrarium 3D</p>
            </div>
            <div className="rounded-xl border border-[#B67E1C]/35 bg-paper px-3 py-2.5">
              <p className="text-xl font-bold text-forest">{distinctGamesCount}/{PHYLLIUM_GAMES.length}</p>
              <p className="text-xs text-earth-ink">Mini-jeux & quiz</p>
            </div>
          </div>

          {/* Badges obtenus */}
          <div className="relative space-y-3">
            <h3 className="font-display text-lg font-semibold text-forest text-center">
              Badges de naturaliste ({unlockedBadges.length}/{CARNET_BADGES.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {CARNET_BADGES.map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl border-2 p-2.5 text-center flex flex-col items-center justify-between gap-2 transition-colors ${
                      isUnlocked
                        ? 'border-[#C28A22]/70 bg-gradient-to-b from-[#F5FAEE] to-[#E9F2DE] shadow-sm'
                        : 'border-[#C9B382]/65 bg-gradient-to-b from-[#FCF8ED] to-[#F5EEDB]'
                    }`}
                  >
                    <BadgeEmblem badgeId={badge.id} unlocked={isUnlocked} className="w-12 h-12" />
                    <p className="text-xs font-bold text-forest leading-tight">{badge.title}</p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        isUnlocked
                          ? 'bg-[#2F5E38] text-[#FCFBF7]'
                          : 'border border-[#B67E1C]/45 bg-[#FFF9EB] text-[#7A5311]'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <CheckIcon className="w-3 h-3 text-[#F4D078]" />
                          Obtenu
                        </>
                      ) : (
                        '☆ À débloquer'
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Signature & cachet officiel */}
          <div className="relative pt-4 border-t border-[#B67E1C]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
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
