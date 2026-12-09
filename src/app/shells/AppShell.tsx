import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useReducedMotion } from '@/core/display/useReducedMotion';
import { useViewport } from '@/core/display/useViewport';
import { useAppStore } from '@/core/storage/appStore';
import { PwaBanner } from '@/features/pwa/PwaBanner';
import { usePwa } from '@/features/pwa/usePwa';
import { SettingsDialog } from '@/features/settings/SettingsDialog';
import { ClassModeBar } from './ClassModeBar';
import { DesktopSidebar } from './DesktopShell';
import { MobileBottomNav, MobileHeader } from './MobileShell';
import { TabletHeader } from './TabletShell';

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { layout } = useViewport();
  const level = useAppStore((s) => s.level);
  const classMode = useAppStore((s) => s.settings.classMode);
  const reducedMotion = useReducedMotion();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const pwa = usePwa();

  const openSettings = useCallback(() => setSettingsOpen(true), []);

  // Synchronise les attributs globaux d'accessibilité sur <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.level = String(level);
    root.dataset.classMode = String(classMode);
    root.dataset.reducedMotion = String(reducedMotion);
  }, [level, classMode, reducedMotion]);

  const banner = (
    <>
      <ClassModeBar />
      <PwaBanner pwa={pwa} />
    </>
  );

  return (
    <>
      <a href="#main-content" className="skip-link no-print">
        Aller au contenu principal
      </a>

      <div
        className={`relative z-10 min-h-dvh flex bg-beige text-forest ${
          layout === 'desktop' ? 'flex-row' : 'flex-col'
        }`}
      >
        {layout === 'desktop' ? (
          <DesktopSidebar onOpenSettings={openSettings} />
        ) : layout === 'tablet' ? (
          <TabletHeader onOpenSettings={openSettings} />
        ) : (
          <MobileHeader onOpenSettings={openSettings} />
        )}

        <div
          className={
            layout === 'desktop'
              ? 'flex-1 min-w-0 px-6 lg:px-10 py-7'
              : layout === 'tablet'
                ? 'flex-1 w-full px-5 py-6'
                : 'flex-1 w-full px-3.5 pt-4 pb-6'
          }
        >
          <div
            className={
              layout === 'desktop'
                ? 'max-w-5xl mx-auto'
                : layout === 'tablet'
                  ? 'max-w-4xl mx-auto'
                  : ''
            }
          >
            {banner}
            <main id="main-content" tabIndex={-1} className="focus:outline-none">
              {children}
            </main>
          </div>
        </div>

        {layout === 'mobile' ? <MobileBottomNav /> : null}
      </div>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        pwa={pwa}
      />
    </>
  );
}
