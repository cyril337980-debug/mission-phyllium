import { useCallback, useSyncExternalStore } from 'react';
import { AUDIO_REGISTRY, type AudioId } from '@/content/audioRegistry';
import { resolveAudioFiles } from '@/content/speechCatalog';
import { useAppStore } from '../storage/appStore';
import { speechService, type SpeakOptions } from './speechService';

export function useSpeech() {
  const snapshot = useSyncExternalStore(
    speechService.subscribe,
    speechService.getSnapshot,
    speechService.getSnapshot,
  );
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const voiceUri = useAppStore((s) => s.settings.voiceUri);

  const speak = useCallback(
    (text: string, options?: SpeakOptions) => {
      if (!voiceEnabled) return false;
      speechService.unlockAudioOnGesture();

      if (options?.forceSynthesis) {
        return speechService.speak(text, {
          voiceUri,
          ...options,
          forceSynthesis: true,
          allowSynthesisFallback: true,
        });
      }

      const audioFiles =
        options?.audioFiles ??
        (options?.audioFile
          ? [options.audioFile]
          : resolveAudioFiles(
              options?.segments && options.segments.length > 0 ? options.segments : [text],
              options?.audioId,
            ));

      if (audioFiles.length === 0) {
        if (import.meta.env.DEV) {
          console.warn('[useSpeech] Aucun fichier MP3 résolu pour :', options?.segments ?? text);
        }
        return false;
      }

      return speechService.speak(text, {
        voiceUri,
        ...options,
        audioFiles,
        allowSynthesisFallback: false,
        allowEmergencySynthesis: true,
      });
    },
    [voiceEnabled, voiceUri],
  );

  const speakById = useCallback(
    (audioId: AudioId, options?: Omit<SpeakOptions, 'audioId' | 'audioFile'>) => {
      const entry = AUDIO_REGISTRY[audioId];
      return speak(entry.text, {
        ...options,
        audioId,
        audioFile: entry.file,
      });
    },
    [speak],
  );

  const stop = useCallback(() => {
    speechService.stop();
  }, []);

  return {
    ...snapshot,
    voiceEnabled,
    voiceUri,
    speak,
    speakById,
    stop,
  };
}
