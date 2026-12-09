import { describe, expect, it } from 'vitest';
import { createRng, pickRandomSubset, shuffleArray } from './prng';

describe('prng', () => {
  it('produit une séquence reproductible à graine identique', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('mélange et sélectionne un sous-ensemble sans modifier le tableau d’origine', () => {
    const source = ['a', 'b', 'c', 'd', 'e'];
    const shuffled = shuffleArray(source, createRng(7));
    expect(source).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(shuffled).toHaveLength(5);
    expect([...shuffled].sort()).toEqual(source);

    const subset = pickRandomSubset(source, 3, createRng(7));
    expect(subset).toHaveLength(3);
    expect(new Set(subset).size).toBe(3);
  });
});
