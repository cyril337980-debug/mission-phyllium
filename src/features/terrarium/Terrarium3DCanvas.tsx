import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { modelUrl } from '@/content/modelRegistry';
import {
  TERRARIUM_ENTITIES,
  type TerrariumCameraPreset,
  type TerrariumEntityId,
  type TerrariumLifecyclePhase,
  type TerrariumMode,
} from '@/content/modules/phyllium/terrarium';
import {
  TerrariumEngine,
  type ProjectedTerrariumEntity,
} from '@/core/three/terrariumEngine';

export interface Terrarium3DCanvasProps {
  mode: TerrariumMode;
  selectedEntityId: TerrariumEntityId;
  spottedIds: readonly TerrariumEntityId[];
  revealMode: boolean;
  cameraPreset: TerrariumCameraPreset;
  cameraTrigger: number;
  humidity: number;
  foliageFreshness: number;
  temperature: number;
  lifecyclePhase: TerrariumLifecyclePhase;
  mistTrigger: number;
  reducedMotion: boolean;
  zoomCommand: { seq: number; factor: number } | null;
  orbitCommand: { seq: number; dAzimuth: number; dPolar: number } | null;
  onSelectEntity: (id: TerrariumEntityId) => void;
  onWebGLError: () => void;
}

export default function Terrarium3DCanvas({
  mode,
  selectedEntityId,
  spottedIds,
  revealMode,
  cameraPreset,
  cameraTrigger,
  humidity,
  foliageFreshness,
  temperature,
  lifecyclePhase,
  mistTrigger,
  reducedMotion,
  zoomCommand,
  orbitCommand,
  onSelectEntity,
  onWebGLError,
}: Terrarium3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TerrariumEngine | null>(null);
  const markerRefs = useRef<Partial<Record<TerrariumEntityId, HTMLButtonElement | null>>>({});

  const onSelectEntityRef = useRef(onSelectEntity);
  const onWebGLErrorRef = useRef(onWebGLError);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onSelectEntityRef.current = onSelectEntity;
  }, [onSelectEntity]);

  useEffect(() => {
    onWebGLErrorRef.current = onWebGLError;
  }, [onWebGLError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let engine: TerrariumEngine;
    try {
      engine = new TerrariumEngine(canvas, {
        onReady: () => setReady(true),
        onError: () => onWebGLErrorRef.current(),
        onContextLost: () => onWebGLErrorRef.current(),
        onSelectEntity: (id) => onSelectEntityRef.current(id),
        onProjectEntities: (projected: readonly ProjectedTerrariumEntity[]) => {
          for (const p of projected) {
            const btn = markerRefs.current[p.id];
            if (!btn) continue;
            const placeLeft = p.xPct > 55;
            btn.dataset.side = placeLeft ? 'left' : 'right';
            btn.style.flexDirection = placeLeft ? 'row-reverse' : 'row';
            btn.style.transform = placeLeft
              ? `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(calc(-100% + 4px), -50%)`
              : `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-4px, -50%)`;
            btn.style.opacity = p.visible ? '1' : '0';
            btn.style.pointerEvents = p.visible ? 'auto' : 'none';
          }
        },
      });
    } catch {
      onWebGLErrorRef.current();
      return;
    }

    engineRef.current = engine;

    void engine.loadModels({
      femelle: modelUrl('phyllium-femelle'),
      male: modelUrl('phyllium-male'),
      jeune: modelUrl('phyllium-jeune'),
      oeuf: modelUrl('phyllium-oeuf'),
    });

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

  useEffect(() => {
    engineRef.current?.setRevealMode(revealMode);
  }, [revealMode]);

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    engineRef.current?.setEcoState({
      humidity,
      foliageFreshness,
      temperature,
      lifecyclePhase,
    });
  }, [humidity, foliageFreshness, temperature, lifecyclePhase]);

  useEffect(() => {
    if (cameraTrigger === 0) return;
    engineRef.current?.setCameraPreset(cameraPreset, false);
  }, [cameraPreset, cameraTrigger]);

  useEffect(() => {
    if (mistTrigger === 0) return;
    engineRef.current?.triggerMist();
  }, [mistTrigger]);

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
      engine.orbitBy(0, -0.16);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      engine.orbitBy(0, 0.16);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      engine.zoomBy(0.86);
    } else if (e.key === '-') {
      e.preventDefault();
      engine.zoomBy(1.16);
    } else if (e.key === '0') {
      e.preventDefault();
      engine.setCameraPreset('overview', reducedMotion);
    }
  };

  return (
    <div
      ref={containerRef}
      role="application"
      tabIndex={0}
      aria-label="Terrarium 3D vivant interactif. Glisse pour tourner à 360 degrés autour des parois en verre, utilise la molette ou le pincement pour zoomer, ou les flèches du clavier. Clique sur un phasme, la ronce ou le substrat pour l’observer."
      data-terrarium-mode="webgl"
      data-terrarium-ready={ready ? 'true' : 'false'}
      data-terrarium-camera={cameraPreset}
      data-terrarium-reveal={revealMode ? 'true' : 'false'}
      onKeyDown={handleKeyDown}
      className="relative w-full aspect-[4/3] min-h-[300px] sm:min-h-[420px] overflow-hidden rounded-2xl border-2 border-sage bg-[#EDE7D9] shadow-inner select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest"
    >
      <canvas
        ref={canvasRef}
        style={{ touchAction: 'none' }}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />

      {!ready ? (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#EDE7D9]/85"
        >
          <span className="rounded-full border border-sage bg-paper px-4 py-2 text-xs sm:text-sm font-semibold text-forest shadow-sm">
            Installation du terrarium 3D vivant…
          </span>
        </div>
      ) : null}

      {/* Repères déportés latéralement en Mode Révélation : micro-point 8 px + filet 12 px + étiquette compacte */}
      {TERRARIUM_ENTITIES.filter((e) => e.isInsect).map((entity) => {
        const spotted = spottedIds.includes(entity.id);
        const active = selectedEntityId === entity.id;
        const showBadge = revealMode || (mode === 'challenge' && spotted);
        if (!showBadge) return null;

        return (
          <button
            key={entity.id}
            ref={(el) => {
              markerRefs.current[entity.id] = el;
            }}
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onSelectEntity(entity.id);
            }}
            aria-label={`Observer ${entity.name}`}
            aria-pressed={active}
            style={{
              left: 0,
              top: 0,
              transform: 'translate3d(-9999px, -9999px, 0)',
            }}
            className="group absolute z-20 inline-flex items-center cursor-pointer focus-visible:outline-none"
          >
            {/* Micro-point lumineux 8 px centré sur le spécimen */}
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ring-2 ring-paper/95 shadow-[0_0_8px_rgba(244,196,78,0.95)] ${
                active ? 'bg-forest' : spotted ? 'bg-[#4c8a72]' : 'bg-[#F4C44E]'
              }`}
            />
            {/* Fin filet de liaison 12 px */}
            <span
              aria-hidden="true"
              className={`h-[1.5px] w-3 shrink-0 ${
                active ? 'bg-forest/90' : 'bg-[#D69B2A]/95'
              }`}
            />
            {/* Étiquette compacte déportée latéralement (zéro chevauchement sur l'insecte) */}
            <span
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-bold shadow-sm transition-colors group-focus-visible:ring-3 group-focus-visible:ring-forest ${
                active
                  ? 'border-paper bg-forest text-paper'
                  : spotted
                    ? 'border-forest bg-sage-soft/95 text-forest-deep'
                    : 'border-[#B67E1C] bg-[#FFF8E6]/95 text-[#5D3F08]'
              }`}
            >
              {spotted ? <span aria-hidden="true">✓</span> : null}
              <span>{entity.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
