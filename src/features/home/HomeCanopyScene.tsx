import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import { HOME_TEXTS } from '@/content/config/ui-texts';
import { pickForLevel } from '@/core/content/level';
import type { Level } from '@/core/content/types';
import { Button } from '@/design-system/components/Button';
import { CheckIcon } from '@/design-system/components/Icons';

export interface HomeCanopySceneProps {
  level: Level;
  spotIndex: number;
  found: boolean;
  hintShown: boolean;
  onSpot: () => void;
  onHint: () => void;
  onReplay: () => void;
}

const SPOTS = [
  { left: '53%', top: '43%', rotate: -30, label: 'au centre sur la grande feuille nervurée' },
  { left: '24%', top: '55%', rotate: -22, label: 'à gauche sur la feuille dressée' },
  { left: '75%', top: '67%', rotate: 34, label: 'en bas à droite le long du rameau' },
] as const;

/**
 * Scène d'accueil végétale photoréaliste :
 * un vrai spécimen de Phyllium philippinicum se camoufle dans un feuillage réel
 * avec micro-balancement organique. Jouable à la souris, au doigt et au clavier (Tab + Entrée).
 */
export function HomeCanopyScene({
  level,
  spotIndex,
  found,
  hintShown,
  onSpot,
  onHint,
  onReplay,
}: HomeCanopySceneProps) {
  const spot = SPOTS[spotIndex % SPOTS.length]!;
  const prompt = pickForLevel(HOME_TEXTS.scene.prompt, level);
  const backdropEntry = MEDIA_REGISTRY['scene-canopee'];
  const spriteEntry = MEDIA_REGISTRY['phyllium-sprite-femelle'];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            {HOME_TEXTS.scene.title}
          </p>
          <p className="text-sm sm:text-base font-semibold text-forest">{prompt}</p>
        </div>

        {found ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-xs font-semibold text-paper">
            <CheckIcon className="w-4 h-4" />
            <span>{HOME_TEXTS.scene.foundLabel}</span>
          </span>
        ) : null}
      </div>

      {/* Scène photographique interactive */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden rounded-2xl border border-sage bg-forest-deep shadow-inner select-none">
        <img
          src={`./media/photos/${backdropEntry.photo}`}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover select-none pointer-events-none"
        />

        {/* Légère vignette périphérique pour fondre l'image dans le carnet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_40px_rgba(24,42,30,0.28)]"
        />

        {/* Bouton interactif du phasme feuille camouflé (vrai spécimen photographique détouré) */}
        <button
          type="button"
          onClick={onSpot}
          aria-label={
            found
              ? `Phasme feuille trouvé ${spot.label}`
              : `Phasme feuille camouflé ${spot.label} : toucher ou appuyer sur Entrée pour l’observer`
          }
          style={{
            left: spot.left,
            top: spot.top,
            transform: `translate(-50%, -50%) rotate(${spot.rotate}deg)`,
          }}
          className={`group absolute z-10 flex h-24 w-20 sm:h-32 sm:w-24 items-center justify-center rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-paper ${
            found
              ? 'ring-3 ring-paper/95 bg-forest/20 shadow-[0_0_0_6px_rgba(48,77,60,0.45)] scale-110'
              : hintShown
                ? 'bg-blush-soft/35 ring-3 ring-dashed ring-paper animate-pulse'
                : 'hover:bg-paper/10'
          }`}
        >
          <span className="animate-leaf-sway block h-full w-full p-1">
            <img
              src={`./media/photos/${spriteEntry.photo}`}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-full w-full object-contain select-none pointer-events-none transition-[filter] duration-300"
              style={{
                opacity: found ? 1 : 0.94,
                filter: found
                  ? 'drop-shadow(0 6px 12px rgba(15, 32, 18, 0.55))'
                  : 'brightness(0.9) saturate(0.9) contrast(0.98) drop-shadow(0 5px 8px rgba(15, 32, 18, 0.45))',
              }}
            />
          </span>
        </button>

        {/* Crédit photographique discret hors zone de jeu */}
        <p className="pointer-events-none absolute bottom-2 right-2.5 z-10 rounded-full bg-paper/85 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-medium text-forest-deep shadow-xs">
          {backdropEntry.credit} · Spécimen : {spriteEntry.credit.replace(/^Photo\s*:\s*/i, '')}
        </p>
      </div>

      {/* Contrôles calmes de la scène (aucun chrono) */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!found ? (
          <Button variant="secondary" onClick={onHint} aria-pressed={hintShown}>
            {HOME_TEXTS.scene.hintButton}
          </Button>
        ) : (
          <Button variant="secondary" onClick={onReplay}>
            {HOME_TEXTS.scene.replayButton}
          </Button>
        )}
      </div>
    </div>
  );
}
