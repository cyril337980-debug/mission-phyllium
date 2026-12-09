import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { MEDIA_REGISTRY, type MediaId } from '@/content/mediaRegistry';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type {
  Level,
  MagnifierHotspotConfig,
  MagnifierLabConfig,
  MagnifierSpecimenConfig,
} from '@/core/content/types';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { AnatomyViewer3D } from './AnatomyViewer3D';

export interface MagnifierLabActivityProps {
  config: MagnifierLabConfig;
  level: Level;
  seed?: number;
  onComplete: () => void;
}

const ZOOM_OPTIONS = [2, 3, 4] as const;

export function MagnifierLabActivity({
  config,
  level,
  seed,
  onComplete,
}: MagnifierLabActivityProps) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const { speak } = useSpeech();

  const rules = config.perLevel[level];
  const initialSpecIndex = seed ? seed % config.specimens.length : 0;

  const [labMode, setLabMode] = useState<'3d' | '2d'>('3d');
  const [specimen, setSpecimen] = useState<MagnifierSpecimenConfig>(
    () => config.specimens[initialSpecIndex] ?? config.specimens[0]!,
  );
  const [lensActive, setLensActive] = useState(true);
  const [zoom, setZoom] = useState<2 | 3 | 4>(rules.defaultZoom);
  const [lensPos, setLensPos] = useState<{ xPct: number; yPct: number }>(() => {
    const firstSpot = (config.specimens[initialSpecIndex] ?? config.specimens[0]!).hotspots[0];
    return { xPct: firstSpot?.xPct ?? 50, yPct: firstSpot?.yPct ?? 50 };
  });
  const [activeSpotId, setActiveSpotId] = useState<string>(
    () => (config.specimens[initialSpecIndex] ?? config.specimens[0]!).hotspots[0]!.id,
  );
  const [discoveredKeys, setDiscoveredKeys] = useState<string[]>([]);

  const mediaEntry = MEDIA_REGISTRY[specimen.mediaId as MediaId];
  const photoSrc = `./media/photos/${mediaEntry.photo}`;
  const instructionText =
    labMode === '3d'
      ? pickForLevel(config.viewer3dInstruction, level)
      : pickForLevel(config.instruction, level);
  const instructionAudioId =
    labMode === '3d'
      ? resolveLevelAudioId(config.viewer3dInstructionAudioId, level)
      : resolveLevelAudioId(config.instructionAudioId, level);
  const activeSpot =
    specimen.hotspots.find((h) => h.id === activeSpotId) ?? specimen.hotspots[0]!;
  const activeObservation = pickForLevel(activeSpot.observation, level);
  const activeSpotAudio = activeSpot.audioId
    ? resolveLevelAudioId(activeSpot.audioId, level)
    : undefined;
  const quotaReached = discoveredKeys.length >= rules.requiredDiscoveries;

  const recordDiscovery = (key: string) => {
    setDiscoveredKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    useAppStore.getState().recordLabObservation(key);
  };

  const selectHotspot = (spot: MagnifierHotspotConfig) => {
    setActiveSpotId(spot.id);
    setLensPos({ xPct: spot.xPct, yPct: spot.yPct });
    setLensActive(true);
    recordDiscovery(`2d:${specimen.id}:${spot.id}`);
    if (soundEffects) ambientAudio.playSoftChime();
    const obsText = pickForLevel(spot.observation, level);
    if (autoRead && voiceEnabled) {
      speak(`${spot.label}. ${obsText}`, {
        audioId: spot.audioId ? resolveLevelAudioId(spot.audioId, level) : undefined,
      });
    }
  };

  const handleSelectSpecimen = (nextSpec: MagnifierSpecimenConfig) => {
    setSpecimen(nextSpec);
    const first = nextSpec.hotspots[0];
    if (first) {
      setActiveSpotId(first.id);
      setLensPos({ xPct: first.xPct, yPct: first.yPct });
    }
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const updatePointerPos = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    // Sur écran tactile, décale très légèrement vers le haut pour que le doigt ne cache pas la loupe
    const touchOffsetPx = e.pointerType === 'touch' ? 28 : 0;
    const rawY = ((e.clientY - rect.top - touchOffsetPx) / rect.height) * 100;
    setLensPos({
      xPct: Math.min(96, Math.max(4, Math.round(rawX * 10) / 10)),
      yPct: Math.min(96, Math.max(4, Math.round(rawY * 10) / 10)),
    });
  };

  const nudgeLens = (dx: number, dy: number) => {
    setLensActive(true);
    setLensPos((p) => ({
      xPct: Math.min(96, Math.max(4, p.xPct + dx)),
      yPct: Math.min(96, Math.max(4, p.yPct + dy)),
    }));
  };

  const handleStageKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nudgeLens(-6, 0);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nudgeLens(6, 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      nudgeLens(0, -6);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      nudgeLens(0, 6);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom((z) => (z === 2 ? 3 : 4));
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom((z) => (z === 4 ? 3 : 2));
    }
  };

  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 notebook-rule">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            Détails observés : {discoveredKeys.length} / {rules.requiredDiscoveries} requis (libre ensuite)
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-forest">
            {instructionText}
          </h2>
        </div>
        <ListenButton text={instructionText} audioId={instructionAudioId} />
      </div>

      {/* Sélecteur de poste du laboratoire : Visionneuse 3D (360°) ou Loupe photo 2D */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Choisir l’outil d’observation du laboratoire"
      >
        <button
          type="button"
          aria-pressed={labMode === '3d'}
          onClick={() => {
            setLabMode('3d');
            if (soundEffects) ambientAudio.playSoftTap();
          }}
          className={`min-h-[var(--target-min)] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            labMode === '3d'
              ? 'border-forest bg-forest text-paper shadow-sm'
              : 'border-sage bg-paper text-forest hover:bg-sage-tint'
          }`}
        >
          Visionneuse 3D (360°)
        </button>
        <button
          type="button"
          aria-pressed={labMode === '2d'}
          onClick={() => {
            setLabMode('2d');
            if (soundEffects) ambientAudio.playSoftTap();
          }}
          className={`min-h-[var(--target-min)] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            labMode === '2d'
              ? 'border-forest bg-forest text-paper shadow-sm'
              : 'border-sage bg-paper text-forest hover:bg-sage-tint'
          }`}
        >
          Loupe photo 2D (macro)
        </button>
      </div>

      {labMode === '3d' ? (
        <AnatomyViewer3D
          config={config}
          level={level}
          discoveredKeys={discoveredKeys}
          onDiscoverKey={recordDiscovery}
          quotaReached={quotaReached}
          requiredDiscoveries={rules.requiredDiscoveries}
          onComplete={onComplete}
        />
      ) : (
        <>
          {/* Sélecteur des 4 planches photographiques + contrôles de loupe */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Choisir une planche photographique à observer"
        >
          {config.specimens.map((spec) => {
            const active = spec.id === specimen.id;
            return (
              <button
                key={spec.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectSpecimen(spec)}
                className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-forest bg-forest text-paper'
                    : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
                }`}
              >
                {spec.title}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Grossissement de la loupe">
          {ZOOM_OPTIONS.map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={lensActive && zoom === z}
              onClick={() => {
                setLensActive(true);
                setZoom(z);
                if (soundEffects) ambientAudio.playSoftTap();
              }}
              className={`min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                lensActive && zoom === z
                  ? 'border-forest bg-forest text-paper'
                  : 'border-sage bg-paper text-forest hover:bg-sage-tint'
              }`}
            >
              {z}×
            </button>
          ))}
          <button
            type="button"
            aria-pressed={lensActive}
            onClick={() => setLensActive((v) => !v)}
            className="min-h-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-3 py-1.5 text-xs font-semibold text-earth-ink hover:bg-sage-tint cursor-pointer"
          >
            {lensActive ? 'Masquer la loupe' : 'Afficher la loupe'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Planche photographique interactive avec loupe optique */}
        <div className="lg:col-span-7 space-y-2">
          <div
            role="application"
            tabIndex={0}
            aria-label={`Planche à explorer à la loupe : ${specimen.title}. Utilise les flèches pour déplacer la loupe ou touche une pastille.`}
            onKeyDown={handleStageKeyDown}
            onPointerDown={updatePointerPos}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' || e.buttons > 0) {
                updatePointerPos(e);
              }
            }}
            style={{ touchAction: 'none' }}
            className={`relative mx-auto w-full max-w-md ${specimen.aspectClass} overflow-hidden rounded-2xl border-2 border-sage bg-[#FAF7F0] shadow-inner select-none cursor-crosshair focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest`}
          >
            <img
              src={photoSrc}
              alt={mediaEntry.alt}
              draggable={false}
              className="block h-full w-full object-cover select-none pointer-events-none"
            />

            {/* Lentille circulaire optique synchronisée sur (lensPos.xPct, lensPos.yPct) */}
            {lensActive ? (
              <div
                aria-hidden="true"
                style={{
                  left: `${lensPos.xPct}%`,
                  top: `${lensPos.yPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="pointer-events-none absolute z-10 w-[28%] aspect-square overflow-hidden rounded-full border-3 border-paper ring-2 ring-forest shadow-[0_8px_20px_rgba(20,38,24,0.45)]"
              >
                <div className="relative h-full w-full overflow-hidden bg-paper">
                  <img
                    src={photoSrc}
                    alt=""
                    draggable={false}
                    className="block max-w-none select-none pointer-events-none"
                    style={{
                      position: 'absolute',
                      width: `${(zoom / 0.28) * 100}%`,
                      height: 'auto',
                      left: `${50 - (lensPos.xPct * zoom) / 0.28}%`,
                      top: `${50 - (lensPos.yPct * zoom) / (0.28 * specimen.aspectRatio)}%`,
                    }}
                  />
                  {/* Réticule fin centré */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="h-3 w-3 rounded-full border border-paper/80 bg-forest/20" />
                  </div>
                </div>
              </div>
            ) : null}

            {/* Pastilles d'observation cliquables sur la planche */}
            {specimen.hotspots.map((spot, idx) => {
              const discovered = discoveredKeys.includes(`2d:${specimen.id}:${spot.id}`);
              const active = spot.id === activeSpot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectHotspot(spot);
                  }}
                  aria-label={`Point d’observation ${idx + 1} : ${spot.label}`}
                  aria-pressed={active}
                  style={{
                    left: `${spot.xPct}%`,
                    top: `${spot.yPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-forest ${
                    active
                      ? 'border-paper bg-forest text-paper scale-110'
                      : discovered
                        ? 'border-forest bg-sage-soft text-forest-deep'
                        : 'border-forest bg-paper/95 text-forest hover:scale-110'
                  }`}
                >
                  {discovered ? '✓' : idx + 1}
                </button>
              );
            })}
          </div>
          <p className="text-center text-[11px] text-earth-ink">
            {specimen.subtitle} · {mediaEntry.credit}
          </p>
        </div>

        {/* Vue agrandie fixe + fiche d'observation scientifique + boutons clavier */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-sage bg-sage-tint p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                Vue agrandie en direct ({zoom}×)
              </p>
              <div className="flex items-center gap-1" role="group" aria-label="Déplacer la loupe au clavier ou bouton">
                <button
                  type="button"
                  aria-label="Déplacer la loupe à gauche"
                  onClick={() => nudgeLens(-8, 0)}
                  className="h-9 w-9 rounded-lg border border-border-warm bg-paper text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Déplacer la loupe vers le haut"
                  onClick={() => nudgeLens(0, -8)}
                  className="h-9 w-9 rounded-lg border border-border-warm bg-paper text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label="Déplacer la loupe vers le bas"
                  onClick={() => nudgeLens(0, 8)}
                  className="h-9 w-9 rounded-lg border border-border-warm bg-paper text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label="Déplacer la loupe à droite"
                  onClick={() => nudgeLens(8, 0)}
                  className="h-9 w-9 rounded-lg border border-border-warm bg-paper text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  →
                </button>
              </div>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-warm bg-[#FAF7F0] shadow-inner">
              <img
                src={photoSrc}
                alt={`Vue agrandie à ${zoom}× sur ${specimen.title}`}
                draggable={false}
                className="block max-w-none select-none pointer-events-none"
                style={{
                  position: 'absolute',
                  width: `${zoom * 100}%`,
                  height: 'auto',
                  left: `${50 - lensPos.xPct * zoom}%`,
                  top: `${50 - (lensPos.yPct * zoom * 1.6) / specimen.aspectRatio}%`,
                }}
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="h-4 w-4 rounded-full border-2 border-paper/90 ring-1 ring-forest/70 bg-forest/15" />
              </div>
            </div>

            <div className="rounded-xl border border-border-warm bg-paper p-3.5 space-y-2">
              <h3 className="font-display text-lg font-semibold text-forest">{activeSpot.label}</h3>
              <p className="text-sm text-forest leading-relaxed">{activeObservation}</p>
              <ListenButton
                text={`${activeSpot.label}. ${activeObservation}`}
                audioId={activeSpotAudio}
              />
            </div>
          </div>

          {/* Liste rapide des points d'observation de la planche */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
              Points à observer sur cette planche
            </p>
            <div className="flex flex-wrap gap-2">
              {specimen.hotspots.map((spot, idx) => {
                const discovered = discoveredKeys.includes(`2d:${specimen.id}:${spot.id}`);
                const active = spot.id === activeSpot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectHotspot(spot)}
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
              Encore {rules.requiredDiscoveries - discoveredKeys.length} point
              {rules.requiredDiscoveries - discoveredKeys.length > 1 ? 's' : ''} à toucher pour valider la séance (tu peux ensuite explorer librement toutes les planches).
            </p>
          )}
        </div>
      </div>
        </>
      )}
    </Card>
  );
}
