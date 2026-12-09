import { Link } from 'react-router';
import {
  CARNET_BADGES,
  buildNotebookSummarySegments,
} from '@/content/config/engine-speech';
import { LEVELS_BY_ID } from '@/content/config/levels';
import {
  PHYLLIUM_DISCOVERIES,
  PHYLLIUM_MISSIONS,
} from '@/content/modules/phyllium/missions';
import { pickForLevel } from '@/core/content/level';
import { useAppStore } from '@/core/storage/appStore';
import { readPersistedVersion, STORAGE_KEY, STORAGE_VERSION } from '@/core/storage/versionedStorage';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';

export function NotebookFoundationPage() {
  const level = useAppStore((s) => s.level);
  const childFirstName = useAppStore((s) => s.progress.childFirstName);
  const completedMissions = useAppStore((s) => s.progress.completedMissions);
  const discoveries = useAppStore((s) => s.progress.discoveries);
  const gamesPlayed = useAppStore((s) => s.progress.gamesPlayed);
  const setChildFirstName = useAppStore((s) => s.setChildFirstName);

  const levelDef = LEVELS_BY_ID[level];
  const storedVersion = readPersistedVersion(STORAGE_KEY);
  const doneCount = PHYLLIUM_MISSIONS.filter((m) => completedMissions.includes(m.id)).length;
  const totalGamesPlayed = Object.values(gamesPlayed).reduce((acc, n) => acc + n, 0);
  const unlockedDiscoveries = PHYLLIUM_DISCOVERIES.filter((d) => discoveries.includes(d.id));

  const summary =
    childFirstName.trim().length > 0
      ? `Voici le carnet de ${childFirstName}. Tu as déjà réussi ${doneCount} mission${doneCount > 1 ? 's' : ''} au niveau ${levelDef.name}.`
      : `Voici ton carnet de naturaliste. Tu as réussi ${doneCount} mission${doneCount > 1 ? 's' : ''}. Tu peux aussi écrire ton prénom pour ton futur diplôme.`;
  const spokenSummarySegments = buildNotebookSummarySegments(
    doneCount,
    childFirstName.trim().length > 0,
  );

  return (
    <div className="space-y-6">
      <Card as="section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
            Sauvegarde locale uniquement · Schéma v{storedVersion ?? STORAGE_VERSION} · {doneCount}/
            {PHYLLIUM_MISSIONS.length} missions
            {totalGamesPlayed > 0
              ? ` · ${totalGamesPlayed} partie${totalGamesPlayed > 1 ? 's' : ''} de jeu`
              : ''}
          </span>
          <Link to="/" className="text-sm font-semibold text-forest hover:underline">
            ← Retour à l’accueil
          </Link>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          Mon carnet de naturaliste
        </h1>
        <p className="text-base text-earth-ink">{summary}</p>
        <ListenButton text={summary} segments={spokenSummarySegments} />
      </Card>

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card as="section" className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-forest">
            Prénom sur cet appareil (optionnel)
          </h2>
          <p className="text-sm text-earth-ink">
            Ce prénom servira uniquement à personnaliser le diplôme imprimable (Jalon 8). Il n’est
            jamais envoyé sur Internet.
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

        <Card as="section" tone="sage" className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-forest-deep">
            Les 6 badges à débloquer (Jalon 8)
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-forest-deep">
            {CARNET_BADGES.map((badge) => (
              <li
                key={badge.id}
                className="rounded-xl bg-paper/90 border border-sage p-3 space-y-2"
              >
                <div>
                  <p className="font-semibold text-forest-deep">{badge.title}</p>
                  <p className="text-xs text-earth-ink mt-0.5 leading-snug">{badge.description}</p>
                </div>
                <ListenButton
                  text={`${badge.title}. ${badge.description}`}
                  segments={[badge.title, badge.description]}
                  label="Écouter"
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
