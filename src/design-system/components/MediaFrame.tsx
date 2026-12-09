import { useState } from 'react';
import { MEDIA_REGISTRY, type MediaId } from '@/content/mediaRegistry';
import { getIllustration } from '@/content/registry';

export interface MediaFrameProps {
  mediaId: MediaId;
  showCaption?: boolean;
  showCredit?: boolean;
  className?: string;
}

/**
 * Affiche la photographie personnelle déclarée dans `src/content/mediaRegistry.ts`
 * si elle est renseignée et disponible dans `public/media/photos/`, sinon affiche
 * automatiquement l'illustration SVG naturaliste de repli.
 */
export function MediaFrame({
  mediaId,
  showCaption = true,
  showCredit = true,
  className = '',
}: MediaFrameProps) {
  const entry = MEDIA_REGISTRY[mediaId];
  const illustration = getIllustration(entry.illustration);
  const photoPath = entry.photo ? `./media/photos/${entry.photo}` : null;

  // Mémorise l'URL qui a échoué : si le registre change, la nouvelle URL est retentée sans useEffect.
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const shouldShowPhoto = Boolean(photoPath && failedPath !== photoPath);

  const SvgComponent = illustration?.component;

  return (
    <figure className={`m-0 flex flex-col gap-2 ${className}`}>
      <div
        className="relative w-full overflow-hidden rounded-2xl border border-border-warm bg-paper"
        style={{ aspectRatio: String(illustration?.aspectRatio ?? 4 / 3) }}
      >
        {shouldShowPhoto && photoPath ? (
          <img
            src={photoPath}
            alt={entry.alt}
            decoding="async"
            onError={() => setFailedPath(photoPath)}
            className="h-full w-full object-cover"
          />
        ) : SvgComponent ? (
          <SvgComponent title={entry.alt} className="h-full w-full" />
        ) : null}
      </div>

      {(showCaption && entry.caption) || showCredit ? (
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-earth-ink px-1">
          {showCaption && entry.caption ? <span>{entry.caption}</span> : <span />}
          {showCredit ? (
            <span className="text-[11px] opacity-90">{entry.credit}</span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
