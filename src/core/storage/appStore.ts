import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isLevel } from '../content/level';
import type { Level } from '../content/types';
import { evaluateUnlockedBadges } from '../progress/badges';
import {
  clearPersistedState,
  createVersionedPersistStorage,
  STORAGE_KEY,
  STORAGE_VERSION,
  type MigrationMap,
} from './versionedStorage';

export interface AppSettings {
  /** Ambiance sonore douce de feuillage (facultative, désactivée par défaut). */
  ambientSound: boolean;
  /** Petits retours sonores doux aux interactions. */
  soundEffects: boolean;
  /** Synthèse vocale activée. */
  voiceEnabled: boolean;
  /** Lecture automatique des consignes selon le niveau. */
  autoRead: boolean;
  /** Indique si l'utilisateur a réglé manuellement `autoRead`. */
  autoReadCustomized: boolean;
  /** Réduire les animations et mouvements. */
  reducedMotion: boolean;
  /** Mode Classe / TNI (textes agrandis, contrastes renforcés). */
  classMode: boolean;
  /** Identifiant de voix `fr-FR` préférée, ou `null` pour choix automatique. */
  voiceUri: string | null;
}

export interface AppProgress {
  completedMissions: string[];
  discoveries: string[];
  labObservations: string[];
  badges: string[];
  gamesPlayed: Record<string, number>;
  /** Prénom saisi localement pour le diplôme (jamais envoyé sur un serveur). */
  childFirstName: string;
}

export interface AppPersistedState {
  level: Level;
  settings: AppSettings;
  progress: AppProgress;
}

export interface AppStoreState extends AppPersistedState {
  setLevel: (level: Level) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  toggleAmbientSound: () => void;
  toggleClassMode: () => void;
  setChildFirstName: (name: string) => void;
  completeMission: (missionId: string, discoveries: readonly string[]) => void;
  recordGamePlayed: (gameId: string) => void;
  recordLabObservation: (observationKey: string) => void;
  resetAllData: () => void;
}

export function defaultAutoReadForLevel(level: Level): boolean {
  return level <= 2;
}

export function createDefaultPersistedState(): AppPersistedState {
  return {
    level: 2,
    settings: {
      ambientSound: false,
      soundEffects: true,
      voiceEnabled: true,
      autoRead: true,
      autoReadCustomized: false,
      reducedMotion: false,
      classMode: false,
      voiceUri: null,
    },
    progress: {
      completedMissions: [],
      discoveries: [],
      labObservations: [],
      badges: [],
      gamesPlayed: {},
      childFirstName: '',
    },
  };
}

function sanitizePersistedState(raw: unknown): AppPersistedState {
  const defaults = createDefaultPersistedState();
  if (typeof raw !== 'object' || raw === null) return defaults;
  const candidate = raw as Partial<AppPersistedState>;

  const level: Level = isLevel(candidate.level) ? candidate.level : defaults.level;
  const rawSettings: Partial<AppSettings> =
    typeof candidate.settings === 'object' && candidate.settings !== null ? candidate.settings : {};
  const rawProgress: Partial<AppProgress> =
    typeof candidate.progress === 'object' && candidate.progress !== null ? candidate.progress : {};

  const progress: AppProgress = {
    completedMissions: Array.isArray(rawProgress.completedMissions)
      ? rawProgress.completedMissions.filter((x): x is string => typeof x === 'string')
      : [],
    discoveries: Array.isArray(rawProgress.discoveries)
      ? rawProgress.discoveries.filter((x): x is string => typeof x === 'string')
      : [],
    labObservations: Array.isArray(rawProgress.labObservations)
      ? rawProgress.labObservations.filter((x): x is string => typeof x === 'string')
      : [],
    badges: Array.isArray(rawProgress.badges)
      ? rawProgress.badges.filter((x): x is string => typeof x === 'string')
      : [],
    gamesPlayed:
      typeof rawProgress.gamesPlayed === 'object' && rawProgress.gamesPlayed !== null
        ? Object.fromEntries(
            Object.entries(rawProgress.gamesPlayed).filter(([, v]) => typeof v === 'number'),
          )
        : {},
    childFirstName: typeof rawProgress.childFirstName === 'string' ? rawProgress.childFirstName : '',
  };
  progress.badges = evaluateUnlockedBadges(progress);

  return {
    level,
    settings: {
      ambientSound: typeof rawSettings.ambientSound === 'boolean' ? rawSettings.ambientSound : defaults.settings.ambientSound,
      soundEffects: typeof rawSettings.soundEffects === 'boolean' ? rawSettings.soundEffects : defaults.settings.soundEffects,
      voiceEnabled: typeof rawSettings.voiceEnabled === 'boolean' ? rawSettings.voiceEnabled : defaults.settings.voiceEnabled,
      autoRead: typeof rawSettings.autoRead === 'boolean' ? rawSettings.autoRead : defaultAutoReadForLevel(level),
      autoReadCustomized:
        typeof rawSettings.autoReadCustomized === 'boolean'
          ? rawSettings.autoReadCustomized
          : defaults.settings.autoReadCustomized,
      reducedMotion:
        typeof rawSettings.reducedMotion === 'boolean' ? rawSettings.reducedMotion : defaults.settings.reducedMotion,
      classMode: typeof rawSettings.classMode === 'boolean' ? rawSettings.classMode : defaults.settings.classMode,
      voiceUri: typeof rawSettings.voiceUri === 'string' ? rawSettings.voiceUri : null,
    },
    progress,
  };
}

/** Migrations versionnées : v0 (sans enveloppe) → v1 (format assaini). */
export const STATE_MIGRATIONS: MigrationMap = {
  0: (prev) => sanitizePersistedState(prev),
};

export const useAppStore = create<AppStoreState>()(
  persist(
    (set) => ({
      ...createDefaultPersistedState(),

      setLevel: (level) =>
        set((state) => ({
          level,
          settings: state.settings.autoReadCustomized
            ? state.settings
            : { ...state.settings, autoRead: defaultAutoReadForLevel(level) },
        })),

      updateSettings: (partial) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ...partial,
            autoReadCustomized:
              partial.autoRead !== undefined ? true : state.settings.autoReadCustomized,
          },
        })),

      toggleAmbientSound: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            ambientSound: !state.settings.ambientSound,
          },
        })),

      toggleClassMode: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            classMode: !state.settings.classMode,
          },
        })),

      setChildFirstName: (name) =>
        set((state) => ({
          progress: {
            ...state.progress,
            childFirstName: name.slice(0, 40),
          },
        })),

      completeMission: (missionId, discoveries) =>
        set((state) => {
          const completedMissions = state.progress.completedMissions.includes(missionId)
            ? state.progress.completedMissions
            : [...state.progress.completedMissions, missionId];
          const nextDiscoveries = [...state.progress.discoveries];
          for (const d of discoveries) {
            if (!nextDiscoveries.includes(d)) {
              nextDiscoveries.push(d);
            }
          }
          const nextProgress: AppProgress = {
            ...state.progress,
            completedMissions,
            discoveries: nextDiscoveries,
          };
          nextProgress.badges = evaluateUnlockedBadges(nextProgress);
          return { progress: nextProgress };
        }),

      recordGamePlayed: (gameId) =>
        set((state) => {
          const nextProgress: AppProgress = {
            ...state.progress,
            gamesPlayed: {
              ...state.progress.gamesPlayed,
              [gameId]: (state.progress.gamesPlayed[gameId] ?? 0) + 1,
            },
          };
          nextProgress.badges = evaluateUnlockedBadges(nextProgress);
          return { progress: nextProgress };
        }),

      recordLabObservation: (observationKey) =>
        set((state) => {
          if (state.progress.labObservations.includes(observationKey)) {
            return state;
          }
          const nextProgress: AppProgress = {
            ...state.progress,
            labObservations: [...state.progress.labObservations, observationKey],
          };
          nextProgress.badges = evaluateUnlockedBadges(nextProgress);
          return { progress: nextProgress };
        }),

      resetAllData: () => {
        set(createDefaultPersistedState());
        clearPersistedState(STORAGE_KEY);
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createVersionedPersistStorage<AppPersistedState>({
        version: STORAGE_VERSION,
        migrations: STATE_MIGRATIONS,
        fallback: createDefaultPersistedState,
      }),
      partialize: (state) => ({
        level: state.level,
        settings: state.settings,
        progress: state.progress,
      }),
    },
  ),
);
