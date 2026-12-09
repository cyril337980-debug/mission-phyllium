import type { AudioId } from '@/content/audioRegistry';
import { resolveAudioFiles } from '@/content/speechCatalog';
import { useSpeech } from '@/core/speech/useSpeech';
import { Button } from './Button';
import { SpeakerIcon, StopIcon } from './Icons';

export interface ListenButtonProps {
  text: string;
  segments?: readonly string[];
  audioId?: AudioId;
  label?: string;
  stopLabel?: string;
  className?: string;
}

/**
 * Bouton systématique d'écoute vocale `fr-FR`.
 * Lit le(s) fichier(s) MP3 locaux pré-générés correspondant à `audioId` ou aux `segments` textuels,
 * sans jamais basculer silencieusement vers une voix robotique du navigateur.
 */
export function ListenButton({
  text,
  segments,
  audioId,
  label = 'Écouter',
  stopLabel = 'Arrêter',
  className = '',
}: ListenButtonProps) {
  const {
    supported,
    speaking,
    currentText,
    currentAudioId,
    voiceEnabled,
    speak,
    stop,
  } = useSpeech();

  const hasLocalAudio =
    resolveAudioFiles(segments && segments.length > 0 ? segments : [text], audioId).length > 0;
  const isReadingThis =
    speaking && ((audioId && currentAudioId === audioId) || currentText === text.trim());

  const canPlay = voiceEnabled && (hasLocalAudio || supported);
  const title = !voiceEnabled
    ? 'La lecture vocale est désactivée dans les réglages'
    : !canPlay
      ? 'Lecture vocale non disponible sur ce navigateur'
      : isReadingThis
        ? stopLabel
        : `${label} à voix haute`;

  return (
    <Button
      variant={isReadingThis ? 'blush' : 'secondary'}
      icon={isReadingThis ? <StopIcon className="w-4 h-4" /> : <SpeakerIcon className="w-5 h-5" />}
      disabled={!canPlay}
      aria-pressed={isReadingThis}
      title={title}
      onClick={() => {
        if (isReadingThis) {
          stop();
        } else {
          speak(text, { audioId, segments });
        }
      }}
      className={className}
    >
      {isReadingThis ? stopLabel : label}
    </Button>
  );
}
