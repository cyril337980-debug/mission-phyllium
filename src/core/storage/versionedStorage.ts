import type { PersistStorage, StateStorage, StorageValue } from 'zustand/middleware';

export const STORAGE_KEY = 'mission-phyllium:state';
export const STORAGE_VERSION = 1;

export interface PersistedEnvelope<T> {
  version: number;
  data: T;
}

export type MigrationStep = (previousData: unknown) => unknown;
export type MigrationMap = Record<number, MigrationStep>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Migre des données persistées brutes vers `targetVersion`.
 * - Accepte l'enveloppe `{ version, data }` ou l'ancien format Zustand `{ state, version }`.
 * - En cas d'objet sans numéro de version (v0), applique les migrations depuis 0.
 * - En cas de corruption ou de version future inconnue, retourne `fallback()`.
 */
export function migratePersistedData<T>(
  raw: unknown,
  targetVersion: number,
  migrations: MigrationMap,
  fallback: () => T,
): T {
  if (!isPlainObject(raw)) {
    return fallback();
  }

  let version = 0;
  let current: unknown = raw;

  if (typeof raw.version === 'number' && Number.isInteger(raw.version)) {
    version = raw.version;
    if ('data' in raw) {
      current = raw.data;
    } else if ('state' in raw) {
      current = raw.state;
    } else {
      return fallback();
    }
  } else if ('data' in raw && isPlainObject(raw.data)) {
    current = raw.data;
  }

  if (version < 0 || version > targetVersion || !isPlainObject(current)) {
    return fallback();
  }

  while (version < targetVersion) {
    const step = migrations[version];
    if (!step) {
      return fallback();
    }
    try {
      current = step(current);
    } catch {
      return fallback();
    }
    if (!isPlainObject(current)) {
      return fallback();
    }
    version += 1;
  }

  return current as T;
}

const memoryFallback = new Map<string, string>();

export interface SyncStateStorage extends StateStorage<void> {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => void;
  removeItem: (name: string) => void;
}

export interface SyncPersistStorage<S> extends PersistStorage<S, void> {
  getItem: (name: string) => StorageValue<S> | null;
  setItem: (name: string, value: StorageValue<S>) => void;
  removeItem: (name: string) => void;
}

/**
 * Crée un accès `localStorage` protégé :
 * ne lève jamais d'exception en navigation privée, quota plein ou environnement sans DOM.
 */
export function createSafeStorage(): SyncStateStorage {
  return {
    getItem(name) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const fromLs = window.localStorage.getItem(name);
          if (fromLs !== null) return fromLs;
        }
      } catch {
        // Repli mémoire ci-dessous
      }
      return memoryFallback.get(name) ?? null;
    },
    setItem(name, value) {
      memoryFallback.set(name, value);
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(name, value);
        }
      } catch {
        // Quota dépassé ou stockage bloqué : conservé en mémoire pour la session.
      }
    },
    removeItem(name) {
      memoryFallback.delete(name);
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(name);
        }
      } catch {
        // Ignoré
      }
    },
  };
}

/**
 * Supprime proprement les données persistées locales.
 */
export function clearPersistedState(storageKey: string = STORAGE_KEY): void {
  createSafeStorage().removeItem(storageKey);
}

/**
 * Lit le numéro de version actuellement stocké localement, ou `null` si aucune sauvegarde n'existe.
 */
export function readPersistedVersion(storageKey: string = STORAGE_KEY): number | null {
  const rawText = createSafeStorage().getItem(storageKey);
  if (!rawText) return null;
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (isPlainObject(parsed) && typeof parsed.version === 'number') {
      return parsed.version;
    }
    return 0;
  } catch {
    return null;
  }
}

/**
 * Adaptateur Zustand stockant les données sous forme d'enveloppe versionnée `{ version, data }`.
 */
export function createVersionedPersistStorage<S>(options: {
  version: number;
  migrations: MigrationMap;
  fallback: () => S;
}): SyncPersistStorage<S> {
  const safe = createSafeStorage();

  return {
    getItem(name): StorageValue<S> | null {
      const rawText = safe.getItem(name);
      if (!rawText) return null;
      try {
        const parsed: unknown = JSON.parse(rawText);
        const migrated = migratePersistedData<S>(
          parsed,
          options.version,
          options.migrations,
          options.fallback,
        );
        return { state: migrated, version: options.version };
      } catch {
        return { state: options.fallback(), version: options.version };
      }
    },
    setItem(name, value) {
      const envelope: PersistedEnvelope<S> = {
        version: options.version,
        data: value.state,
      };
      try {
        safe.setItem(name, JSON.stringify(envelope));
      } catch {
        // Ignoré si sérialisation impossible
      }
    },
    removeItem(name) {
      safe.removeItem(name);
    },
  };
}
