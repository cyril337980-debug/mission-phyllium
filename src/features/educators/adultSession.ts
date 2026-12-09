import { useSyncExternalStore } from 'react';

const SESSION_KEY = 'mission-phyllium:adult-unlocked';
const listeners = new Set<() => void>();

function readInitial(): boolean {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(SESSION_KEY) === '1';
    }
  } catch {
    // Ignoré en navigation privée stricte
  }
  return false;
}

let unlocked = readInitial();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function unlockAdultSession(): void {
  unlocked = true;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    }
  } catch {
    // Ignoré
  }
  notify();
}

export function lockAdultSession(): void {
  unlocked = false;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignoré
  }
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): boolean {
  return unlocked;
}

export function useAdultUnlocked(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
