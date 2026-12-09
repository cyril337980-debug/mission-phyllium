import { describe, expect, it, vi } from 'vitest';
import {
  createSpeechService,
  type AudioElementLike,
  type SpeechSynthesisLike,
} from './speechService';

function fakeVoice(name: string, lang: string, localService = true): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    voiceURI: `${name}-${lang}`,
    default: false,
  } as SpeechSynthesisVoice;
}

describe('speechService', () => {
  it('classe les voix naturelles et Google devant les anciennes voix compactes robotiques', () => {
    let voices = [
      fakeVoice('English US', 'en-US', true),
      fakeVoice('Microsoft Hortense - French (France)', 'fr-FR', true),
      fakeVoice('Amélie Canada', 'fr-CA', true),
      fakeVoice('Google français', 'fr-FR', false),
      fakeVoice('Microsoft Denise Online (Natural) - French (France)', 'fr-FR', false),
    ];
    const listeners: Record<string, () => void> = {};
    const spoken: SpeechSynthesisUtterance[] = [];

    const mockSynth: SpeechSynthesisLike = {
      getVoices: () => voices,
      speak: vi.fn((u) => {
        spoken.push(u);
      }),
      cancel: vi.fn(),
      addEventListener: (type, cb) => {
        listeners[type] = cb;
      },
      removeEventListener: vi.fn(),
    };

    const service = createSpeechService({ synth: mockSynth });
    expect(service.isSupported()).toBe(true);

    const frenchList = service.listFrenchVoices();
    expect(frenchList[0]?.name).toContain('Denise');
    expect(frenchList[0]?.recommended).toBe(true);
    expect(frenchList[1]?.name).toBe('Google français');
    expect(frenchList[frenchList.length - 1]?.name).toContain('Hortense');

    service.speak('Bonjour Mimo');
    expect(spoken).toHaveLength(1);
    expect(spoken[0]?.voice?.name).toContain('Denise');
    expect(spoken[0]?.pitch).toBe(1.0);
    expect(spoken[0]?.rate).toBeCloseTo(0.95, 2);

    // Fin de lecture normale
    spoken[0]?.onend?.(new Event('end') as SpeechSynthesisEvent);
    expect(service.getSnapshot().speaking).toBe(false);

    // Mise à jour dynamique via voiceschanged
    voices = [...voices, fakeVoice('Microsoft Eloise Online (Natural)', 'fr-FR', false)];
    listeners['voiceschanged']?.();
    expect(service.listFrenchVoices()).toHaveLength(5);

    service.dispose();
  });

  it('joue en priorité un fichier audio local et bascule sur speechSynthesis s’il échoue', async () => {
    const spoken: SpeechSynthesisUtterance[] = [];
    const mockSynth: SpeechSynthesisLike = {
      getVoices: () => [fakeVoice('Denise Natural', 'fr-FR', true)],
      speak: vi.fn((u) => {
        spoken.push(u);
      }),
      cancel: vi.fn(),
    };

    const createdAudios: Array<{ src: string; el: AudioElementLike }> = [];
    let shouldRejectPlay = false;

    const service = createSpeechService({
      synth: mockSynth,
      createAudio: (src) => {
        const el: AudioElementLike = {
          src,
          preload: 'auto',
          onended: null,
          onerror: null,
          currentTime: 0,
          pause: vi.fn(),
          play: () => (shouldRejectPlay ? Promise.reject(new Error('404')) : Promise.resolve()),
        };
        createdAudios.push({ src, el });
        return el;
      },
    });

    // 1. Cas nominal : fichier audio présent -> joué sans appeler speechSynthesis
    const ok = service.speak('Coucou Mimo', {
      audioId: 'mimo-accueil-1',
      audioFile: 'mimo-accueil-1.mp3',
    });
    expect(ok).toBe(true);
    expect(createdAudios[0]?.src).toBe('./media/audio/mimo-accueil-1.mp3');
    expect(service.getSnapshot().source).toBe('audio-file');
    expect(spoken).toHaveLength(0);
    createdAudios[0]?.el.onended?.();
    expect(service.getSnapshot().speaking).toBe(false);

    // 2. Cas erreur audio -> bascule automatique vers la synthèse vocale
    shouldRejectPlay = true;
    service.speak('Coucou de secours', {
      audioId: 'mimo-accueil-2',
      audioFile: 'absent.mp3',
    });
    await vi.waitFor(() => {
      expect(spoken).toHaveLength(1);
    });
    expect(service.getSnapshot().source).toBe('speech-synthesis');
    expect(spoken[0]?.text).toBe('Coucou de secours');

    service.dispose();
  });

  it('bascule vers une voix locale si une voix en ligne échoue hors-ligne', () => {
    const spoken: SpeechSynthesisUtterance[] = [];
    const mockSynth: SpeechSynthesisLike = {
      getVoices: () => [
        fakeVoice('Microsoft Denise Online (Natural)', 'fr-FR', false),
        fakeVoice('Amélie', 'fr-CA', true),
      ],
      speak: vi.fn((u) => {
        spoken.push(u);
      }),
      cancel: vi.fn(),
    };

    const service = createSpeechService({ synth: mockSynth });
    service.speak('Test hors-ligne');
    expect(spoken).toHaveLength(1);
    expect(spoken[0]?.voice?.localService).toBe(false);

    // Simulation d'une erreur réseau sur la voix online
    spoken[0]?.onerror?.(new Event('error') as SpeechSynthesisErrorEvent);
    expect(spoken).toHaveLength(2);
    expect(spoken[1]?.voice?.name).toBe('Amélie');
    expect(spoken[1]?.voice?.localService).toBe(true);

    service.dispose();
  });

  it('ne lève aucune erreur lorsque speechSynthesis est absent', () => {
    const service = createSpeechService({ synth: null });
    expect(service.isSupported()).toBe(false);
    expect(service.listFrenchVoices()).toEqual([]);
    expect(service.speak('Test')).toBe(false);
    expect(() => service.stop()).not.toThrow();
  });

  it('enchaîne proprement plusieurs fichiers MP3 en file séquentielle et stoppe net sur stop()', async () => {
    const spoken: SpeechSynthesisUtterance[] = [];
    const onEnd = vi.fn();
    const played: Array<{ src: string; el: AudioElementLike }> = [];

    const service = createSpeechService({
      synth: {
        getVoices: () => [fakeVoice('Hortense', 'fr-FR', true)],
        speak: vi.fn((u) => spoken.push(u)),
        cancel: vi.fn(),
      },
      createAudio: (src) => {
        const el: AudioElementLike = {
          src,
          preload: 'auto',
          onended: null,
          onerror: null,
          currentTime: 0,
          pause: vi.fn(),
          play: () => Promise.resolve(),
        };
        played.push({ src, el });
        return el;
      },
    });

    service.speak('Segment un Segment deux Segment trois', {
      audioFiles: ['a.mp3', 'b.mp3', 'c.mp3'],
      allowSynthesisFallback: false,
      onEnd,
    });

    expect(played.map((p) => p.src)).toEqual(['./media/audio/a.mp3']);
    expect(service.getSnapshot().speaking).toBe(true);

    played[0]!.el.onended?.();
    expect(played.map((p) => p.src)).toEqual(['./media/audio/a.mp3', './media/audio/b.mp3']);
    expect(onEnd).not.toHaveBeenCalled();

    played[1]!.el.onended?.();
    expect(played.map((p) => p.src)).toEqual([
      './media/audio/a.mp3',
      './media/audio/b.mp3',
      './media/audio/c.mp3',
    ]);

    played[2]!.el.onended?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().speaking).toBe(false);
    expect(spoken).toHaveLength(0);

    // Vérifier l'arrêt immédiat au milieu d'une file
    service.speak('Deux clips', {
      audioFiles: ['x.mp3', 'y.mp3'],
      allowSynthesisFallback: false,
    });
    expect(played).toHaveLength(4);
    service.stop();
    expect(service.getSnapshot().speaking).toBe(false);
    played[3]!.el.onended?.();
    expect(played).toHaveLength(4);

    service.dispose();
  });

  it('ne bascule jamais vers speechSynthesis quand allowSynthesisFallback est false (NotAllowedError, AbortError ou file vide)', async () => {
    const spoken: SpeechSynthesisUtterance[] = [];
    let rejectKind: 'NotAllowedError' | 'AbortError' = 'NotAllowedError';

    const service = createSpeechService({
      synth: {
        getVoices: () => [fakeVoice('Hortense', 'fr-FR', true)],
        speak: vi.fn((u) => spoken.push(u)),
        cancel: vi.fn(),
      },
      createAudio: (src) => ({
        src,
        preload: 'auto',
        onended: null,
        onerror: null,
        currentTime: 0,
        pause: vi.fn(),
        play: () => {
          const err = new Error('bloqué');
          err.name = rejectKind;
          return Promise.reject(err);
        },
      }),
    });

    // 1. Liste vide avec fallback désactivé
    expect(service.speak('Texte sans fichier', { audioFiles: [], allowSynthesisFallback: false })).toBe(
      false,
    );
    expect(spoken).toHaveLength(0);

    // 2. NotAllowedError sur autoplay (même avec allowEmergencySynthesis: true)
    service.speak('Autoplay bloqué', {
      audioFiles: ['mimo-accueil-1.mp3'],
      allowSynthesisFallback: false,
      allowEmergencySynthesis: true,
    });
    await vi.waitFor(() => expect(service.getSnapshot().speaking).toBe(false));
    expect(spoken).toHaveLength(0);

    // 3. AbortError sur interruption rapide
    rejectKind = 'AbortError';
    service.speak('Interrompu', {
      audioFiles: ['mimo-accueil-1.mp3'],
      allowSynthesisFallback: false,
      allowEmergencySynthesis: true,
    });
    await vi.waitFor(() => expect(service.getSnapshot().speaking).toBe(false));
    expect(spoken).toHaveLength(0);

    service.dispose();
  });
});
