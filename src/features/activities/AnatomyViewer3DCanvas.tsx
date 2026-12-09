import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { modelUrl, type ModelEntry, type ModelId } from '@/content/modelRegistry';
import type { Lab3DHotspotConfig, Viewer3DAnglePreset } from '@/core/content/types';
import { PhylliumViewerEngine, type ProjectedAnchor } from '@/core/three/phylliumViewerEngine';

export interface AnatomyViewer3DCanvasProps {
  modelId: ModelId;
  modelEntry: ModelEntry;
  hotspots: readonly Lab3DHotspotConfig[];
  activeSpotId: string;
  discoveredKeys: readonly string[];
  anglePreset: Viewer3DAnglePreset;
  presetTrigger: number;
  autoRotate: boolean;
  reducedMotion: boolean;
  zoomCommand: { seq: number; factor: number } | null;
  orbitCommand: { seq: number; dAzimuth: number; dPolar: number } | null;
  onSelectHotspot: (spot: Lab3DHotspotConfig) => void;
  onWebGLError: () => void;
}

export default function AnatomyViewer3DCanvas({
  modelId,
  modelEntry,
  hotspots,
  activeSpotId,
  discoveredKeys,
  anglePreset,
  presetTrigger,
  autoRotate,
  reducedMotion,
  zoomCommand,
  orbitCommand,
  onSelectHotspot,
  onWebGLError,
}: AnatomyViewer3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PhylliumViewerEngine | null>(null);
  const markerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const hotspotsRef = useRef(hotspots);
  const angleRef = useRef(anglePreset);
  const activeLoadModelRef = useRef<ModelId>(modelId);
  const onWebGLErrorRef = useRef(onWebGLError);

  const [loadedModelId, setLoadedModelId] = useState<ModelId | null>(null);
  const ready = loadedModelId === modelId;

  useEffect(() => {
    hotspotsRef.current = hotspots;
  }, [hotspots]);

  useEffect(() => {
    angleRef.current = anglePreset;
  }, [anglePreset]);

  useEffect(() => {
    onWebGLErrorRef.current = onWebGLError;
  }, [onWebGLError]);

  // Initialisation du moteur Three.js une seule fois au montage
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let engine: PhylliumViewerEngine;
    try {
      engine = new PhylliumViewerEngine(canvas, {
        onReady: () => setLoadedModelId(activeLoadModelRef.current),
        onError: () => onWebGLErrorRef.current(),
        onContextLost: () => onWebGLErrorRef.current(),
        onProjectAnchors: (projected: readonly ProjectedAnchor[]) => {
          const byAnchor = new Map(hotspotsRef.current.map((h) => [h.anchorKey, h]));
          for (const p of projected) {
            const spot = byAnchor.get(p.key);
            if (!spot) continue;
            const btn = markerRefs.current[spot.id];
            if (!btn) continue;
            btn.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
            btn.style.opacity = !p.visible ? '0' : p.farSide ? '0.5' : '1';
            btn.style.pointerEvents = p.visible ? 'auto' : 'none';
          }
        },
      });
    } catch {
      onWebGLErrorRef.current();
      return;
    }

    engineRef.current = engine;

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        engine.resize(rect.width, rect.height);
      }
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Chargement du modèle .glb lorsqu'on change de stade/sexe
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    activeLoadModelRef.current = modelId;
    void engine.loadModel({
      url: modelUrl(modelId),
      foliage: modelEntry.foliage,
      anchors: modelEntry.anchors,
      initialAngle: angleRef.current,
    });
  }, [modelId, modelEntry]);

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    if (presetTrigger === 0) return;
    engineRef.current?.setPreset(anglePreset, false);
  }, [anglePreset, presetTrigger]);

  useEffect(() => {
    if (!zoomCommand) return;
    engineRef.current?.zoomBy(zoomCommand.factor);
  }, [zoomCommand]);

  useEffect(() => {
    if (!orbitCommand) return;
    engineRef.current?.orbitBy(orbitCommand.dAzimuth, orbitCommand.dPolar);
  }, [orbitCommand]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      engine.orbitBy(-0.22, 0);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      engine.orbitBy(0.22, 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      engine.orbitBy(0, -0.18);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      engine.orbitBy(0, 0.18);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      engine.zoomBy(0.85);
    } else if (e.key === '-') {
      e.preventDefault();
      engine.zoomBy(1.18);
    } else if (e.key === '0') {
      e.preventDefault();
      engine.setPreset(anglePreset, reducedMotion);
    }
  };

  return (
    <div
      ref={containerRef}
      role="application"
      tabIndex={0}
      aria-label={`Visionneuse 3D interactive de ${modelEntry.label}. Glisse pour pivoter à 360 degrés, utilise la molette ou le pincement pour zoomer, ou les flèches du clavier.`}
      data-viewer-mode="webgl"
      data-viewer-ready={ready ? 'true' : 'false'}
      data-viewer-angle={anglePreset}
      data-viewer-model={modelId}
      onKeyDown={handleKeyDown}
      className="relative w-full aspect-[4/3] min-h-[290px] sm:min-h-[380px] overflow-hidden rounded-2xl border-2 border-sage bg-[#F3EEE1] shadow-inner select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest"
    >
      <canvas
        ref={canvasRef}
        style={{ touchAction: 'none' }}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />

      {!ready ? (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#F3EEE1]/80"
        >
          <span className="rounded-full border border-sage bg-paper px-4 py-1.5 text-xs font-semibold text-forest shadow-sm">
            Préparation du modèle 3D…
          </span>
        </div>
      ) : null}

      {/* Pastilles anatomiques projetées depuis les coordonnées 3D */}
      {hotspots.map((spot, idx) => {
        const discovered = discoveredKeys.includes(`3d:${modelId}:${spot.id}`);
        const active = spot.id === activeSpotId;
        return (
          <button
            key={spot.id}
            ref={(el) => {
              markerRefs.current[spot.id] = el;
            }}
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot(spot);
            }}
            aria-label={`Repère 3D ${idx + 1} : ${spot.label}`}
            aria-pressed={active}
            style={{
              left: 0,
              top: 0,
              transform: 'translate3d(-9999px, -9999px, 0)',
            }}
            className={`absolute z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-forest ${
              active
                ? 'border-paper bg-forest text-paper'
                : discovered
                  ? 'border-forest bg-sage-soft text-forest-deep'
                  : 'border-forest bg-paper/95 text-forest hover:bg-sage-tint'
            }`}
          >
            {discovered ? '✓' : idx + 1}
          </button>
        );
      })}
    </div>
  );
}
