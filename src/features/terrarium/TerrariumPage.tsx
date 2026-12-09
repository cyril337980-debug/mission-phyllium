import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { LEVELS_BY_ID } from '@/content/config/levels';
import {
  TERRARIUM_CAMERA_LABELS,
  TERRARIUM_CARE_SPEECH,
  TERRARIUM_ENTITIES,
  TERRARIUM_INSECT_IDS,
  TERRARIUM_INTRO,
  TERRARIUM_LIFECYCLE_PHASES,
  TERRARIUM_MODE_LABELS,
  getChallengeRequiredCount,
  getTerrariumEntity,
  getTerrariumPhase,
  isFoliageIdeal,
  isHumidityIdeal,
  isTemperatureIdeal,
  type TerrariumCameraPreset,
  type TerrariumEntityId,
  type TerrariumInsectId,
  type TerrariumLifecyclePhase,
  type TerrariumMode,
} from '@/content/modules/phyllium/terrarium';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import { useReducedMotion } from '@/core/display/useReducedMotion';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { isWebGLAvailable } from '@/core/three/webglSupport';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ListenButton } from '@/design-system/components/ListenButton';
import { TerrariumFallback2D } from './TerrariumFallback2D';

const LazyTerrarium3DCanvas = lazy(() => import('./Terrarium3DCanvas'));

export function TerrariumPage() {
  const level = useAppStore((s) => s.level);
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const recordGamePlayed = useAppStore((s) => s.recordGamePlayed);
  const reducedMotion = useReducedMotion();
  const { speak } = useSpeech();

  const levelDef = LEVELS_BY_ID[level];

  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [webglFailed, setWebglFailed] = useState(false);

  const [mode, setMode] = useState<TerrariumMode>('observation');
  const [selectedEntityId, setSelectedEntityId] = useState<TerrariumEntityId>('femelle');
  const [spottedIds, setSpottedIds] = useState<TerrariumInsectId[]>([]);
  const [revealMode, setRevealMode] = useState(false);

  const [cameraPreset, setCameraPreset] = useState<TerrariumCameraPreset>('overview');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [zoomCommand, setZoomCommand] = useState<{ seq: number; factor: number } | null>(null);
  const [orbitCommand, setOrbitCommand] = useState<{
    seq: number;
    dAzimuth: number;
    dPolar: number;
  } | null>(null);

  // Paramètres écologiques vivants (toujours bienveillants, jamais punitifs)
  const [humidity, setHumidity] = useState(64);
  const [foliageFreshness, setFoliageFreshness] = useState(66);
  const [temperature, setTemperature] = useState(24);
  const [lifecyclePhase, setLifecyclePhase] = useState<TerrariumLifecyclePhase>('equilibre');
  const [mistTrigger, setMistTrigger] = useState(0);
  const [mistingActive, setMistingActive] = useState(false);
  const challengeRecordedRef = useRef(false);

  const [statusFeedback, setStatusFeedback] = useState<string>(() =>
    pickForLevel(TERRARIUM_MODE_LABELS.observation.instruction, level),
  );
  const [statusSegments, setStatusSegments] = useState<readonly string[] | undefined>(undefined);

  const useWebGL = webglSupported && !webglFailed;
  const introText = pickForLevel(TERRARIUM_INTRO, level);
  const modeInfo = TERRARIUM_MODE_LABELS[mode];
  const modeInstruction = pickForLevel(modeInfo.instruction, level);
  const selectedEntity = getTerrariumEntity(selectedEntityId);
  const selectedBehavior = pickForLevel(selectedEntity.behavior, level);
  const selectedFact = pickForLevel(selectedEntity.fact, level);
  const activePhase = getTerrariumPhase(lifecyclePhase);
  const activePhaseNarration = pickForLevel(activePhase.narration, level);

  const requiredSpots = getChallengeRequiredCount(level);
  const humidityOk = isHumidityIdeal(humidity);
  const foliageOk = isFoliageIdeal(foliageFreshness);
  const tempOk = isTemperatureIdeal(temperature);
  const careBalanced = humidityOk && foliageOk && tempOk;
  const allSpotted = spottedIds.length >= requiredSpots;
  const challengeDone = mode === 'challenge' && allSpotted && careBalanced;

  // Évolution douce et lente de l'écosystème (évaporation légère & grignotage des ronces)
  useEffect(() => {
    const id = window.setInterval(() => {
      setHumidity((h) => Math.max(52, h - 1));
      setFoliageFreshness((f) => Math.max(48, f - 1));
    }, 18000);
    return () => window.clearInterval(id);
  }, []);

  // Fin de l'animation visuelle de brumisation (2D fallback)
  useEffect(() => {
    if (!mistingActive) return;
    const id = window.setTimeout(() => setMistingActive(false), 2600);
    return () => window.clearTimeout(id);
  }, [mistingActive]);

  // Enregistrement non compétitif lorsque le défi soigneur est accompli
  useEffect(() => {
    if (challengeDone && !challengeRecordedRef.current) {
      challengeRecordedRef.current = true;
      recordGamePlayed('terrarium-3d');
    }
  }, [challengeDone, recordGamePlayed]);

  const announce = useCallback(
    (text: string, segments?: readonly string[]) => {
      setStatusFeedback(text);
      setStatusSegments(segments);
      if (autoRead && voiceEnabled) {
        speak(text, segments ? { segments } : undefined);
      }
    },
    [autoRead, speak, voiceEnabled],
  );

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handleSelectMode = (nextMode: TerrariumMode) => {
    setMode(nextMode);
    if (soundEffects) ambientAudio.playSoftTap();
    if (nextMode === 'challenge') {
      setSpottedIds([]);
      setRevealMode(false);
      challengeRecordedRef.current = false;
      setHumidity(60);
      setFoliageFreshness(62);
      setTemperature(23);
      setCameraPreset('overview');
      setCameraTrigger((n) => n + 1);
    }
    const nextInstruction = pickForLevel(TERRARIUM_MODE_LABELS[nextMode].instruction, level);
    announce(nextInstruction, [nextInstruction]);
  };

  const handleSelectCamera = (preset: TerrariumCameraPreset) => {
    setCameraPreset(preset);
    setCameraTrigger((n) => n + 1);
    if (soundEffects) ambientAudio.playSoftTap();
  };

  const handleToggleReveal = () => {
    const next = !revealMode;
    setRevealMode(next);
    if (soundEffects) ambientAudio.playSoftTap();
    const msg = next ? TERRARIUM_CARE_SPEECH.revealOn : TERRARIUM_CARE_SPEECH.revealOff;
    announce(msg, [msg]);
  };

  const handleSelectEntity = useCallback(
    (id: TerrariumEntityId, focusCamera = false) => {
      const entity = getTerrariumEntity(id);
      setSelectedEntityId(id);
      if (focusCamera) {
        setCameraPreset(entity.cameraPreset);
        setCameraTrigger((n) => n + 1);
      }

      const behavior = pickForLevel(entity.behavior, level);
      const fact = pickForLevel(entity.fact, level);

      if (mode === 'challenge' && entity.isInsect) {
        const insectId = id as TerrariumInsectId;
        const already = spottedIds.includes(insectId);
        const nextSpotted = already ? spottedIds : [...spottedIds, insectId];
        if (!already) {
          setSpottedIds(nextSpotted);
        }
        if (soundEffects) ambientAudio.playSoftChime();

        if (!already && nextSpotted.length >= requiredSpots) {
          if (careBalanced) {
            const doneMsg = pickForLevel(TERRARIUM_CARE_SPEECH.challengeComplete, level);
            announce(doneMsg, [doneMsg]);
          } else {
            const allMsg = pickForLevel(TERRARIUM_CARE_SPEECH.challengeAllSpotted, level);
            announce(allMsg, [allMsg]);
          }
          return;
        }

        if (!already) {
          announce(`${TERRARIUM_CARE_SPEECH.challengeFoundPrefix} ${entity.name}. ${behavior}`, [
            TERRARIUM_CARE_SPEECH.challengeFoundPrefix,
            entity.name,
            behavior,
          ]);
          return;
        }
      } else if (soundEffects) {
        ambientAudio.playSoftTap();
      }

      announce(`${entity.name}. ${behavior} ${fact}`, [entity.name, behavior, fact]);
    },
    [announce, careBalanced, level, mode, requiredSpots, soundEffects, spottedIds],
  );

  const handleMist = () => {
    const nextHumidity = Math.min(84, Math.max(76, humidity + 14));
    setHumidity(nextHumidity);
    setMistTrigger((n) => n + 1);
    setMistingActive(true);
    if (soundEffects) ambientAudio.playSoftChime();

    const mistMsg = pickForLevel(TERRARIUM_CARE_SPEECH.mist, level);
    const nextBalanced = isHumidityIdeal(nextHumidity) && foliageOk && tempOk;
    if (mode === 'challenge' && allSpotted && nextBalanced) {
      const doneMsg = pickForLevel(TERRARIUM_CARE_SPEECH.challengeComplete, level);
      announce(`${mistMsg} ${doneMsg}`, [mistMsg, doneMsg]);
    } else {
      announce(mistMsg, [mistMsg]);
    }
  };

  const handleRefreshFoliage = () => {
    const nextFoliage = 100;
    setFoliageFreshness(nextFoliage);
    if (soundEffects) ambientAudio.playSoftChime();

    const foliageMsg = pickForLevel(TERRARIUM_CARE_SPEECH.foliage, level);
    const nextBalanced = humidityOk && isFoliageIdeal(nextFoliage) && tempOk;
    if (mode === 'challenge' && allSpotted && nextBalanced) {
      const doneMsg = pickForLevel(TERRARIUM_CARE_SPEECH.challengeComplete, level);
      announce(`${foliageMsg} ${doneMsg}`, [foliageMsg, doneMsg]);
    } else {
      announce(foliageMsg, [foliageMsg]);
    }
  };

  const handleAdjustTemp = (delta: number) => {
    const nextTemp = Math.min(28, Math.max(20, temperature + delta));
    setTemperature(nextTemp);
    if (soundEffects) ambientAudio.playSoftTap();

    const ideal = isTemperatureIdeal(nextTemp);
    const tempMsg = pickForLevel(
      ideal ? TERRARIUM_CARE_SPEECH.temperatureIdeal : TERRARIUM_CARE_SPEECH.temperatureAdjust,
      level,
    );
    const nextBalanced = humidityOk && foliageOk && ideal;
    if (mode === 'challenge' && allSpotted && nextBalanced) {
      const doneMsg = pickForLevel(TERRARIUM_CARE_SPEECH.challengeComplete, level);
      announce(`${tempMsg} ${doneMsg}`, [tempMsg, doneMsg]);
    } else {
      announce(tempMsg, [tempMsg]);
    }
  };

  const handleSelectLifecycle = (phase: TerrariumLifecyclePhase) => {
    setLifecyclePhase(phase);
    const phaseDef = getTerrariumPhase(phase);
    setSelectedEntityId(phaseDef.focusEntity);
    const focusEntity = getTerrariumEntity(phaseDef.focusEntity);
    setCameraPreset(focusEntity.cameraPreset);
    setCameraTrigger((n) => n + 1);
    if (soundEffects) ambientAudio.playSoftChime();

    const narration = pickForLevel(phaseDef.narration, level);
    announce(`${phaseDef.title}. ${narration}`, [phaseDef.title, narration]);
  };

  const handleGiveCamouflageHint = () => {
    const remaining = TERRARIUM_INSECT_IDS.find((id) => !spottedIds.includes(id));
    if (!remaining) return;
    const entity = getTerrariumEntity(remaining);
    const hint = pickForLevel(entity.camouflageHint, level);
    if (soundEffects) ambientAudio.playSoftTap();
    announce(hint, [hint]);
  };

  return (
    <div className="space-y-5">
      {/* En-tête du Terrarium 3D vivant */}
      <Card as="section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
            Terrarium 3D PBR · Niveau {level} ({levelDef.name}) · 4 stades vivants
          </span>
          <Link to="/jeux" className="text-sm font-semibold text-forest hover:underline">
            ← Retour aux jeux
          </Link>
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
            Terrarium 3D vivant : l’écosystème des phyllies
          </h1>
          <p className="text-base text-earth-ink leading-relaxed">{introText}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <ListenButton
            text={introText}
            audioId={resolveLevelAudioId('terrarium-intro', level) ?? 'terrarium-intro-1'}
          />

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Choisir le mode du terrarium"
          >
            {(['observation', 'challenge'] as const).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectMode(m)}
                  className={`min-h-[var(--target-min)] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-forest bg-forest text-paper shadow-sm'
                      : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
                  }`}
                >
                  {TERRARIUM_MODE_LABELS[m].title}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Bandeau consigne du mode actif */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage bg-sage-tint px-4 py-3">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
            {modeInfo.badge}
          </p>
          <p className="text-sm sm:text-base font-medium text-forest-deep">{modeInstruction}</p>
        </div>
        <ListenButton text={modeInstruction} segments={[modeInstruction]} label="Écouter la consigne" />
      </div>

      {/* Grille principale : Scène 3D (7 cols) + Fiche & Soins (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 space-y-3" aria-label="Scène interactive du terrarium">
          {/* Barre caméra + Mode Camouflage / Révélation */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {useWebGL ? (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Angles de caméra du terrarium"
              >
                {TERRARIUM_CAMERA_LABELS.map((cam) => {
                  const active = cameraPreset === cam.id;
                  return (
                    <button
                      key={cam.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectCamera(cam.id)}
                      className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-forest bg-forest text-paper'
                          : 'border-sage bg-paper text-forest hover:bg-sage-tint'
                      }`}
                    >
                      {cam.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs font-semibold text-earth-ink">
                Observation photographique 2D
              </span>
            )}

            <button
              type="button"
              aria-pressed={revealMode}
              onClick={handleToggleReveal}
              className={`min-h-[var(--target-min)] rounded-xl border-2 px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-sm ${
                revealMode
                  ? 'border-[#B67E1C] bg-[#FFF4D6] text-[#5D3F08]'
                  : 'border-forest bg-paper text-forest hover:bg-sage-tint'
              }`}
            >
              {revealMode ? '✦ Mode Révélation actif' : 'Mode Camouflage / Révélation'}
            </button>
          </div>

          {/* Scène 3D WebGL (lazy-loaded) ou repli 2D interactif */}
          {useWebGL ? (
            <Suspense
              fallback={
                <div className="flex aspect-[4/3] min-h-[300px] sm:min-h-[420px] w-full items-center justify-center rounded-2xl border-2 border-sage bg-[#EEE8DA] text-sm font-semibold text-forest">
                  Chargement du terrarium 3D…
                </div>
              }
            >
              <LazyTerrarium3DCanvas
                mode={mode}
                selectedEntityId={selectedEntityId}
                spottedIds={spottedIds}
                revealMode={revealMode}
                cameraPreset={cameraPreset}
                cameraTrigger={cameraTrigger}
                humidity={humidity}
                foliageFreshness={foliageFreshness}
                temperature={temperature}
                lifecyclePhase={lifecyclePhase}
                mistTrigger={mistTrigger}
                reducedMotion={reducedMotion}
                zoomCommand={zoomCommand}
                orbitCommand={orbitCommand}
                onSelectEntity={(id) => handleSelectEntity(id, false)}
                onWebGLError={handleWebGLError}
              />
            </Suspense>
          ) : (
            <TerrariumFallback2D
              mode={mode}
              selectedEntityId={selectedEntityId}
              spottedIds={spottedIds}
              revealMode={revealMode}
              mistingActive={mistingActive}
              foliageFreshness={foliageFreshness}
              onSelectEntity={(id) => handleSelectEntity(id, false)}
            />
          )}

          {/* Contrôles orbitaux / zoom accessibles */}
          {useWebGL ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-earth-ink">
                Glisse à 360° autour des 4 parois ou par-dessus · Molette / pincement pour zoomer ·
                Clique sur un phasme pour ouvrir sa fiche.
              </p>
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Rotation et zoom du terrarium 3D"
              >
                <button
                  type="button"
                  aria-label="Tourner le terrarium vers la gauche"
                  onClick={() =>
                    setOrbitCommand((c) => ({ seq: (c?.seq ?? 0) + 1, dAzimuth: -0.4, dPolar: 0 }))
                  }
                  className="min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-2.5 text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  ↶
                </button>
                <button
                  type="button"
                  aria-label="Tourner le terrarium vers la droite"
                  onClick={() =>
                    setOrbitCommand((c) => ({ seq: (c?.seq ?? 0) + 1, dAzimuth: 0.4, dPolar: 0 }))
                  }
                  className="min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-2.5 text-sm font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  ↷
                </button>
                <button
                  type="button"
                  aria-label="Zoomer dans le terrarium"
                  onClick={() => setZoomCommand((c) => ({ seq: (c?.seq ?? 0) + 1, factor: 0.82 }))}
                  className="min-h-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-3 text-xs font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  Zoom +
                </button>
                <button
                  type="button"
                  aria-label="Dézoomer le terrarium"
                  onClick={() => setZoomCommand((c) => ({ seq: (c?.seq ?? 0) + 1, factor: 1.22 }))}
                  className="min-h-[var(--target-min)] rounded-xl border border-border-warm bg-paper px-3 text-xs font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  Zoom −
                </button>
              </div>
            </div>
          ) : null}

          {/* Accès rapide aux habitants & éléments (mode Observation libre) ou tableau de repérage (Défi) */}
          {mode === 'observation' ? (
            <Card as="div" tone="paper" className="space-y-2.5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                Habitants & éléments du terrarium (clic pour zoomer et écouter)
              </p>
              <div className="flex flex-wrap gap-2">
                {TERRARIUM_ENTITIES.map((entity) => {
                  const active = selectedEntityId === entity.id;
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectEntity(entity.id, true)}
                      className={`min-h-[var(--target-min)] rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-forest bg-forest text-paper'
                          : 'border-border-warm bg-beige text-forest hover:bg-sage-tint'
                      }`}
                    >
                      {entity.name}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : (
            <Card as="div" tone="sage" className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-forest-deep">
                  Défi camouflage : {spottedIds.length} / {requiredSpots} stades repérés
                </p>
                {!allSpotted ? (
                  <Button variant="secondary" size="md" onClick={handleGiveCamouflageHint}>
                    Un indice doux
                  </Button>
                ) : null}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TERRARIUM_INSECT_IDS.map((id) => {
                  const entity = getTerrariumEntity(id);
                  const found = spottedIds.includes(id);
                  return (
                    <div
                      key={id}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold ${
                        found
                          ? 'border-forest bg-paper text-forest-deep'
                          : 'border-sage bg-paper/70 text-earth-ink'
                      }`}
                    >
                      {found ? `✓ ${entity.name}` : `• ${entity.name}`}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </section>

        {/* Colonne droite : Soins écologiques, Cycle du vivant & Fiche d'observation */}
        <aside className="lg:col-span-5 space-y-4" aria-label="Soins et fiches du terrarium">
          {/* Validation bienveillante du Défi */}
          {challengeDone ? (
            <Card tone="sage" className="space-y-2.5 border-2 border-forest">
              <div className="flex items-center gap-2 text-forest-deep font-display text-lg font-semibold">
                <CheckIcon className="w-5 h-5" />
                <span>Défi camouflage & Soigneur réussi !</span>
              </div>
              <p className="text-sm text-forest-deep leading-relaxed">
                {pickForLevel(TERRARIUM_CARE_SPEECH.challengeComplete, level)}
              </p>
              <Button variant="primary" size="md" onClick={() => handleSelectMode('challenge')}>
                Rejouer le défi
              </Button>
            </Card>
          ) : null}

          {/* Panneau de simulation écologique & soins */}
          <Card as="section" tone="paper" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-forest">
                Soins quotidiens du terrarium
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  careBalanced
                    ? 'bg-sage-soft text-forest-deep'
                    : 'bg-beige text-earth-ink border border-border-warm'
                }`}
              >
                {careBalanced ? 'Équilibre parfait' : 'À ajuster doucement'}
              </span>
            </div>

            {/* 1. Hygrométrie + Brumisateur */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-forest">Hygrométrie (humidité douce)</span>
                <span className="font-bold text-forest-deep">
                  {humidity} % {humidityOk ? '· Idéale' : '· Un peu sec'}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-beige border border-border-warm">
                <div
                  className="h-full rounded-full bg-[#4c8a72] transition-all duration-500"
                  style={{ width: `${Math.min(100, humidity)}%` }}
                />
              </div>
              <Button
                variant="secondary"
                size="md"
                onClick={handleMist}
                className="w-full justify-center"
              >
                Brumiser les feuilles (gouttelettes)
              </Button>
            </div>

            {/* 2. Feuillage frais de ronce */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-forest">Feuillage frais de ronce</span>
                <span className="font-bold text-forest-deep">
                  {foliageFreshness} % {foliageOk ? '· Frais' : '· Grignoté'}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-beige border border-border-warm">
                <div
                  className="h-full rounded-full bg-forest transition-all duration-500"
                  style={{ width: `${Math.min(100, foliageFreshness)}%` }}
                />
              </div>
              <Button
                variant="secondary"
                size="md"
                onClick={handleRefreshFoliage}
                className="w-full justify-center"
              >
                Remplacer par des rameaux frais
              </Button>
            </div>

            {/* 3. Température */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-warm bg-beige/60 px-3 py-2">
              <div>
                <p className="text-xs font-semibold text-forest">Température ambiante</p>
                <p className="text-sm font-bold text-forest-deep">
                  {temperature} °C · {tempOk ? 'Douceur tropicale (22–26 °C)' : 'Hors zone douce'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Baisser la température d’un degré"
                  onClick={() => handleAdjustTemp(-1)}
                  className="min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border border-border-warm bg-paper text-base font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label="Augmenter la température d’un degré"
                  onClick={() => handleAdjustTemp(1)}
                  className="min-h-[var(--target-min)] min-w-[var(--target-min)] rounded-xl border border-border-warm bg-paper text-base font-bold text-forest hover:bg-sage-soft cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* 4. Cycle du vivant */}
            <div className="space-y-2 pt-1 border-t border-border-warm">
              <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                Cycle du vivant dans le terrarium
              </p>
              <div
                className="grid grid-cols-2 gap-1.5"
                role="group"
                aria-label="Choisir une étape du cycle du vivant"
              >
                {TERRARIUM_LIFECYCLE_PHASES.map((phase) => {
                  const active = lifecyclePhase === phase.id;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectLifecycle(phase.id)}
                      className={`min-h-[var(--target-min)] rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-forest bg-forest text-paper'
                          : 'border-border-warm bg-paper text-forest hover:bg-sage-tint'
                      }`}
                    >
                      {phase.shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-forest-deep leading-relaxed">{activePhaseNarration}</p>
            </div>
          </Card>

          {/* Fiche naturaliste de l'élément / habitant sélectionné */}
          <Card as="section" tone="sage" className="space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
                Fiche naturaliste · {selectedEntity.stageLabel}
              </p>
              <h2 className="font-display text-xl font-semibold text-forest-deep">
                {selectedEntity.name}
              </h2>
              {selectedEntity.scientificName ? (
                <p className="text-xs italic text-earth-ink">{selectedEntity.scientificName}</p>
              ) : null}
            </div>

            <div className="rounded-xl border border-border-warm bg-paper p-3.5 space-y-2">
              <p className="text-sm text-forest leading-relaxed">{selectedBehavior}</p>
              <p className="text-xs text-earth-ink leading-relaxed">{selectedFact}</p>
              <ListenButton
                text={`${selectedEntity.name}. ${selectedBehavior} ${selectedFact}`}
                segments={[selectedEntity.name, selectedBehavior, selectedFact]}
              />
            </div>

            {/* Retour vocal / narration en direct */}
            <div
              aria-live="polite"
              className="rounded-xl border border-sage bg-paper/85 px-3 py-2.5 space-y-2"
            >
              <p className="text-xs font-semibold text-forest-deep leading-relaxed">
                {statusFeedback}
              </p>
              <ListenButton
                text={statusFeedback}
                segments={statusSegments ?? [statusFeedback]}
                label="Réécouter"
              />
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
