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
  SettingsIcon,
} from '@/design-system/components/Icons';
import { APP_NAV_ENTRIES } from './navigation';

export function MobileHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const level = useAppStore((s) => s.level);
  const ambientSound = useAppStore((s) => s.settings.ambientSound);
  const toggleAmbientSound = useAppStore((s) => s.toggleAmbientSound);
  const levelDef = LEVELS_BY_ID[level];

  const handleToggleAmbient = () => {
    const next = !ambientSound;
    toggleAmbientSound();
    if (next) ambientAudio.startAmbient();
    else ambientAudio.stopAmbient();
  };

  return (
    <header className="app-header no-print sticky top-0 z-30 border-b border-border-warm bg-paper/95 backdrop-blur-sm px-3 py-2 safe-top">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="./media/photos/mimo-portrait.webp"
            alt=""
            width={32}
            height={32}
            className="w-8 h-8 rounded-lg object-cover border border-sage shrink-0 shadow-sm"
          />
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-forest truncate">
              {APP_IDENTITY.shortName}
            </p>
            <p className="text-[11px] text-earth-ink inline-flex items-center gap-1">
              <LevelPictogramIcon kind={levelDef.pictogram} className="w-3.5 h-3.5" />
              <span>
                Niv. {level} · {levelDef.ages}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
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

          <IconButton label="Ouvrir les réglages" onClick={onOpenSettings}>
            <SettingsIcon className="w-5 h-5" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="no-print sticky bottom-0 z-30 border-t border-border-warm bg-paper/98 backdrop-blur-sm px-1.5 pt-1.5 safe-bottom grid grid-cols-5 gap-1 shadow-[0_-4px_16px_rgba(48,77,60,0.08)]"
    >
      {APP_NAV_ENTRIES.map((entry) => {
        const Icon = entry.icon;
        return (
          <NavLink
            key={entry.id}
            to={entry.path}
            end={entry.path === '/'}
            className={({ isActive }) =>
              `flex min-h-[var(--target-min)] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] leading-tight transition-colors ${
                isActive
                  ? 'bg-forest text-paper font-semibold'
                  : 'text-forest hover:bg-sage-tint'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="truncate max-w-full">{entry.shortLabel}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
