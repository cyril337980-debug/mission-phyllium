import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconButton } from './IconButton';
import { CloseIcon } from './Icons';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/**
 * Modale accessible : piège Échap, clic extérieur, restauration du focus à la fermeture.
 */
export function Dialog({ open, onClose, title, subtitle, children }: DialogProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Place le focus clavier dans la boîte de dialogue dès l'ouverture
    panelRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-forest-deep/45 backdrop-blur-[2px] no-print"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border-2 border-sage bg-paper p-5 sm:p-6 shadow-[var(--shadow-float)] focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 notebook-rule">
          <div>
            <h2 id={titleId} className="font-display text-xl sm:text-2xl font-semibold text-forest">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm text-earth-ink">{subtitle}</p> : null}
          </div>
          <IconButton label="Fermer la fenêtre" onClick={onClose}>
            <CloseIcon className="w-5 h-5" />
          </IconButton>
        </div>

        {children}
      </div>
    </div>
  );
}
