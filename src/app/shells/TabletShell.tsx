import { NavLink } from 'react-router';
import { APP_IDENTITY } from '@/content/config/app';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { useAppStore } from '@/core/storage/appStore';
import { IconButton } from '@/design-system/components/IconButton';
import {
  LeafSoundOffIcon,
  LeafSoundOnIcon,
  LevelPictogramIcon,
  ScreenClassIcon,
  SettingsIcon,
} from '@/design-system/components/Icons';
import { APP_NAV_ENTRIES } from './navigation';

export function TabletHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const level = useAppStore((s) => s.level);
  const ambientSound = useAppStore((s) => s.settings.ambientSound);
  const classMode = useAppStore((s) => s.settings.classMode);
  const toggleAmbientSound = useAppStore((s) => s.toggleAmbientSound);
  const toggleClassMode = useAppStore((s) => s.toggleClassMode);
  const levelDef = LEVELS_BY_ID[level];

  const handleToggleAmbient = () => {
    const next = !ambientSound;
    toggleAmbientSound();
    if (next) ambientAudio.startAmbient();
    else ambientAudio.stopAmbient();
  };

  return (
    <header className="app-header no-print border-b border-border-warm bg-paper/95 px-5 py-3 space-y-3">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="./media/photos/mimo-portrait.webp"
            alt=""
            width={38}
            height={38}
            className="w-9 h-9 rounded-xl object-cover border border-sage shrink-0 shadow-sm"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-ink">
              {APP_IDENTITY.brand}
            </p>
            <p className="font-display text-base font-semibold text-forest truncate">
              {APP_IDENTITY.shortName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex min-h-[var(--target-min)] items-center gap-1.5 rounded-xl border border-sage bg-sage-tint px-3 text-xs font-semibold text-forest-deep">
            <LevelPictogramIcon kind={levelDef.pictogram} className="w-4 h-4" />
            <span>
              Niv. {level} · {levelDef.ages}
            </span>
          </span>

          <IconButton
            label={
              ambientSound
                ? 'Couper l’ambiance sonore de feuillage'
                : 'Activer l’ambiance sonore de feuillage'
            }
            active={ambientSound}
            onClick={handleToggleAmbient}
          >
            {ambientSound ? (
              <LeafSoundOnIcon className="w-5 h-5" />
            ) : (
              <LeafSoundOffIcon className="w-5 h-5" />
            )}
          </IconButton>

          <IconButton
            label={classMode ? 'Désactiver le mode Classe TNI' : 'Activer le mode Classe TNI'}
            active={classMode}
            onClick={toggleClassMode}
          >
            <ScreenClassIcon className="w-5 h-5" />
          </IconButton>

          <IconButton label="Ouvrir les réglages" onClick={onOpenSettings}>
            <SettingsIcon className="w-5 h-5" />
          </IconButton>
        </div>
      </div>

      <nav aria-label="Navigation principale" className="max-w-4xl mx-auto grid grid-cols-5 gap-2">
        {APP_NAV_ENTRIES.map((entry) => {
          const Icon = entry.icon;
          return (
            <NavLink
              key={entry.id}
              to={entry.path}
              end={entry.path === '/'}
              className={({ isActive }) =>
                `flex min-h-[var(--target-min)] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-forest text-paper shadow-sm'
                    : 'bg-beige/70 text-forest hover:bg-sage-tint'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{entry.shortLabel}</span>
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
}
