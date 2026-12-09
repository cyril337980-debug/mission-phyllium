/**
 * Générateur pseudo-aléatoire léger (mulberry32) pour les tirages variés et reproductibles en test.
 */
export function createRng(seed?: number): () => number {
  if (seed === undefined) {
    return () => Math.random();
  }
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mélange un tableau sans modifier l'original (Fisher-Yates).
 */
export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Sélectionne un sous-ensemble aléatoire de `count` éléments sans doublon.
 */
export function pickRandomSubset<T>(
  items: readonly T[],
  count: number,
  rng: () => number = Math.random,
): T[] {
  if (count >= items.length) {
    return shuffleArray(items, rng);
  }
  return shuffleArray(items, rng).slice(0, Math.max(0, count));
}
