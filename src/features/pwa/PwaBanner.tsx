import { Button } from '@/design-system/components/Button';
import { CheckIcon, DownloadIcon } from '@/design-system/components/Icons';
import type { PwaState } from './usePwa';

export interface PwaBannerProps {
  pwa: PwaState;
}

export function PwaBanner({ pwa }: PwaBannerProps) {
  if (!pwa.needRefresh && !pwa.offlineReady) {
    return null;
  }

  return (
    <aside
      aria-live="polite"
      className="no-print mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage bg-sage-tint px-4 py-3 text-sm text-forest shadow-sm"
    >
      {pwa.needRefresh ? (
        <>
          <div className="flex items-center gap-2.5">
            <DownloadIcon className="w-5 h-5 shrink-0 text-forest" />
            <span>Une mise à jour de Mission Phyllium est prête.</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" onClick={() => void pwa.updateApp()}>
              Mettre à jour
            </Button>
            <Button variant="ghost" onClick={pwa.dismissRefresh}>
              Plus tard
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2.5">
            <CheckIcon className="w-5 h-5 shrink-0 text-forest" />
            <span>Carnet enregistré sur cet appareil : utilisable même sans Internet.</span>
          </div>
          <Button variant="ghost" onClick={pwa.dismissOfflineReady}>
            Compris
          </Button>
        </>
      )}
    </aside>
  );
}
