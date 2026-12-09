import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { clearPersistedState, STORAGE_KEY } from '@/core/storage/versionedStorage';

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

if (typeof globalThis.SpeechSynthesisUtterance === 'undefined') {
  class MockUtterance {
    text: string;
    lang = 'fr-FR';
    rate = 1;
    pitch = 1;
    volume = 1;
    voice: SpeechSynthesisVoice | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    writable: true,
    value: MockUtterance,
  });
}

beforeEach(() => {
  clearPersistedState(STORAGE_KEY);
});

afterEach(() => {
  cleanup();
  clearPersistedState(STORAGE_KEY);
});
