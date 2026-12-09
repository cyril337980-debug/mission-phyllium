import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import type { AnatomyPartConfig } from '@/core/content/types';

export interface PhylliumAnatomyDiagramProps {
  parts: readonly AnatomyPartConfig[];
  selectedId?: string | null;
  highlightedId?: string | null;
  placedIds?: readonly string[];
  mode: 'explore' | 'targets';
  placedLabels?: Record<string, string>;
  hoveredDropZone?: string | null;
  onSelectPart: (partId: string) => void;
}

/**
 * Coordonnées calibrées (espace SVG 360x400) sur la photographie dorsale réelle
 * `phyllium-anatomie-dorsale.webp` (900x1000, ratio 9:10).
 */
function getPartAnchor(partId: string): { x: number; y: number } {
  switch (partId) {
    case 'antennes':
      return { x: 158, y: 116 };
    case 'yeux':
      return { x: 166, y: 126 };
    case 'tete':
      return { x: 154, y: 131 };
    case 'thorax':
      return { x: 169, y: 152 };
    case 'pattes':
      return { x: 125, y: 174 };
    case 'ailes':
      return { x: 192, y: 226 };
    default:
      return { x: 144, y: 294 };
  }
}

/**
 * Planche anatomique photographique de Phyllium philippinicum (vue dorsale réelle)
 * avec fines lignes de rappel SVG transparentes et zones interactives accessibles.
 * Réutilisée par la phase d'exploration (Mission 3) et par les jeux d'anatomie (M3 & Jeu 4).
 */
export function PhylliumAnatomyDiagram({
  parts,
  selectedId = null,
  highlightedId = null,
  placedIds = [],
  mode,
  placedLabels = {},
  hoveredDropZone = null,
  onSelectPart,
}: PhylliumAnatomyDiagramProps) {
  const dorsalEntry = MEDIA_REGISTRY['phyllium-anatomie-dorsale'];

  return (
    <div className="space-y-2 max-w-lg mx-auto">
      <div className="relative w-full aspect-[9/10] overflow-hidden rounded-2xl border border-border-warm bg-[#FAF7F0] shadow-inner select-none">
        {/* Photographie macro dorsale haute définition sur papier naturaliste */}
        <img
          src={`./media/photos/${dorsalEntry.photo}`}
          alt={dorsalEntry.alt}
          draggable={false}
          className="block h-full w-full object-contain pointer-events-none select-none"
        />

        {/* Calque SVG transparent : uniquement les fines lignes de rappel et pastilles repères */}
        <svg
          viewBox="0 0 360 400"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {parts.map((part) => {
            const anchor = getPartAnchor(part.id);
            const targetX = part.zoneSide === 'left' ? 84 : 276;
            const targetY = (part.yPct / 100) * 400;
            const isActive =
              selectedId === part.id || highlightedId === part.id || hoveredDropZone === part.id;

            return (
              <g key={`guide-${part.id}`}>
                {/* Léger halo papier pour garantir la lisibilité du trait sans masquer la photo */}
                <line
                  x1={anchor.x}
                  y1={anchor.y}
                  x2={targetX}
                  y2={targetY}
                  stroke="#FAF7F0"
                  strokeOpacity={0.85}
                  strokeWidth={isActive ? 4 : 3}
                />
                <line
                  x1={anchor.x}
                  y1={anchor.y}
                  x2={targetX}
                  y2={targetY}
                  stroke={isActive ? '#304D3C' : '#89735D'}
                  strokeWidth={isActive ? 2.2 : 1.3}
                  strokeDasharray={isActive ? undefined : '4 3'}
                />
                {isActive ? (
                  <circle
                    cx={anchor.x}
                    cy={anchor.y}
                    r={11}
                    fill="none"
                    stroke="#304D3C"
                    strokeOpacity={0.55}
                    strokeWidth={1.6}
                  />
                ) : null}
                <circle
                  cx={anchor.x}
                  cy={anchor.y}
                  r={isActive ? 5.5 : 4.2}
                  fill={isActive ? '#E8CACB' : '#FAF7F0'}
                  stroke="#304D3C"
                  strokeWidth={1.6}
                />
              </g>
            );
          })}
        </svg>

        {/* Zones interactives HTML positionnées autour du spécimen (accessibles souris/tactile/clavier) */}
        {parts.map((part) => {
          const isPlaced = placedIds.includes(part.id);
          const isSelected = selectedId === part.id;
          const isHighlighted = highlightedId === part.id;
          const isHovered = hoveredDropZone === part.id;

          const leftPos = part.zoneSide === 'left' ? '3%' : undefined;
          const rightPos = part.zoneSide === 'right' ? '3%' : undefined;

          return (
            <button
              key={part.id}
              type="button"
              data-drop-zone={part.id}
              onClick={() => onSelectPart(part.id)}
              aria-pressed={mode === 'explore' ? isSelected : isPlaced}
              aria-label={
                mode === 'explore'
                  ? `Observer : ${part.label}`
                  : isPlaced
                    ? `${part.label} placé correctement`
                    : `Zone cible : ${part.shortHint}`
              }
              style={{
                left: leftPos,
                right: rightPos,
                top: `${part.yPct}%`,
                transform: 'translateY(-50%)',
              }}
              className={`absolute z-10 ${
                mode === 'targets' && !isPlaced
                  ? 'min-w-[48px] min-h-[48px]'
                  : 'min-h-[44px] sm:min-h-[48px]'
              } max-w-[120px] sm:max-w-[140px] rounded-xl border px-2.5 py-1.5 text-xs font-semibold leading-tight transition-all cursor-pointer shadow-sm ${
                mode === 'explore'
                  ? isSelected
                    ? 'bg-forest text-paper border-forest'
                    : 'bg-paper/95 text-forest border-sage hover:bg-sage-tint hover:border-forest'
                  : isPlaced
                    ? 'bg-forest text-paper border-forest'
                    : isHovered
                      ? 'bg-sage-soft text-forest-deep border-2 border-forest scale-105'
                      : isHighlighted
                        ? 'bg-blush-soft text-forest-deep border-2 border-dashed border-forest animate-pulse'
                        : 'bg-paper/95 text-earth-ink border-dashed border-earth hover:border-forest hover:bg-sage-tint'
              }`}
            >
              {mode === 'explore'
                ? part.label
                : isPlaced
                  ? `✓ ${placedLabels[part.id] ?? part.label}`
                  : '?'}
            </button>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-earth-ink">{dorsalEntry.credit}</p>
    </div>
  );
}
