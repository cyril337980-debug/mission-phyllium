import { useFullscreen } from '@/core/display/useFullscreen';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { ExpandIcon, ScreenClassIcon } from '@/design-system/components/Icons';

export function ClassModeBar() {
  const classMode = useAppStore((s) => s.settings.classMode);
  const toggleClassMode = useAppStore((s) => s.toggleClassMode);
  const fullscreen = useFullscreen();

  if (!classMode) return null;

  return (
    <div
      role="region"
      aria-label="Barre Mode Classe TNI"
      className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-forest bg-sage-soft px-4 py-3 text-forest-deep"
    >
      <div className="flex items-center gap-2.5 font-semibold text-sm sm:text-base">
        <ScreenClassIcon className="w-5 h-5 shrink-0" />
        <span>Mode Classe / TNI actif : contrastes renforcés et texte agrandi</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {fullscreen.supported ? (
          <Button
            variant="secondary"
            icon={<ExpandIcon className="w-4 h-4" />}
            onClick={() => void fullscreen.toggle()}
          >
            {fullscreen.active ? 'Quitter le plein écran' : 'Plein écran TNI'}
          </Button>
        ) : null}
        <Button variant="primary" onClick={toggleClassMode}>
          Quitter le mode Classe
        </Button>
      </div>
    </div>
  );
}
