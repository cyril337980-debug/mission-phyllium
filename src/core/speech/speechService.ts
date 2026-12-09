export interface VoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
  recommended: boolean;
}

export interface SpeechSnapshot {
  supported: boolean;
  speaking: boolean;
  currentText: string | null;
  currentAudioId: string | null;
  source: 'audio-file' | 'speech-synthesis' | null;
  voices: readonly VoiceInfo[];
}

export interface SpeakOptions {
  /** Identifiant de l'entrée dans `audioRegistry.ts`. */
  audioId?: string;
  /** Nom du fichier audio local dans `public/media/audio/` (ex. `mimo-accueil-1.mp3`). */
  audioFile?: string | null;
  /** Segments textuels correspondant à une file séquentielle. */
  segments?: readonly string[];
  /** Liste ordonnée de fichiers MP3 locaux à enchaîner en lecture séquentielle. */
  audioFiles?: readonly string[];
  /** Autorise la synthèse vocale lorsqu'aucun MP3 n'est fourni (true par défaut en bas niveau ; false via useSpeech). */
  allowSynthesisFallback?: boolean;
  /** Autorise un secours d'urgence Web Speech uniquement si HTML5 Audio est bloqué/non décodable (jamais sur AbortError / NotAllowedError). */
  allowEmergencySynthesis?: boolean;
  /** URI d'une voix préférée ; si fournie, contourne la lecture fichier uniquement si `forceSynthesis` vaut true. */
  voiceUri?: string | null;
  /** Force le recours à la synthèse vocale (utile dans Réglages pour « Tester cette voix »). */
  forceSynthesis?: boolean;
  rate?: number;
  pitch?: number;
  onEnd?: () => void;
}

export interface SpeechSynthesisLike {
  getVoices: () => SpeechSynthesisVoice[];
  speak: (utterance: SpeechSynthesisUtterance) => void;
  cancel: () => void;
  addEventListener?: (type: 'voiceschanged', listener: () => void) => void;
  removeEventListener?: (type: 'voiceschanged', listener: () => void) => void;
}

export interface AudioElementLike {
  src: string;
  preload: string;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  play: () => Promise<void>;
  pause: () => void;
  currentTime: number;
}

const NEURAL_NAME_RE = /\b(natural|neural|wavenet|premium|enhanced)\b/i;
const GOOGLE_FR_RE = /\bgoogle\b/i;
const ONLINE_RE = /\bonline\b/i;
const NATURAL_PERSON_RE =
  /\b(denise|eloise|éloïse|vivienne|amélie|amelie|audrey|thomas|céleste|celeste|henri|brigitte|coralie|léa|lea|marie)\b/i;
const ROBOTIC_VOICE_RE = /\b(hortense|paul|espeak|pico|compact|festival|mbrola)\b/i;

function getDefaultSynth(): SpeechSynthesisLike | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  return window.speechSynthesis ?? null;
}

function defaultCreateAudio(src: string): AudioElementLike | null {
  if (typeof Audio === 'undefined') return null;
  const el = new Audio(src);
  el.preload = 'auto';
  return el as unknown as AudioElementLike;
}

export function isRecommendedFrenchVoice(name: string, lang: string): boolean {
  if (!lang.toLowerCase().startsWith('fr')) return false;
  if (NEURAL_NAME_RE.test(name) || GOOGLE_FR_RE.test(name) || ONLINE_RE.test(name)) {
    return true;
  }
  return NATURAL_PERSON_RE.test(name) && !ROBOTIC_VOICE_RE.test(name);
}

/**
 * Classe les voix françaises de la plus naturelle à la plus robotique :
 * 1. Voix neurales / naturelles (Natural, Neural, Wavenet, Enhanced, Premium)
 * 2. Voix Google français / Online / prénoms naturels récents (Denise, Eloise, Vivienne, Amélie, Audrey, Thomas…)
 * 3. Pénalité sur les anciennes voix compactes robotiques (Hortense, Paul, eSpeak, Pico…)
 */
export function scoreFrenchVoice(voice: Pick<VoiceInfo, 'name' | 'lang' | 'localService'>): number {
  const lang = voice.lang.toLowerCase();
  let score = 0;
  if (lang === 'fr-fr' || lang === 'fr_fr') score += 100;
  else if (lang.startsWith('fr')) score += 65;
  else return -1;

  const isNeural = NEURAL_NAME_RE.test(voice.name);
  const isGoogle = GOOGLE_FR_RE.test(voice.name);
  const isOnline = ONLINE_RE.test(voice.name);
  const isNaturalPerson = NATURAL_PERSON_RE.test(voice.name);
  const isRobotic = ROBOTIC_VOICE_RE.test(voice.name) && !isNeural;

  if (isNeural) score += 120;
  if (isGoogle) score += 95;
  if (isOnline) score += 50;
  if (isNaturalPerson) score += 40;
  if (isRobotic) score -= 40;
  else if (voice.localService) score += 5;

  return score;
}

export function extractFrenchVoices(voices: readonly SpeechSynthesisVoice[]): VoiceInfo[] {
  return voices
    .map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: Boolean(v.localService),
      recommended: isRecommendedFrenchVoice(v.name, v.lang),
    }))
    .filter((v) => v.lang.toLowerCase().startsWith('fr'))
    .sort((a, b) => scoreFrenchVoice(b) - scoreFrenchVoice(a));
}

export interface SpeechServiceDependencies {
  synth?: SpeechSynthesisLike | null;
  createAudio?: (src: string) => AudioElementLike | null;
}

export function createSpeechService(depsOrSynth?: SpeechServiceDependencies | SpeechSynthesisLike | null) {
  const hasDepsObj =
    depsOrSynth !== null &&
    typeof depsOrSynth === 'object' &&
    ('synth' in depsOrSynth || 'createAudio' in depsOrSynth);

  let synth: SpeechSynthesisLike | null = hasDepsObj
    ? (depsOrSynth.synth !== undefined ? depsOrSynth.synth : getDefaultSynth())
    : depsOrSynth !== undefined
      ? (depsOrSynth as SpeechSynthesisLike | null)
      : getDefaultSynth();

  const createAudio: (src: string) => AudioElementLike | null =
    hasDepsObj && depsOrSynth.createAudio ? depsOrSynth.createAudio : defaultCreateAudio;

  let rawVoices: SpeechSynthesisVoice[] = [];
  let unlocked = false;
  let listeners = new Set<() => void>();
  let currentCancelToken = 0;
  let activeAudio: AudioElementLike | null = null;

  let snapshot: SpeechSnapshot = {
    supported: synth !== null,
    speaking: false,
    currentText: null,
    currentAudioId: null,
    source: null,
    voices: [],
  };

  function refreshVoices() {
    if (!synth) {
      rawVoices = [];
      return;
    }
    try {
      rawVoices = synth.getVoices() ?? [];
    } catch {
      rawVoices = [];
    }
  }

  function updateSnapshot(partial: Partial<SpeechSnapshot>) {
    snapshot = { ...snapshot, ...partial };
    for (const listener of listeners) {
      listener();
    }
  }

  const handleVoicesChanged = () => {
    refreshVoices();
    updateSnapshot({ voices: extractFrenchVoices(rawVoices) });
  };

  function bindSynth(target: SpeechSynthesisLike | null) {
    synth = target;
    refreshVoices();
    snapshot = {
      supported: synth !== null,
      speaking: false,
      currentText: null,
      currentAudioId: null,
      source: null,
      voices: extractFrenchVoices(rawVoices),
    };
    if (synth?.addEventListener) {
      synth.addEventListener('voiceschanged', handleVoicesChanged);
    }
  }

  bindSynth(synth);

  function pickFrenchVoice(
    preferredUri?: string | null,
    options?: { localOnly?: boolean },
  ): SpeechSynthesisVoice | null {
    if (rawVoices.length === 0) refreshVoices();
    const french = rawVoices.filter(
      (v) =>
        v.lang.toLowerCase().startsWith('fr') &&
        (!options?.localOnly || Boolean(v.localService)),
    );
    if (french.length === 0) return null;

    if (preferredUri && !options?.localOnly) {
      const exact = french.find((v) => v.voiceURI === preferredUri);
      if (exact) return exact;
    }

    const sorted = [...french].sort(
      (a, b) =>
        scoreFrenchVoice({
          name: b.name,
          lang: b.lang,
          localService: Boolean(b.localService),
        }) -
        scoreFrenchVoice({
          name: a.name,
          lang: a.lang,
          localService: Boolean(a.localService),
        }),
    );
    return sorted[0] ?? null;
  }

  function cleanupAudioElement() {
    if (!activeAudio) return;
    const el = activeAudio;
    activeAudio = null;
    el.onended = null;
    el.onerror = null;
    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // Ignoré
    }
  }

  function stop() {
    currentCancelToken += 1;
    cleanupAudioElement();
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Ignoré sur certains navigateurs embarqués
      }
    }
    if (snapshot.speaking || snapshot.currentText !== null || snapshot.currentAudioId !== null) {
      updateSnapshot({
        speaking: false,
        currentText: null,
        currentAudioId: null,
        source: null,
      });
    }
  }

  function speakWithSynthesis(
    trimmed: string,
    token: number,
    options: SpeakOptions,
    allowLocalFallback = true,
  ): boolean {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      updateSnapshot({ speaking: false, currentText: null, currentAudioId: null, source: null });
      return false;
    }

    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'fr-FR';
    // Paramètres naturels, sans déformation artificielle
    utterance.rate = options.rate ?? 0.95;
    utterance.pitch = options.pitch ?? 1.0;

    const chosenVoice = pickFrenchVoice(options.voiceUri, {
      localOnly: !allowLocalFallback,
    });
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang || 'fr-FR';
    }

    const finish = () => {
      if (token !== currentCancelToken) return;
      updateSnapshot({
        speaking: false,
        currentText: null,
        currentAudioId: null,
        source: null,
      });
      options.onEnd?.();
    };

    utterance.onend = finish;
    utterance.onerror = () => {
      if (token !== currentCancelToken) return;
      // Si une voix en ligne échoue (ex. mode hors-ligne), bascule vers la meilleure voix locale fr
      if (allowLocalFallback && chosenVoice && !chosenVoice.localService) {
        const localVoice = pickFrenchVoice(null, { localOnly: true });
        if (localVoice) {
          speakWithSynthesis(trimmed, token, { ...options, voiceUri: localVoice.voiceURI }, false);
          return;
        }
      }
      finish();
    };

    updateSnapshot({
      speaking: true,
      currentText: trimmed,
      currentAudioId: options.audioId ?? null,
      source: 'speech-synthesis',
    });

    try {
      synth.speak(utterance);
      return true;
    } catch {
      if (token === currentCancelToken) {
        updateSnapshot({ speaking: false, currentText: null, currentAudioId: null, source: null });
      }
      return false;
    }
  }

  function playAudioQueue(
    files: readonly string[],
    trimmed: string,
    token: number,
    options: SpeakOptions,
  ): boolean {
    updateSnapshot({
      speaking: true,
      currentText: trimmed,
      currentAudioId: options.audioId ?? null,
      source: 'audio-file',
    });

    const playIndex = (idx: number) => {
      if (token !== currentCancelToken) return;
      if (idx >= files.length) {
        cleanupAudioElement();
        updateSnapshot({
          speaking: false,
          currentText: null,
          currentAudioId: null,
          source: null,
        });
        options.onEnd?.();
        return;
      }

      const src = `./media/audio/${files[idx]}`;
      const audio = createAudio(src);
      if (!audio) {
        if (options.allowSynthesisFallback !== false || options.allowEmergencySynthesis) {
          speakWithSynthesis(trimmed, token, options, true);
        } else {
          updateSnapshot({ speaking: false, currentText: null, currentAudioId: null, source: null });
        }
        return;
      }

      activeAudio = audio;
      let settled = false;

      const handleAudioError = (err?: unknown) => {
        if (token !== currentCancelToken || settled) return;
        settled = true;
        cleanupAudioElement();
        const errName =
          typeof err === 'object' && err !== null && 'name' in err
            ? String((err as { name?: unknown }).name)
            : '';
        // Jamais de bascule robotique sur annulation ou refus d'autoplay navigateur
        if (errName === 'AbortError' || errName === 'NotAllowedError') {
          updateSnapshot({ speaking: false, currentText: null, currentAudioId: null, source: null });
          return;
        }
        if (options.allowSynthesisFallback !== false || options.allowEmergencySynthesis) {
          speakWithSynthesis(trimmed, token, options, true);
        } else {
          updateSnapshot({ speaking: false, currentText: null, currentAudioId: null, source: null });
        }
      };

      audio.onended = () => {
        if (token !== currentCancelToken || settled) return;
        settled = true;
        cleanupAudioElement();
        playIndex(idx + 1);
      };

      audio.onerror = () => handleAudioError();

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => handleAudioError(err));
        }
      } catch (err) {
        handleAudioError(err);
      }
    };

    playIndex(0);
    return snapshot.speaking;
  }

  function speak(text: string, options: SpeakOptions = {}): boolean {
    const trimmed = text.trim();
    if (!trimmed) return false;

    stop();
    const token = currentCancelToken;

    const files =
      options.audioFiles && options.audioFiles.length > 0
        ? options.audioFiles
        : options.audioFile
          ? [options.audioFile]
          : [];

    // 1. Priorité absolue aux fichiers MP3 locaux (un seul clip ou file séquentielle)
    if (files.length > 0 && !options.forceSynthesis) {
      return playAudioQueue(files, trimmed, token, options);
    }

    // 2. Bloquer toute bascule silencieuse si allowSynthesisFallback vaut false
    if (options.allowSynthesisFallback === false && !options.forceSynthesis) {
      return false;
    }

    // 3. Synthèse vocale (test manuel dans Réglages ou appel bas niveau explicite)
    return speakWithSynthesis(trimmed, token, options, true);
  }

  function unlockAudioOnGesture() {
    if (unlocked || !synth || typeof SpeechSynthesisUtterance === 'undefined') return;
    unlocked = true;
    if (snapshot.speaking) return;
    try {
      const silent = new SpeechSynthesisUtterance(' ');
      silent.volume = 0;
      silent.lang = 'fr-FR';
      synth.speak(silent);
      synth.cancel();
    } catch {
      // Ignoré
    }
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function getSnapshot(): SpeechSnapshot {
    return snapshot;
  }

  function dispose() {
    stop();
    if (synth?.removeEventListener) {
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
    }
    listeners = new Set();
  }

  return {
    isSupported: () => synth !== null,
    listFrenchVoices: () => snapshot.voices,
    pickFrenchVoice,
    speak,
    stop,
    unlockAudioOnGesture,
    subscribe,
    getSnapshot,
    dispose,
    /** Réservé aux tests : remplace la synthèse vocale et recharge les voix. */
    _setBackendForTest(next: SpeechSynthesisLike | null) {
      if (synth?.removeEventListener) {
        synth.removeEventListener('voiceschanged', handleVoicesChanged);
      }
      bindSynth(next);
      for (const listener of listeners) listener();
    },
  };
}

export const speechService = createSpeechService();
