import { Link, useNavigate } from 'react-router';
import { WORKSHOP_CONTACT } from '@/content/config/contact';
import { MEDIA_REGISTRY, type MediaId } from '@/content/mediaRegistry';
import { MODEL_IDS, MODEL_REGISTRY } from '@/content/modelRegistry';
import { DEFAULT_MODULE } from '@/content/registry';
import type { FactScope } from '@/core/content/types';
import { useFullscreen } from '@/core/display/useFullscreen';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import {
  ExpandIcon,
  LockIcon,
  PrinterIcon,
  ScreenClassIcon,
} from '@/design-system/components/Icons';
import { MediaFrame } from '@/design-system/components/MediaFrame';
import { PrintSheet } from '@/design-system/components/PrintSheet';
import { lockAdultSession } from './adultSession';

const REFERENCE_PLATES: readonly MediaId[] = [
  'phyllium-reference',
  'phyllium-male',
  'phyllium-oeuf',
  'phyllium-eclosion',
  'phyllium-jeune',
  'phyllium-mue',
  'rameau-ronce',
  'rameau-chene',
];

const PHOTO_CREDITS = Object.entries(MEDIA_REGISTRY)
  .filter(([, entry]) => entry.photo !== null)
  .map(([id, entry]) => ({ id: id as MediaId, entry }));

const SCOPE_LABELS: Record<FactScope, string> = {
  phasmes: 'Chez tous les phasmes',
  'phasmes-feuilles': 'Chez les phasmes feuilles (Phylliidae)',
  espece: 'Chez Phyllium philippinicum',
};

export function EducatorsFoundationPage() {
  const classMode = useAppStore((s) => s.settings.classMode);
  const toggleClassMode = useAppStore((s) => s.toggleClassMode);
  const fullscreen = useFullscreen();
  const navigate = useNavigate();

  const { species, references } = DEFAULT_MODULE;

  return (
    <div className="space-y-6">
      {/* En-tête + outils TNI / Impression */}
      <Card as="section" className="no-print space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
            Espace enseignants, parents &amp; animateurs
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                lockAdultSession();
                navigate('/');
              }}
              className="inline-flex min-h-[var(--target-min)] items-center gap-1.5 text-xs sm:text-sm font-semibold text-earth-ink hover:text-forest underline cursor-pointer px-1"
            >
              <LockIcon className="w-3.5 h-3.5" />
              <span>Reverrouiller cet espace</span>
            </button>
            <Link to="/" className="text-sm font-semibold text-forest hover:underline">
              ← Retour à l’accueil
            </Link>
          </div>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          Repères scientifiques, Mode Classe et atelier
        </h1>
        <p className="text-sm sm:text-base text-earth-ink leading-relaxed">
          Retrouvez ici les données taxonomiques vérifiées de l&apos;espèce de référence, les
          planches naturalistes photographiques du module, le mode d&apos;affichage pour tableau
          numérique interactif (TNI) et la fiche éditable de {WORKSHOP_CONTACT.workshopTitle}.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Button
            variant={classMode ? 'primary' : 'secondary'}
            icon={<ScreenClassIcon className="w-5 h-5" />}
            onClick={toggleClassMode}
          >
            {classMode ? 'Quitter le Mode Classe / TNI' : 'Activer le Mode Classe / TNI'}
          </Button>

          {fullscreen.supported ? (
            <Button
              variant="secondary"
              icon={<ExpandIcon className="w-5 h-5" />}
              onClick={() => void fullscreen.toggle()}
            >
              {fullscreen.active ? 'Quitter le plein écran' : 'Plein écran TNI'}
            </Button>
          ) : null}

          <Button
            variant="secondary"
            icon={<PrinterIcon className="w-5 h-5" />}
            onClick={() => window.print()}
          >
            Imprimer cette fiche (A4)
          </Button>
        </div>
      </Card>

      {/* Planches naturalistes de référence */}
      <Card as="section" className="no-print space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-forest">
            Planches naturalistes de référence
          </h2>
          <p className="text-sm text-earth-ink mt-1">
            Photographies libres optimisées en local (100 % hors-ligne). Vous pouvez remplacer
            n&apos;importe quelle image par votre propre photo dans{' '}
            <code className="text-xs bg-beige px-1.5 py-0.5 rounded">public/media/photos/</code>.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {REFERENCE_PLATES.map((mediaId) => (
            <MediaFrame key={mediaId} mediaId={mediaId} />
          ))}
        </div>
      </Card>

      {/* Fiche imprimable A4 : Taxonomie & Faits scientifiques */}
      <PrintSheet
        title={`Espèce de référence : ${species.scientificName}`}
        subtitle={`${species.commonName} · ${species.authority}`}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 print-keep">
            <div>
              <h3 className="font-display text-lg font-semibold text-forest mb-2">
                Classification scientifique
              </h3>
              <dl className="divide-y divide-earth/20 border-y border-earth/20 text-sm">
                {species.classification.map((row) => (
                  <div key={row.rank} className="py-1.5 flex justify-between gap-4">
                    <dt className="font-semibold text-earth-ink">{row.rank}</dt>
                    <dd className={row.italic ? 'italic text-forest' : 'text-forest'}>
                      {row.name}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-earth-ink">{species.distribution}</p>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-forest mb-2">
                Points de rigueur scientifique
              </h3>
              <ul className="space-y-2.5 text-sm">
                {species.facts.map((fact, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-border-warm bg-beige/55 p-3 space-y-1"
                  >
                    <span className="inline-block rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest-deep">
                      {SCOPE_LABELS[fact.scope]}
                    </span>
                    <p className="text-forest leading-snug">{fact.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-earth/25 print-keep">
            <h3 className="font-display text-lg font-semibold text-forest mb-2">
              Références scientifiques vérifiées
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-earth-ink">
              {references.map((ref) => (
                <li key={ref.id} className="leading-snug">
                  <span className="font-semibold text-forest">{ref.authors}</span>
                  {ref.year ? ` (${ref.year})` : ''} — <em>{ref.title}</em>, {ref.source}.{' '}
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="underline text-forest hover:text-forest-deep"
                  >
                    {ref.url}
                  </a>{' '}
                  <span className="text-[11px]">(vérifié le {ref.checkedOn})</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PrintSheet>

      {/* Atelier physique éditable */}
      <Card as="section" tone="sage" className="print-keep space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-forest-deep">
            {WORKSHOP_CONTACT.workshopTitle} · {WORKSHOP_CONTACT.organization}
          </h2>
          <span className="text-xs font-semibold text-earth-ink">
            Éditable dans src/content/config/contact.ts
          </span>
        </div>
        <p className="text-sm sm:text-base text-forest-deep/90">{WORKSHOP_CONTACT.summary}</p>
        <p className="text-sm font-semibold text-forest-deep">
          Publics accueillis : {WORKSHOP_CONTACT.audience}
        </p>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          {WORKSHOP_CONTACT.fields.map((field) => (
            <div key={field.label} className="rounded-xl bg-paper border border-sage p-3">
              <dt className="text-xs font-semibold text-earth-ink">{field.label}</dt>
              <dd className="text-sm font-medium text-forest mt-0.5">{field.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {/* Crédits photographiques et licences */}
      <Card as="section" className="no-print space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-forest">
            Crédits photographiques et licences
          </h2>
          <p className="text-sm text-earth-ink mt-1">
            Toutes les photographies intégrées sont embarquées en local dans{' '}
            <code className="text-xs bg-beige px-1.5 py-0.5 rounded">public/media/photos/</code>{' '}
            (aucune requête externe à l&apos;exécution) et diffusées sous licences libres
            vérifiées. Déposez vos propres images dans ce dossier pour personnaliser les planches à
            tout moment.
          </p>
        </div>

        <ul className="divide-y divide-earth/20 border-y border-earth/20 text-xs sm:text-sm">
          {PHOTO_CREDITS.map(({ id, entry }) => {
            const meta = entry.photoMeta;
            return (
              <li
                key={id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5"
              >
                <div>
                  <span className="font-semibold text-forest">{entry.caption ?? id}</span>
                  {meta ? (
                    <>
                      {' · '}
                      <em className="text-earth-ink">{meta.scientificName}</em>
                    </>
                  ) : null}
                  <p className="text-xs text-earth-ink">
                    {meta ? (
                      <>
                        Auteur : <span className="font-medium text-forest">{meta.author}</span> ·
                        Licence : <span className="font-medium text-forest">{meta.license}</span>
                        {meta.sourceName ? ` (${meta.sourceName})` : ''}
                      </>
                    ) : (
                      entry.credit
                    )}
                  </p>
                </div>

                {meta?.sourceUrl ? (
                  <a
                    href={meta.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-xs font-semibold text-forest underline hover:text-forest-deep shrink-0"
                  >
                    Source &amp; licence ↗
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Modèles 3D PBR et provenance */}
      <Card as="section" className="no-print space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-forest">
            Modèles 3D PBR et provenance
          </h2>
          <p className="text-sm text-earth-ink mt-1">
            Les 4 modèles <code className="text-xs bg-beige px-1.5 py-0.5 rounded">.glb</code>{' '}
            embarqués dans{' '}
            <code className="text-xs bg-beige px-1.5 py-0.5 rounded">public/media/models/</code>{' '}
            sont générés localement à partir de nos photographies détourées (100 % hors-ligne).
            Pour utiliser vos propres scans ou fichiers{' '}
            <code className="text-xs bg-beige px-1.5 py-0.5 rounded">.glb</code>, déposez-les dans
            ce dossier avec la convention{' '}
            <code className="text-xs bg-beige px-1.5 py-0.5 rounded">+Y</code> dorsal et{' '}
            <code className="text-xs bg-beige px-1.5 py-0.5 rounded">-Z</code> vers l’avant :
            le moteur normalise automatiquement leur taille.
          </p>
        </div>

        <ul className="divide-y divide-earth/20 border-y border-earth/20 text-xs sm:text-sm">
          {MODEL_IDS.map((modelId) => {
            const entry = MODEL_REGISTRY[modelId];
            return (
              <li
                key={modelId}
                className="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5"
              >
                <div>
                  <span className="font-semibold text-forest">{entry.label}</span>
                  {' · '}
                  <em className="text-earth-ink">{entry.scientificName}</em>
                  {' · '}
                  <code className="text-xs bg-beige px-1.5 py-0.5 rounded">{entry.file}</code>
                  <p className="text-xs text-earth-ink mt-0.5">
                    {entry.credit.method} · Photo :{' '}
                    <span className="font-medium text-forest">{entry.credit.photoAuthor}</span> ·{' '}
                    Licence :{' '}
                    <span className="font-medium text-forest">{entry.credit.photoLicense}</span> (
                    {entry.credit.photoSource})
                  </p>
                </div>

                {entry.credit.photoSourceUrl ? (
                  <a
                    href={entry.credit.photoSourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-xs font-semibold text-forest underline hover:text-forest-deep shrink-0"
                  >
                    Source &amp; licence ↗
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
