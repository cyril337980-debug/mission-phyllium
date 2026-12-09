import { useState } from 'react';
import { SETTINGS_LABELS } from '@/content/config/settings';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { useFullscreen } from '@/core/display/useFullscreen';
import {
  isCacheApiAvailable,
  prefetchAllAudioClips,
  type OfflineAudioProgress,
} from '@/core/speech/offlineAudioCache';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Dialog } from '@/design-system/components/Dialog';
import { DownloadIcon, ExpandIcon, SpeakerIcon } from '@/design-system/components/Icons';
import { LevelPicker } from '@/design-system/components/LevelPicker';
import type { PwaState } from '../pwa/usePwa';

export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  pwa: PwaState;
}

interface ToggleRowProps {
  id: string;
  label: string;
  help: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ id, label, help, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <label htmlFor={id} className="cursor-pointer flex-1">
        <span className="block text-sm sm:text-base font-semibold text-forest">{label}</span>
        <span className="block text-xs sm:text-sm text-earth-ink">{help}</span>
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex min-h-[var(--target-min)] min-w-[68px] shrink-0 items-center rounded-full border p-1 transition-colors cursor-pointer ${
          checked ? 'bg-forest border-forest' : 'bg-sage-soft border-earth/40'
        }`}
      >
        <span className="sr-only">{checked ? 'Activé' : 'Désactivé'}</span>
        <span
          className={`inline-block h-7 w-7 rounded-full bg-paper shadow-sm transition-transform ${
            checked ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsDialog({ open, onClose, pwa }: SettingsDialogProps) {
  const level = useAppStore((s) => s.level);
  const settings = useAppStore((s) => s.settings);
  const setLevel = useAppStore((s) => s.setLevel);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetAllData = useAppStore((s) => s.resetAllData);

  const { supported: speechSupported, speaking, currentAudioId, voices, speak, stop } = useSpeech();
  const fullscreen = useFullscreen();
  const [confirmReset, setConfirmReset] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [offlineProgress, setOfflineProgress] = useState<OfflineAudioProgress | null>(null);
  const cacheApiAvailable = isCacheApiAvailable();

  const recommendedAutoVoice = voices[0] ?? null;
  const isTestingVoice = speaking && currentAudioId === 'settings-voice-test';

  const handlePrefetchAudio = async () => {
    if (offlineStatus === 'loading') return;
    setOfflineStatus('loading');
    const result = await prefetchAllAudioClips((p) => {
      setOfflineProgress(p);
    });
    setOfflineProgress(result);
    setOfflineStatus('done');
  };

  const handleClose = () => {
    setConfirmReset(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={SETTINGS_LABELS.title}
      subtitle={SETTINGS_LABELS.subtitle}
    >
      <div className="space-y-6">
        {/* Niveau */}
        <section>
          <h3 className="font-display text-base sm:text-lg font-semibold text-forest mb-2">
            {SETTINGS_LABELS.levelSection}
          </h3>
          <LevelPicker
            variant="compact"
            value={level}
            onChange={(next) => {
              setLevel(next);
              if (settings.soundEffects) ambientAudio.playSoftTap();
            }}
          />
        </section>

        {/* Ambiance & Voix */}
        <section className="pt-4 border-t border-earth/25">
          <h3 className="font-display text-base sm:text-lg font-semibold text-forest mb-1">
            {SETTINGS_LABELS.audioSection}
          </h3>
          <div className="divide-y divide-earth/15">
            <ToggleRow
              id="toggle-ambient"
              label={SETTINGS_LABELS.ambientSoundLabel}
              help={SETTINGS_LABELS.ambientSoundHelp}
              checked={settings.ambientSound}
              onChange={(next) => {
                updateSettings({ ambientSound: next });
                if (next) ambientAudio.startAmbient();
                else ambientAudio.stopAmbient();
              }}
            />
            <ToggleRow
              id="toggle-sfx"
              label={SETTINGS_LABELS.soundEffectsLabel}
              help={SETTINGS_LABELS.soundEffectsHelp}
              checked={settings.soundEffects}
              onChange={(next) => {
                updateSettings({ soundEffects: next });
                if (next) ambientAudio.playSoftChime();
              }}
            />
            <ToggleRow
              id="toggle-voice"
              label={SETTINGS_LABELS.voiceEnabledLabel}
              help={SETTINGS_LABELS.voiceEnabledHelp}
              checked={settings.voiceEnabled}
              onChange={(next) => updateSettings({ voiceEnabled: next })}
            />
            <ToggleRow
              id="toggle-autoread"
              label={SETTINGS_LABELS.autoReadLabel}
              help={SETTINGS_LABELS.autoReadHelp}
              checked={settings.autoRead}
              onChange={(next) => updateSettings({ autoRead: next })}
            />
          </div>

          <div className="mt-3 rounded-xl bg-sage-tint p-3.5 border border-sage/60 space-y-3">
            <p className="text-xs sm:text-sm font-medium text-forest">
              {SETTINGS_LABELS.voiceLocalFilesNote}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant={isTestingVoice ? 'blush' : 'primary'}
                disabled={!settings.voiceEnabled}
                icon={<SpeakerIcon className="w-4 h-4" />}
                onClick={() => {
                  if (isTestingVoice) {
                    stop();
                  } else {
                    speak(SETTINGS_LABELS.voiceTestSample, {
                      audioId: 'settings-voice-test',
                    });
                  }
                }}
              >
                {isTestingVoice
                  ? SETTINGS_LABELS.voiceTestStopButton
                  : SETTINGS_LABELS.voiceBuiltinTestButton}
              </Button>
            </div>

            {speechSupported && voices.length > 0 ? (
              <div className="pt-2 border-t border-sage/40 space-y-2">
                <label
                  htmlFor="select-fr-voice"
                  className="block text-xs sm:text-sm font-semibold text-forest"
                >
                  {SETTINGS_LABELS.voicePickerLabel}
                </label>
                <select
                  id="select-fr-voice"
                  value={settings.voiceUri ?? ''}
                  onChange={(e) => updateSettings({ voiceUri: e.target.value || null })}
                  className="w-full min-h-[var(--target-min)] rounded-xl border border-sage bg-paper px-3 py-2 text-sm text-forest"
                >
                  <option value="">{SETTINGS_LABELS.voicePickerAuto}</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.recommended ? '★ ' : ''}
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {!settings.voiceUri && recommendedAutoVoice ? (
                    <p className="text-xs text-earth-ink">
                      {SETTINGS_LABELS.voiceAutoSelectedPrefix}{' '}
                      <strong className="text-forest">{recommendedAutoVoice.name}</strong>
                    </p>
                  ) : (
                    <span />
                  )}
                  <Button
                    variant="secondary"
                    disabled={!settings.voiceEnabled || !speechSupported}
                    icon={<SpeakerIcon className="w-4 h-4" />}
                    onClick={() => {
                      if (isTestingVoice) {
                        stop();
                      } else {
                        speak(SETTINGS_LABELS.voiceTestSample, {
                          audioId: 'settings-voice-test',
                          forceSynthesis: true,
                        });
                      }
                    }}
                  >
                    {SETTINGS_LABELS.voiceTestButton}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-earth-ink">{SETTINGS_LABELS.voiceUnavailableNote}</p>
            )}
          </div>
        </section>

        {/* Affichage / Mode Classe / TNI */}
        <section className="pt-4 border-t border-earth/25">
          <h3 className="font-display text-base sm:text-lg font-semibold text-forest mb-1">
            {SETTINGS_LABELS.displaySection}
          </h3>
          <div className="divide-y divide-earth/15">
            <ToggleRow
              id="toggle-class-mode"
              label={SETTINGS_LABELS.classModeLabel}
              help={SETTINGS_LABELS.classModeHelp}
              checked={settings.classMode}
              onChange={(next) => updateSettings({ classMode: next })}
            />
            <ToggleRow
              id="toggle-reduced-motion"
              label={SETTINGS_LABELS.reducedMotionLabel}
              help={SETTINGS_LABELS.reducedMotionHelp}
              checked={settings.reducedMotion}
              onChange={(next) => updateSettings({ reducedMotion: next })}
            />
          </div>

          {fullscreen.supported ? (
            <div className="mt-3">
              <Button
                variant="secondary"
                icon={<ExpandIcon className="w-4 h-4" />}
                onClick={() => void fullscreen.toggle()}
              >
                {fullscreen.active
                  ? SETTINGS_LABELS.fullscreenExit
                  : SETTINGS_LABELS.fullscreenEnter}
              </Button>
            </div>
          ) : null}
        </section>

        {/* Hors-ligne & Installation */}
        <section className="pt-4 border-t border-earth/25 space-y-2.5">
          <h3 className="font-display text-base sm:text-lg font-semibold text-forest">
            {SETTINGS_LABELS.pwaSection}
          </h3>
          {pwa.canInstall ? (
            <Button
              variant="primary"
              icon={<DownloadIcon className="w-4 h-4" />}
              onClick={() => void pwa.installApp()}
            >
              {SETTINGS_LABELS.installButton}
            </Button>
          ) : null}
          <p className="text-xs sm:text-sm text-earth-ink">{SETTINGS_LABELS.installHelpWindows}</p>
          <p className="text-xs sm:text-sm text-earth-ink">{SETTINGS_LABELS.installHelpMobile}</p>

          {cacheApiAvailable ? (
            <div className="pt-2 border-t border-earth/15 space-y-2">
              <p className="text-xs text-earth-ink">{SETTINGS_LABELS.offlineAudioProgressNote}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  disabled={offlineStatus === 'loading'}
                  icon={<DownloadIcon className="w-4 h-4" />}
                  onClick={() => void handlePrefetchAudio()}
                >
                  {offlineStatus === 'loading' && offlineProgress
                    ? `Téléchargement (${offlineProgress.done} / ${offlineProgress.total})…`
                    : offlineStatus === 'done'
                      ? SETTINGS_LABELS.offlineAudioDone
                      : SETTINGS_LABELS.offlineAudioButton}
                </Button>
                {offlineStatus === 'done' && offlineProgress ? (
                  <span className="text-xs font-semibold text-forest">
                    {offlineProgress.done} / {offlineProgress.total} clips prêts
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>

        {/* Confidentialité & réinitialisation */}
        <section className="pt-4 border-t border-earth/25 space-y-3">
          <h3 className="font-display text-base sm:text-lg font-semibold text-forest">
            {SETTINGS_LABELS.privacySection}
          </h3>

          {!confirmReset ? (
            <Button variant="blush" onClick={() => setConfirmReset(true)}>
              {SETTINGS_LABELS.resetButton}
            </Button>
          ) : (
            <div className="rounded-xl border border-earth/40 bg-blush-soft p-3.5 space-y-3">
              <p className="text-sm font-semibold text-forest-deep">
                {SETTINGS_LABELS.resetConfirmPrompt}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  onClick={() => {
                    ambientAudio.stopAmbient();
                    resetAllData();
                    setConfirmReset(false);
                  }}
                >
                  {SETTINGS_LABELS.resetConfirmYes}
                </Button>
                <Button variant="secondary" onClick={() => setConfirmReset(false)}>
                  {SETTINGS_LABELS.resetConfirmCancel}
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </Dialog>
  );
}
