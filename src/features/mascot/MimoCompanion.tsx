import type { AudioId } from '@/content/audioRegistry';
import { MIMO_MESSAGES } from '@/content/config/mimo';
import {
  MimoIllustration,
  type MimoMood,
} from '@/content/modules/phyllium/illustrations/MimoIllustration';
import { ListenButton } from '@/design-system/components/ListenButton';

export interface MimoCompanionProps {
  message: string;
  audioId?: AudioId;
  mood?: MimoMood;
  className?: string;
}

/**
 * Mascotte Mimo accompagnant l'enfant par bulles visuelles et audio.
 * Forme fidèle à la morphologie réelle d'un phasme feuille (Phyllium), jamais caricaturée.
 */
export function MimoCompanion({
  message,
  audioId,
  mood = 'accueil',
  className = '',
}: MimoCompanionProps) {
  return (
    <aside
      aria-label="Message de Mimo le phasme feuille"
      className={`flex flex-col sm:flex-row md:flex-col lg:flex-col items-center sm:items-start md:items-center gap-4 rounded-2xl border border-sage bg-sage-tint p-4 sm:p-5 ${className}`}
    >
      <div className="shrink-0 flex flex-col items-center gap-1.5">
        <MimoIllustration mood={mood} className="w-28 h-28 sm:w-32 sm:h-32" />
        <span className="rounded-full bg-paper border border-sage px-3 py-0.5 text-xs font-semibold text-forest-deep">
          {MIMO_MESSAGES.name} · {MIMO_MESSAGES.role}
        </span>
      </div>

      {/* Bulle narrative papier carnet */}
      <div className="w-full rounded-2xl border border-border-warm bg-paper p-4 shadow-sm space-y-3">
        <p className="text-sm sm:text-base text-forest leading-relaxed">{message}</p>
        <div className="flex items-center justify-between gap-2">
          <ListenButton text={message} audioId={audioId} />
        </div>
      </div>
    </aside>
  );
}
