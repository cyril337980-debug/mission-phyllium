import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import {
  TERRARIUM_ENTITIES,
  type TerrariumEntityId,
  type TerrariumMode,
} from '@/content/modules/phyllium/terrarium';

export interface TerrariumFallback2DProps {
  mode: TerrariumMode;
  selectedEntityId: TerrariumEntityId;
  spottedIds: readonly TerrariumEntityId[];
  revealMode: boolean;
  mistingActive: boolean;
  foliageFreshness: number;
  onSelectEntity: (id: TerrariumEntityId) => void;
}

/**
 * Repli photographique 2D interactif si WebGL est indisponible.
 * Zéro dessin vectoriel d'animal ou de plante : utilise les photographies locales `.webp`.
 */
export function TerrariumFallback2D({
  mode,
  selectedEntityId,
  spottedIds,
  revealMode,
  mistingActive,
  foliageFreshness,
  onSelectEntity,
}: TerrariumFallback2DProps) {
  const bgMedia = MEDIA_REGISTRY['scene-ronce'];

  return (
    <div
      data-terrarium-mode="fallback-2d"
      data-terrarium-ready="true"
      data-terrarium-reveal={revealMode ? 'true' : 'false'}
      className="space-y-2.5 rounded-2xl border-2 border-sage bg-[#EEE8DA] p-3"
    >
      <p className="rounded-xl border border-border-warm bg-paper px-3 py-1.5 text-xs text-earth-ink">
        Mode photo 2D interactif activé (WebGL indisponible sur cet appareil) : touche les phasmes
        camouflés dans la ronce ou sur le substrat pour les observer.
      </p>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border-4 border-[#6f553c] bg-[#2e4628] shadow-inner">
        <img
          src={`./media/photos/${bgMedia.photo}`}
          alt={bgMedia.alt}
          style={{
            filter:
              foliageFreshness < 60
                ? 'saturate(0.75) brightness(1.04)'
                : 'saturate(1.05) brightness(0.98)',
          }}
          className="block h-full w-full object-cover select-none transition-[filter] duration-500"
        />

        {/* Bandes de substrat naturel au bas du vivarium */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-[#3f2e1f]/95 via-[#4e3a28]/70 to-transparent"
        />

        {/* Voile léger de brumisation */}
        {mistingActive ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#dff3fa]/25 backdrop-blur-[1px] transition-opacity"
          />
        ) : null}

        {/* Les 4 stades photographiques interactifs */}
        {TERRARIUM_ENTITIES.filter((e) => e.isInsect).map((entity) => {
          const media = MEDIA_REGISTRY[entity.fallbackMediaId];
          const spotted = spottedIds.includes(entity.id);
          const active = selectedEntityId === entity.id;
          const highlighted = revealMode || active || (mode === 'challenge' && spotted);

          return (
            <button
              key={entity.id}
              type="button"
              onClick={() => onSelectEntity(entity.id)}
              aria-label={`Observer ${entity.name}`}
              aria-pressed={active}
              style={{
                left: `${entity.fallbackPos.xPct}%`,
                top: `${entity.fallbackPos.yPct}%`,
                width: `${entity.fallbackPos.sizePct}%`,
                transform: `translate(-50%, -50%) rotate(${entity.fallbackPos.rotateDeg}deg)`,
              }}
              className={`absolute z-10 rounded-full p-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper ${
                highlighted
                  ? 'ring-4 ring-[#F4C44E] bg-[#FFF8E6]/25 shadow-lg'
                  : 'hover:ring-2 hover:ring-paper/70'
              }`}
            >
              <img
                src={`./media/photos/${media.photo}`}
                alt={entity.name}
                className={`block w-full h-auto object-contain select-none ${
                  entity.id === 'oeuf' ? 'rounded-full border border-earth/60' : ''
                }`}
              />
              {revealMode || (mode === 'challenge' && spotted) ? (
                <span className="mt-0.5 inline-block rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-paper shadow">
                  {spotted ? '✓ ' : ''}
                  {entity.name}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
