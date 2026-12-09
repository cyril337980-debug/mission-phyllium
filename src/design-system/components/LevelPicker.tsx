import { LEVEL_DEFINITIONS } from '@/content/config/levels';
import type { Level } from '@/core/content/types';
import { LevelPictogramIcon } from './Icons';

export interface LevelPickerProps {
  value: Level;
  onChange: (level: Level) => void;
  variant?: 'cards' | 'compact';
  label?: string;
}

/**
 * Sélecteur de niveau pédagogique (1 à 4), utilisable en cartes sur l'accueil
 * ou en ruban compact dans la barre latérale et les réglages.
 */
export function LevelPicker({
  value,
  onChange,
  variant = 'cards',
  label = 'Choisir le niveau d’âge',
}: LevelPickerProps) {
  if (variant === 'compact') {
    return (
      <div role="group" aria-label={label} className="grid grid-cols-2 gap-2">
        {LEVEL_DEFINITIONS.map((lvl) => {
          const active = lvl.id === value;
          return (
            <button
              key={lvl.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(lvl.id)}
              className={`flex min-h-[var(--target-min)] items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-forest text-paper border-forest font-semibold'
                  : 'bg-paper text-forest border-border-warm hover:bg-sage-tint hover:border-forest'
              }`}
            >
              <LevelPictogramIcon kind={lvl.pictogram} className="w-4 h-4 shrink-0" />
              <span className="leading-tight">
                <span className="block text-xs font-semibold">Niv. {lvl.id}</span>
                <span
                  className={`block text-[11px] whitespace-nowrap ${
                    active ? 'text-sage-soft' : 'text-earth-ink'
                  }`}
                >
                  {lvl.ages}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="level-cards-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
    >
      {LEVEL_DEFINITIONS.map((lvl) => {
        const active = lvl.id === value;
        return (
          <button
            key={lvl.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(lvl.id)}
            className={`group flex flex-col justify-between min-h-[var(--target-min)] rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              active
                ? 'bg-forest text-paper border-forest shadow-sm'
                : 'bg-paper text-forest border-border-warm hover:bg-sage-tint hover:border-forest'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
                  active ? 'bg-sage text-forest-deep' : 'bg-sage-soft text-forest-deep'
                }`}
              >
                <LevelPictogramIcon kind={lvl.pictogram} className="w-4 h-4 shrink-0" />
                <span>{lvl.ages}</span>
              </span>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  active ? 'text-sage-soft' : 'text-earth-ink'
                }`}
              >
                {lvl.school}
              </span>
            </div>

            <div className="mt-3">
              <div
                className={`font-display text-base sm:text-lg font-semibold leading-snug ${
                  active ? 'text-paper' : 'text-forest'
                }`}
              >
                {lvl.id}. {lvl.name}
              </div>
              <p
                className={`mt-1 text-xs sm:text-sm leading-snug ${
                  active ? 'text-beige' : 'text-earth-ink'
                }`}
              >
                {lvl.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
