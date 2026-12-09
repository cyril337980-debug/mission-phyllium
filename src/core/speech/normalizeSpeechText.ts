/**
 * Normalisation canonique partagée entre le navigateur, le catalogue statique
 * (`speechCatalog.ts`) et le générateur MP3 hors-ligne (`scripts/generate-audio.mjs`).
 */
export function normalizeSpeechText(text: string): string {
  return text
    .replace(/\u00A0/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/[«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calcule un identifiant hexadécimal déterministe de 16 caractères (64 bits via deux
 * passes FNV-1a 32 bits avec graines distinctes) pour nommer les clips `clip-<hash>.mp3`.
 * Fonctionne sans module Node (`crypto`), identiquement dans Vite/navigateur et Node.
 */
export function computeSpeechHash(normalizedText: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x050c5d1f;
  for (let i = 0; i < normalizedText.length; i++) {
    const code = normalizedText.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (code + i) & 0xffff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

/**
 * Supprime le préfixe numérique d'étape (ex. « 1. L'œuf » -> « L'œuf »).
 */
export function stripStepPrefix(title: string): string {
  return title.replace(/^\d+\.\s*/, '').trim();
}
