import type { ReactNode } from 'react';

export interface PrintSheetProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Gabarit A4 réutilisable pour les diplômes, fiches pédagogiques, coloriages et quiz.
 */
export function PrintSheet({ title, subtitle, children, className = '' }: PrintSheetProps) {
  return (
    <section
      className={`print-sheet rounded-2xl border border-border-warm bg-paper p-5 sm:p-8 shadow-[var(--shadow-sheet)] ${className}`}
    >
      <header className="pb-4 mb-5 border-b border-earth/30 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wider text-earth-ink font-semibold">
            Les P&apos;tits Camoufleurs · Mission Phyllium
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-forest mt-1">
            {title}
          </h2>
          {subtitle ? <p className="text-sm text-earth-ink mt-1">{subtitle}</p> : null}
        </div>
      </header>
      <div>{children}</div>
    </section>
  );
}
