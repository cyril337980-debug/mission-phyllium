import { Suspense, lazy, useCallback, useState } from 'react';
import { MEDIA_REGISTRY } from '@/content/mediaRegistry';
import { MODEL_REGISTRY, type ModelId } from '@/content/modelRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type {
  Lab3DHotspotConfig,
  Lab3DSpecimenConfig,
  Level,
  MagnifierLabConfig,
  Viewer3DAnglePreset,
} from '@/core/content/types';
import { useReducedMotion } from '@/core/display/useReducedMotion';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { isWebGLAvailable } from '@/core/three/webglSupport';
import { Button } from '@/design-system/components/Button';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';

const LazyViewerCanvas = lazy(() => import('./AnatomyViewer3DCanvas'));

const ANGLE_OPTIONS: readonly { id: Viewer3DAnglePreset; label: string }[] = [
  { id: 'dorsal', label: 'Dessus' },
  { id: 'trois-quarts', label: 'Trois-quarts' },
  { id: 'profil', label: 'Profil' },
  { id: 'ventral', label: 'Dessous' },
];

const FALLBACK_2D_COORDS: Partial<Record<ModelId, Record<string, { u: number; v: number }>>> = {
  'phyllium-oeuf': {
    opercule: { u: 0.69, v: 0.22 },
    coque: { u: 0.33, v: 0.56 },
  },
};

export interface AnatomyViewer3DProps {
  config: MagnifierLabConfig;
  level: Level;
  discoveredKeys: readonly string[];
  onDiscoverKey: (key: string) => void;
  quotaReached: boolean;
  requiredDiscoveries: number;
  onComplete: () => void;
}

export function AnatomyViewer3D({
  config,
  level,
  discoveredKeys,
  onDiscoverKey,
  quotaReached,
  requiredDiscoveries,
  onComplete,
}: AnatomyViewer3DProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const reducedMotion = useReducedMotion();
  const { speak } = useSpeech();

  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [webglFailed, setWebglFailed] = useState(false);

  const [modelSpec, setModelSpec] = useState<Lab3DSpecimenConfig>(() => config.models3d[0]!);
  const [activeSpotId, setActiveSpotId] = useState<string>(
    () => config.models3d[0]!.hotspots[0]!.id,
  );
  const [anglePreset, setAnglePreset] = useState<Viewer3DAnglePreset>('trois-quarts');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [zoomCommand, setZoomCommand] = useState<{ seq: number; factor: number } | null>(null);
  const [orbitCommand, setOrbitCommand] = useState<{
    seq: number;
    dAzimuth: number;
    dPolar: number;
  } | null>(null);

  const modelId = modelSpec.modelId as ModelId;
  const modelEntry = MODEL_REGISTRY[modelId];
  const fallbackMedia = MEDIA_REGISTRY[modelEntry.fallbackMediaId];

  const activeSpot =
    modelSpec.hotspots.find((h) => h.id === activeSpotId) ?? modelSpec.hotspots[0]!;
  const summaryText = pickForLevel(modelSpec.summary, level);
  const activeObservation = pickForLevel(activeSpot.observation, level);

  const useWebGL = webglSupported && !webglFailed;

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handleSelectModel = (nextModel: Lab3DSpecimenConfig) => {
    setModelSpec(nextModel);
    const first = nextModel.hotspots[0];
    if (first) {
      setActiveSpotId(first.id);
    }
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const handleSelectAngle = (nextAngle: Viewer3DAnglePreset) => {
    setAnglePreset(nextAngle);
    setPresetTrigger((n) => n + 1);
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const handleSelectHotspot = (spot: Lab3DHotspotConfig) => {
    setActiveSpotId(spot.id);
    const key = `3d:${modelId}:${spot.id}`;
    onDiscoverKey(key);
    useAppStore.getState().recordLabObservation(key);
    if (spot.focusAngle && useWebGL) {
      setAnglePreset(spot.focusAngle);
      setPresetTrigger((n) => n + 1);
    }
    if (soundEffects) ambientAudio.playSoftChime();
    const obsText = pickForLevel(spot.observation, level);
    if (autoRead && voiceEnabled) {
      speak(`${spot.label}. ${obsText}`, {
        segments: [spot.label, obsText],
      });
    }
  };

  const remaining = Math.max(0, requiredDiscoveries - discoveredKeys.length);

  return (
    <div className="space-y-4">
      {/* Sélecteur du stade / sexe */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Choisir le spécimen 3D à observer"
      >
        {config.models3d.map((spec) => {
          const entry = MODEL_REGISTRY[spec.modelId as ModelId];
          const active = spec.modelId === modelSpec.modelId;
          return (
            <button
              key={spec.modelId}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectModel(spec)}
              className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-forest bg-forest text-paper'
                  : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
              }`}
            >
              {entry.label}
            </button>
          );
        })}
      </div>

      {/* Contrôles rapides d'angles, zoom et rotation */}
      {useWebGL ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Choisir l’angle d’observation 3D"
          >
            {ANGLE_OPTIONS.map((opt) => {
              const active = anglePreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectAngle(opt.id)}
                  className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-forest bg-forest text-paper'
                      : 'border-sage bg-paper text-forest hover:bg-sage-tint'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Zoom et rotation du modèle 3D"
          >
            <button
              type="button"
              aria-label="Tourner vers la gauche"
              onClick={() => setOrbitCommand((c) => ({ seq: (c?.seq ?? 0) + 1, dAzimuth: -0.38, dPolar: 0 }))}
              className="min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-2.5 text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
            >
              ↶
            </button>
            <button
              type="button"
              aria-label="Tourner vers la droite"
              onClick={() => setOrbitCommand((c) => ({ seq: (c?.seq ?? 0) + 1, dAzimuth: 0.38, dPolar: 0 }))}
              className="min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-2.5 text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
            >
              ↷
            </button>
            <button
              type="button"
              aria-label="Rapprocher le modèle 3D"
              onClick={() => setZoomCommand((c) => ({ seq: (c?.seq ?? 0) + 1, factor: 0.82 }))}
              className="min-h-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-3 text-xs sm:text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
            >
              Zoom +
            </button>
            <button
              type="button"
              aria-label="Éloigner le modèle 3D"
              onClick={() => setZoomCommand((c) => ({ seq: (c?.seq ?? 0) + 1, factor: 1.22 }))}
              className="min-h-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-3 text-xs sm:text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
            >
              Zoom −
            </button>
            {!reducedMotion ? (
              <button
                type="button"
                aria-pressed={autoRotate}
                onClick={() => setAutoRotate((v) => !v)}
                className={`min-h-[var(--target-min)] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  autoRotate
                    ? 'border-forest bg-sage-soft text-forest-deep'
                    : 'border-border-warm bg-paper text-earth-ink hover:bg-sage-tint'
                }`}
              >
                {autoRotate ? 'Pause rotation' : 'Rotation douce'}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Scène 3D interactive (lazy-loading) ou repli 2D propre sans WebGL */}
        <div className="lg:col-span-7 space-y-2">
          {useWebGL ? (
            <Suspense
              fallback={
                <div className="flex aspect-[4/3] min-h-[290px] sm:min-h-[380px] w-full items-center justify-center rounded-2xl border-2 border-sage bg-[#F3EEE1] text-sm font-semibold text-forest">
                  Chargement de la visionneuse 3D…
                </div>
              }
            >
              <LazyViewerCanvas
                modelId={modelId}
                modelEntry={modelEntry}
                hotspots={modelSpec.hotspots}
                activeSpotId={activeSpot.id}
                discoveredKeys={discoveredKeys}
                anglePreset={anglePreset}
                presetTrigger={presetTrigger}
                autoRotate={autoRotate}
                reducedMotion={reducedMotion}
                zoomCommand={zoomCommand}
                orbitCommand={orbitCommand}
                onSelectHotspot={handleSelectHotspot}
                onWebGLError={handleWebGLError}
              />
            </Suspense>
          ) : (
            <div
              data-viewer-mode="fallback-2d"
              data-viewer-ready="true"
              data-viewer-model={modelId}
              className="space-y-2.5 rounded-2xl border-2 border-sage bg-[#F3EEE1] p-3"
            >
              <p className="rounded-xl border border-border-warm bg-paper px-3 py-1.5 text-xs text-earth-ink">
                Affichage photo 2D activé (WebGL indisponible sur cet appareil) : touche chaque
                repère pour écouter l’observation.
              </p>
              <div
                style={{ aspectRatio: modelEntry.fallbackAspect }}
                className="relative mx-auto max-h-[360px] w-full max-w-sm overflow-hidden rounded-xl border border-border-warm bg-[#FAF7F0]"
              >
                <img
                  src={`./media/photos/${fallbackMedia.photo}`}
                  alt={fallbackMedia.alt}
                  className="block h-full w-full object-contain select-none"
                />
                {modelSpec.hotspots.map((spot, idx) => {
                  const baseAnchor = modelEntry.anchors[spot.anchorKey];
                  const fallbackAnchor = FALLBACK_2D_COORDS[modelId]?.[spot.anchorKey] ?? baseAnchor;
                  const u = fallbackAnchor?.u ?? 0.5;
                  const v = fallbackAnchor?.v ?? 0.5;
                  const discovered = discoveredKeys.includes(`3d:${modelId}:${spot.id}`);
                  const active = spot.id === activeSpot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleSelectHotspot(spot)}
                      aria-label={`Repère ${idx + 1} : ${spot.label}`}
                      aria-pressed={active}
                      style={{
                        left: `${u * 100}%`,
                        top: `${v * 100}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`absolute z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md cursor-pointer ${
                        active
                          ? 'border-paper bg-forest text-paper scale-110'
                          : discovered
                            ? 'border-forest bg-sage-soft text-forest-deep'
                            : 'border-forest bg-paper/95 text-forest'
                      }`}
                    >
                      {discovered ? '✓' : idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-center text-xs text-earth-ink">
            <span className="font-semibold text-forest">{modelEntry.label}</span> ·{' '}
            <em>{modelEntry.scientificName}</em>
            {useWebGL
              ? anglePreset === 'profil'
                ? ' · Vue de profil : observe la finesse foliaire !'
                : ' · Glisse à 360° (souris ou 1 doigt), molette ou pincement pour zoomer.'
              : ''}
          </p>
        </div>

        {/* Fiche d'observation active + liste des repères + validation */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                Fiche 3D · {modelEntry.label}
              </p>
              <p className="text-sm text-forest-deep mt-1 leading-relaxed">{summaryText}</p>
            </div>

            <div className="rounded-xl border border-border-warm bg-paper p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-forest">
                  {activeSpot.label}
                </h3>
                {activeSpot.focusAngle === 'profil' && useWebGL ? (
                  <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-semibold text-forest-deep">
                    Vue profil
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-forest leading-relaxed">{activeObservation}</p>
              <ListenButton
                text={`${activeSpot.label}. ${activeObservation}`}
                segments={[activeSpot.label, activeObservation]}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
              Repères anatomiques à explorer ({modelSpec.hotspots.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {modelSpec.hotspots.map((spot, idx) => {
                const discovered = discoveredKeys.includes(`3d:${modelId}:${spot.id}`);
                const active = spot.id === activeSpot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectHotspot(spot)}
                    className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-forest bg-forest text-paper'
                        : discovered
                          ? 'border-sage bg-sage-soft text-forest-deep'
                          : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
                    }`}
                  >
                    {idx + 1}. {spot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {quotaReached ? (
            <Button
              variant="primary"
              size="lg"
              icon={<CheckIcon className="w-5 h-5" />}
              onClick={onComplete}
              className="w-full"
            >
              Terminer la séance d’observation →
            </Button>
          ) : (
            <p className="text-xs text-earth-ink">
              Encore {remaining} repère{remaining > 1 ? 's' : ''} à toucher pour valider la séance
              (tu peux ensuite faire tourner et observer librement tous les modèles).
            </p>
          )}

          <p className="text-[11px] text-earth-ink">
            Modèle 3D local · Photo source : {modelEntry.credit.photoAuthor} (
            {modelEntry.credit.photoLicense})
          </p>
        </div>
      </div>
    </div>
  );
}
