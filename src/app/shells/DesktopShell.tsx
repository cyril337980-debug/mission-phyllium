import { NavLink } from 'react-router';
import { APP_IDENTITY } from '@/content/config/app';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { useAppStore } from '@/core/storage/appStore';
import { IconButton } from '@/design-system/components/IconButton';
import {
  LeafSoundOffIcon,
  LeafSoundOnIcon,
  ScreenClassIcon,
  SettingsIcon,
} from '@/design-system/components/Icons';
import { LevelPicker } from '@/design-system/components/LevelPicker';
import { APP_NAV_ENTRIES } from './navigation';

export function DesktopSidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const level = useAppStore((s) => s.level);
  const ambientSound = useAppStore((s) => s.settings.ambientSound);
  const classMode = useAppStore((s) => s.settings.classMode);
  const setLevel = useAppStore((s) => s.setLevel);
  const toggleAmbientSound = useAppStore((s) => s.toggleAmbientSound);
  const toggleClassMode = useAppStore((s) => s.toggleClassMode);

  const handleToggleAmbient = () => {
    const next = !ambientSound;
    toggleAmbientSound();
    if (next) ambientAudio.startAmbient();
    else ambientAudio.stopAmbient();
  };

  return (
    <aside
      aria-label="Sommaire du carnet"
      className="no-print w-[272px] shrink-0 border-r border-border-warm bg-paper/95"
    >
      <div className="sticky top-0 px-4 py-4 flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2 pb-3 notebook-rule">
          <img
            src="./media/photos/mimo-portrait.webp"
            alt=""
            width={40}
            height={40}
            className="w-10 h-10 rounded-xl object-cover border border-sage shrink-0 shadow-sm"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
              {APP_IDENTITY.brand}
            </p>
            <p className="font-display text-base font-semibold text-forest leading-tight">
              {APP_IDENTITY.shortName}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pb-3 border-b border-earth/20">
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

          <IconButton label="Ouvrir les réglages et l’accessibilité" onClick={onOpenSettings}>
            <SettingsIcon className="w-5 h-5" />
          </IconButton>
        </div>

        <nav aria-label="Navigation principale" className="space-y-1">
          {APP_NAV_ENTRIES.map((entry) => {
            const Icon = entry.icon;
            return (
              <NavLink
                key={entry.id}
                to={entry.path}
                end={entry.path === '/'}
                className={({ isActive }) =>
                  `flex min-h-[var(--target-min)] items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-forest text-paper font-semibold shadow-sm'
                      : 'text-forest hover:bg-sage-tint'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="leading-snug">{entry.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-earth/20 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-earth-ink px-1">
            Niveau d&apos;âge
          </p>
          <LevelPicker variant="compact" value={level} onChange={setLevel} />
        </div>
      </div>
    </aside>
  );
}
