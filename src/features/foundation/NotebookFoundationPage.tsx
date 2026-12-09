import { Link } from 'react-router';
import {
  CARNET_BADGES,
  buildNotebookSummarySegments,
} from '@/content/config/engine-speech';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { PHYLLIUM_GAMES } from '@/content/modules/phyllium/games';
import {
  PHYLLIUM_DISCOVERIES,
  PHYLLIUM_MISSIONS,
} from '@/content/modules/phyllium/missions';
import { pickForLevel } from '@/core/content/level';
import { evaluateUnlockedBadges } from '@/core/progress/badges';
import { useAppStore } from '@/core/storage/appStore';
import { readPersistedVersion, STORAGE_KEY, STORAGE_VERSION } from '@/core/storage/versionedStorage';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { BadgeEmblem, NaturalistSeal } from './BadgeEmblem';

export function NotebookFoundationPage() {
  const level = useAppStore((s) => s.level);
  const progress = useAppStore((s) => s.progress);
  const setChildFirstName = useAppStore((s) => s.setChildFirstName);

  const { childFirstName, completedMissions, discoveries, labObservations, gamesPlayed } =
    progress;

  const levelDef = LEVELS_BY_ID[level];
  const storedVersion = readPersistedVersion(STORAGE_KEY);
  const doneCount = PHYLLIUM_MISSIONS.filter((m) => completedMissions.includes(m.id)).length;
  const distinctGamesCount = PHYLLIUM_GAMES.filter((g) => (gamesPlayed[g.id] ?? 0) > 0).length;
  const totalGamesPlayed = Object.values(gamesPlayed).reduce((acc, n) => acc + n, 0);
  const terrariumChallenges = gamesPlayed['terrarium-3d'] ?? 0;
  const quizCompletedCount = ['g10-vrai-faux', 'g7-qui-suis-je', 'g11-intrus'].filter(
    (id) => (gamesPlayed[id] ?? 0) > 0,
  ).length;
  const unlockedDiscoveries = PHYLLIUM_DISCOVERIES.filter((d) => discoveries.includes(d.id));
  const unlockedBadges = evaluateUnlockedBadges(progress);

  const summary =
    childFirstName.trim().length > 0
      ? `Voici le carnet de ${childFirstName}. Tu as déjà réussi ${doneCount} mission${doneCount > 1 ? 's' : ''} au niveau ${levelDef.name} et débloqué ${unlockedBadges.length} badge${unlockedBadges.length > 1 ? 's' : ''}.`
      : `Voici ton carnet de naturaliste. Tu as réussi ${doneCount} mission${doneCount > 1 ? 's' : ''}. Tu peux aussi écrire ton prénom pour ton futur diplôme.`;
  const spokenSummarySegments = buildNotebookSummarySegments(
    doneCount,
    childFirstName.trim().length > 0,
  );

  return (
    <div className="space-y-6">
      {/* En-tête du carnet */}
      <Card as="section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
            Sauvegarde locale · Schéma v{storedVersion ?? STORAGE_VERSION} · {unlockedBadges.length}/
            {CARNET_BADGES.length} badges
          </span>
          <Link to="/" className="text-sm font-semibold text-forest hover:underline">
            ← Retour à l’accueil
          </Link>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          Mon carnet de naturaliste
        </h1>
        <p className="text-base text-earth-ink">{summary}</p>
        <div className="flex flex-wrap items-center gap-3">
          <ListenButton text={summary} segments={spokenSummarySegments} />
          <Link
            to="/carnet/diplome"
            className="min-h-[var(--target-min)] inline-flex items-center justify-center rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-paper shadow-sm hover:bg-forest-deep transition-colors"
          >
            Voir mon diplôme A4 →
          </Link>
        </div>
      </Card>

      {/* Tableau de bord centralisé de la progression */}
      <section aria-label="Progression détaillée" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card as="div" className="space-y-1.5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Missions guidées
          </p>
          <p className="font-display text-2xl font-bold text-forest">
            {doneCount} / {PHYLLIUM_MISSIONS.length}
          </p>
          <p className="text-xs text-earth-ink">
            {unlockedDiscoveries.length} fiche{unlockedDiscoveries.length > 1 ? 's' : ''} découverte
            {unlockedDiscoveries.length > 1 ? 's' : ''}
          </p>
          <Link to="/missions" className="inline-block text-xs font-semibold text-forest hover:underline pt-1">
            Explorer les missions →
          </Link>
        </Card>

        <Card as="div" className="space-y-1.5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Laboratoire 3D
          </p>
          <p className="font-display text-2xl font-bold text-forest">
            {labObservations.length}
          </p>
          <p className="text-xs text-earth-ink">
            Observation{labObservations.length > 1 ? 's' : ''} anatomique
            {labObservations.length > 1 ? 's' : ''} validée
            {labObservations.length > 1 ? 's' : ''}
          </p>
          <Link to="/jeux/g12-laboratoire" className="inline-block text-xs font-semibold text-forest hover:underline pt-1">
            Ouvrir le Labo 3D →
          </Link>
        </Card>

        <Card as="div" className="space-y-1.5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Terrarium 3D vivant
          </p>
          <p className="font-display text-2xl font-bold text-forest">
            {terrariumChallenges > 0 ? 'Défi réussi' : 'À explorer'}
          </p>
          <p className="text-xs text-earth-ink">
            {terrariumChallenges > 0
              ? `${terrariumChallenges} défi${terrariumChallenges > 1 ? 's' : ''} soigneur validé${terrariumChallenges > 1 ? 's' : ''}`
              : 'Repère les 4 stades et équilibre les soins'}
          </p>
          <Link to="/terrarium" className="inline-block text-xs font-semibold text-forest hover:underline pt-1">
            Visiter le terrarium →
          </Link>
        </Card>

        <Card as="div" className="space-y-1.5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Mini-jeux & Quiz
          </p>
          <p className="font-display text-2xl font-bold text-forest">
            {distinctGamesCount} / {PHYLLIUM_GAMES.length}
          </p>
          <p className="text-xs text-earth-ink">
            {quizCompletedCount}/3 quiz · {totalGamesPlayed} partie{totalGamesPlayed > 1 ? 's' : ''}
          </p>
          <Link to="/jeux" className="inline-block text-xs font-semibold text-forest hover:underline pt-1">
            Jouer aux activités →
          </Link>
        </Card>
      </section>

      {/* Système de 5 badges pédagogiques */}
      <Card as="section" tone="sage" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-deep">
              Mes 5 badges de naturaliste ({unlockedBadges.length}/{CARNET_BADGES.length})
            </h2>
            <p className="text-sm text-earth-ink">
              Accomplis les missions, observe dans le Laboratoire 3D et relève le défi du Terrarium
              pour débloquer chaque badge.
            </p>
          </div>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CARNET_BADGES.map((badge) => {
            const isUnlocked = unlockedBadges.includes(badge.id);
            return (
              <li
                key={badge.id}
                data-badge-id={badge.id}
                data-badge-unlocked={isUnlocked ? 'true' : 'false'}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isUnlocked
                    ? 'border-forest bg-paper shadow-sm'
                    : 'border-sage bg-paper/75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <BadgeEmblem badgeId={badge.id} unlocked={isUnlocked} className="w-12 h-12 shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-forest-deep text-sm">{badge.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isUnlocked
                            ? 'bg-sage-soft text-forest-deep'
                            : 'bg-beige text-earth-ink'
                        }`}
                      >
                        {isUnlocked ? 'Débloqué' : 'À débloquer'}
                      </span>
                    </div>
                    <p className="text-xs text-forest leading-snug">{badge.description}</p>
                    <p className="text-[11px] text-earth-ink leading-snug">
                      <strong>Critère :</strong> {badge.criteria}
                    </p>
                  </div>
                </div>
                <ListenButton
                  text={`${badge.title}. ${badge.description}`}
                  segments={[badge.title, badge.description]}
                  label="Écouter"
                />
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Prénom + Aperçu Diplôme A4 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card as="section" className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-forest">
            Prénom sur cet appareil (optionnel)
          </h2>
          <p className="text-sm text-earth-ink">
            Ce prénom personnalise ton diplôme imprimable au format A4. Il reste enregistré
            uniquement sur cet appareil.
          </p>
          <label htmlFor="notebook-firstname" className="block text-sm font-semibold text-forest">
            Prénom de l&apos;explorateur ou de l&apos;exploratrice
          </label>
          <input
            id="notebook-firstname"
            type="text"
            maxLength={40}
            value={childFirstName}
            onChange={(e) => setChildFirstName(e.target.value)}
            placeholder="Ex. Camille"
            className="w-full min-h-[var(--target-min)] rounded-xl border border-sage bg-beige/60 px-3.5 py-2 text-base text-forest placeholder:text-earth-ink/60"
          />
          <p className="text-xs text-earth-ink">
            Niveau enregistré : <strong>{level}. {levelDef.name}</strong> ({levelDef.ages}).
          </p>
        </Card>

        <Card as="section" className="space-y-3 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-forest">
                Diplôme de naturaliste (A4)
              </h2>
              <p className="text-sm text-earth-ink leading-relaxed">
                Imprime ou enregistre en PDF ton diplôme officiel portant ton prénom, la date, tes
                badges obtenus et le cachet « Mission Phyllium — Apprenti Naturaliste ».
              </p>
            </div>
            <NaturalistSeal className="w-20 h-20 shrink-0 hidden sm:block" />
          </div>
          <div>
            <Link
              to="/carnet/diplome"
              className="min-h-[var(--target-min)] inline-flex items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-paper shadow-sm hover:bg-forest-deep transition-colors"
            >
              Ouvrir et imprimer le diplôme A4 →
            </Link>
          </div>
        </Card>
      </div>

      {/* Découvertes débloquées via les missions */}
      <Card as="section" className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-forest">
          Mes découvertes scientifiques ({unlockedDiscoveries.length}/{PHYLLIUM_DISCOVERIES.length})
        </h2>
        {unlockedDiscoveries.length === 0 ? (
          <p className="text-sm text-earth-ink">
            Accomplis une mission dans{' '}
            <Link to="/missions" className="font-semibold text-forest underline">
              Commencer l’aventure
            </Link>{' '}
            pour collectionner tes premières fiches de découvertes !
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {unlockedDiscoveries.map((disc) => {
              const discSummary = pickForLevel(disc.summary, level);
              return (
                <div
                  key={disc.id}
                  className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-forest-deep font-semibold text-sm">
                    <CheckIcon className="w-4 h-4 shrink-0" />
                    <span>{disc.title}</span>
                  </div>
                  <p className="text-sm text-forest leading-snug">{discSummary}</p>
                  <ListenButton
                    text={`${disc.title}. ${discSummary}`}
                    segments={[disc.title, discSummary]}
                    label="Écouter"
                  />
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
