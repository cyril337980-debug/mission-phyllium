import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import type { IllustrationComponent } from '@/core/content/types';

export type MimoMood = 'accueil' | 'observation' | 'encouragement';

export interface MimoIllustrationProps {
  title?: string;
  mood?: MimoMood;
  className?: string;
}

const MOOD_RING: Record<MimoMood, string> = {
  accueil: 'border-sage ring-4 ring-paper/90',
  observation: 'border-earth ring-4 ring-blush-soft/75',
  encouragement: 'border-forest ring-4 ring-sage-soft/90',
};

/**
 * Médaillon photographique muséum de Mimo :
 * vrai portrait macro de Phyllium philippinicum (zéro dessin animé).
 */
export function MimoIllustration({
  title = 'Mimo, phasme feuille guide du carnet (Phyllium philippinicum)',
  mood = 'accueil',
  className = '',
}: MimoIllustrationProps) {
  const entry = MEDIA_REGISTRY['mimo-mascotte'];

  return (
    <div
      className={`relative overflow-hidden rounded-full border-2 bg-forest-deep shadow-md ${MOOD_RING[mood]} ${className}`}
    >
      <img
        src={`./media/photos/${entry.photo}`}
        alt={title}
        draggable={false}
        className="h-full w-full object-cover select-none pointer-events-none"
      />
    </div>
  );
}

export const MimoIllustrationComponent: IllustrationComponent = ({ title, ...props }) => (
  <MimoIllustration title={title} {...props} />
);
