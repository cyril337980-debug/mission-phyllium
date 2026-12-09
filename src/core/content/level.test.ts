import { describe, expect, it } from 'vitest';
import { isLevel, pickForLevel } from './level';

describe('pickForLevel', () => {
  it('retourne directement une chaîne simple quel que soit le niveau', () => {
    expect(pickForLevel('Bonjour', 1)).toBe('Bonjour');
    expect(pickForLevel('Bonjour', 4)).toBe('Bonjour');
  });

  it('retourne la variante exacte quand elle existe', () => {
    const text = { 1: 'Niv 1', 2: 'Niv 2', 3: 'Niv 3', 4: 'Niv 4' };
    expect(pickForLevel(text, 3)).toBe('Niv 3');
  });

  it('se replie sur le niveau inférieur le plus proche puis sur le supérieur', () => {
    const partial = { 2: 'Simple', 4: 'Expert' };
    expect(pickForLevel(partial, 3)).toBe('Simple');
    expect(pickForLevel(partial, 1)).toBe('Simple');
    expect(pickForLevel(partial, 4)).toBe('Expert');
  });
});

describe('isLevel', () => {
  it('valide uniquement 1, 2, 3 et 4', () => {
    expect(isLevel(1)).toBe(true);
    expect(isLevel(4)).toBe(true);
    expect(isLevel(0)).toBe(false);
    expect(isLevel(5)).toBe(false);
    expect(isLevel('2')).toBe(false);
  });
});
