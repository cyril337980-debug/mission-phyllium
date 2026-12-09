import { describe, expect, it } from 'vitest';
import { STATE_MIGRATIONS, useAppStore } from './appStore';
import {
  clearPersistedState,
  createVersionedPersistStorage,
  migratePersistedData,
  readPersistedVersion,
  STORAGE_KEY,
  STORAGE_VERSION,
} from './versionedStorage';

describe('versionedStorage', () => {
  it('migre un ancien état v0 non versionné vers la version courante', () => {
    const legacy = {
      level: 3,
      settings: { ambientSound: true, voiceEnabled: false },
      progress: { childFirstName: 'Léo' },
    };

    const migrated = migratePersistedData(
      legacy,
      STORAGE_VERSION,
      STATE_MIGRATIONS,
      () => ({ level: 2 }),
    );

    expect(migrated).toMatchObject({
      level: 3,
      settings: { ambientSound: true, voiceEnabled: false, autoRead: false },
      progress: { childFirstName: 'Léo', completedMissions: [] },
    });
  });

  it('retombe proprement sur les valeurs par défaut en cas de JSON corrompu ou version future', () => {
    const fallback = () => ({ ok: true });
    expect(migratePersistedData('corrompu', 1, {}, fallback)).toEqual({ ok: true });
    expect(
      migratePersistedData({ version: 99, data: { level: 1 } }, 1, {}, fallback),
    ).toEqual({ ok: true });
  });

  it('écrit une enveloppe versionnée lisible et permet la suppression complète', () => {
    const storage = createVersionedPersistStorage({
      version: 1,
      migrations: STATE_MIGRATIONS,
      fallback: () => ({ hello: 'world' }),
    });

    storage.setItem(STORAGE_KEY, { state: { hello: 'phyllium' }, version: 1 });
    expect(readPersistedVersion(STORAGE_KEY)).toBe(1);
    expect(storage.getItem(STORAGE_KEY)?.state).toEqual({ hello: 'phyllium' });

    clearPersistedState(STORAGE_KEY);
    expect(readPersistedVersion(STORAGE_KEY)).toBeNull();
  });
});

describe('useAppStore', () => {
  it('met à jour autoRead selon le niveau tant que l’utilisateur ne l’a pas figé', () => {
    useAppStore.getState().resetAllData();
    expect(useAppStore.getState().level).toBe(2);
    expect(useAppStore.getState().settings.autoRead).toBe(true);

    useAppStore.getState().setLevel(4);
    expect(useAppStore.getState().settings.autoRead).toBe(false);

    useAppStore.getState().updateSettings({ autoRead: true });
    useAppStore.getState().setLevel(3);
    expect(useAppStore.getState().settings.autoRead).toBe(true);

    useAppStore.getState().resetAllData();
    expect(useAppStore.getState().level).toBe(2);
    expect(readPersistedVersion(STORAGE_KEY)).toBeNull();
  });
});
