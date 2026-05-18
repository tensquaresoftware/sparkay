import { File, Paths } from 'expo-file-system';
import { AppState, type NativeEventSubscription } from 'react-native';
import { useSyncExternalStore } from 'react';

import {
  getMainColorPalette,
  isMainColorPaletteId,
  pickRandomMainColorPaletteId,
  type MainColorPalette,
  type MainColorPaletteId,
} from '@/constants/main-color-palettes';
import { FIRST_INSTALL_SETTINGS } from '@/features/settings/constants/first-install-defaults';

export type MainColorRandomMode = 'off' | 'random' | 'randomPlus';

export const MAIN_COLOR_RANDOM_PLUS_INTERVAL_OPTIONS = [1, 5, 15, 30, 60] as const;

export type MainColorRandomPlusIntervalMinutes =
  (typeof MAIN_COLOR_RANDOM_PLUS_INTERVAL_OPTIONS)[number];

type MainColorPreferenceState = {
  paletteId: MainColorPaletteId;
  randomMode: MainColorRandomMode;
  randomPlusIntervalMinutes: MainColorRandomPlusIntervalMinutes;
  isHydrated: boolean;
};

type PersistedMainColorPreference = {
  paletteId?: string;
  randomMode?: string;
  randomPlusIntervalMinutes?: number;
};

const preferenceFile = new File(Paths.document, 'main-color-preference.json');

function createFirstInstallMainColorState(): Omit<MainColorPreferenceState, 'isHydrated'> {
  return {
    paletteId: FIRST_INSTALL_SETTINGS.mainColorPaletteId,
    randomMode: FIRST_INSTALL_SETTINGS.mainColorRandomMode,
    randomPlusIntervalMinutes: FIRST_INSTALL_SETTINGS.randomPlusIntervalMinutes,
  };
}

let state: MainColorPreferenceState = {
  ...createFirstInstallMainColorState(),
  isHydrated: false,
};

const listeners = new Set<() => void>();
let hydratePromise: Promise<void> | null = null;
let launchRollAppliedThisSession = false;
let lastRandomAssignmentAt: number | null = null;
let hourlyTimeoutId: ReturnType<typeof setTimeout> | null = null;
let appStateSubscription: NativeEventSubscription | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function parseRandomMode(value: unknown): MainColorRandomMode {
  if (value === 'random' || value === 'randomPlus') {
    return value;
  }
  return FIRST_INSTALL_SETTINGS.mainColorRandomMode;
}

function parseRandomPlusIntervalMinutes(value: unknown): MainColorRandomPlusIntervalMinutes {
  if (
    typeof value === 'number' &&
    MAIN_COLOR_RANDOM_PLUS_INTERVAL_OPTIONS.includes(value as MainColorRandomPlusIntervalMinutes)
  ) {
    return value as MainColorRandomPlusIntervalMinutes;
  }
  return FIRST_INSTALL_SETTINGS.randomPlusIntervalMinutes;
}

function getRandomPlusIntervalMs() {
  return state.randomPlusIntervalMinutes * 60 * 1000;
}

function persistPreferences() {
  const payload: PersistedMainColorPreference = {
    paletteId: state.paletteId,
    randomMode: state.randomMode,
    randomPlusIntervalMinutes: state.randomPlusIntervalMinutes,
  };
  void Promise.resolve(preferenceFile.write(JSON.stringify(payload))).catch(() => {
    // Keep UX responsive if persistence fails.
  });
}

function clearHourlyTimer() {
  if (hourlyTimeoutId) {
    clearTimeout(hourlyTimeoutId);
    hourlyTimeoutId = null;
  }
}

function applyRandomPalette() {
  const nextId = pickRandomMainColorPaletteId(state.paletteId);
  state = { ...state, paletteId: nextId };
  lastRandomAssignmentAt = Date.now();
  emit();
  persistPreferences();
}

function scheduleRandomPlusRollIfNeeded() {
  clearHourlyTimer();
  if (state.randomMode !== 'randomPlus' || AppState.currentState !== 'active') {
    return;
  }

  const intervalMs = getRandomPlusIntervalMs();
  const elapsed = lastRandomAssignmentAt ? Date.now() - lastRandomAssignmentAt : intervalMs;
  const delay = Math.max(0, intervalMs - elapsed);

  hourlyTimeoutId = setTimeout(() => {
    hourlyTimeoutId = null;
    if (state.randomMode !== 'randomPlus' || AppState.currentState !== 'active') {
      return;
    }
    applyRandomPalette();
    scheduleRandomPlusRollIfNeeded();
  }, delay);
}

function handleAppStateChange(nextState: string) {
  if (nextState === 'active') {
    scheduleRandomPlusRollIfNeeded();
    return;
  }
  clearHourlyTimer();
}

function ensureAppStateListener() {
  if (appStateSubscription) {
    return;
  }
  appStateSubscription = AppState.addEventListener('change', handleAppStateChange);
}

function applyLaunchRandomIfNeeded() {
  if (launchRollAppliedThisSession || !state.isHydrated) {
    return;
  }
  launchRollAppliedThisSession = true;
  if (state.randomMode === 'off') {
    return;
  }
  applyRandomPalette();
  scheduleRandomPlusRollIfNeeded();
}

async function hydrateMainColorPreference() {
  if (hydratePromise) {
    return hydratePromise;
  }
  hydratePromise = (async () => {
    try {
      if (preferenceFile.exists) {
        const raw = await preferenceFile.text();
        const parsed = JSON.parse(raw) as PersistedMainColorPreference;
        if (parsed.paletteId && isMainColorPaletteId(parsed.paletteId)) {
          state = { ...state, paletteId: parsed.paletteId };
        }
        state = {
          ...state,
          randomMode: parseRandomMode(parsed.randomMode),
          randomPlusIntervalMinutes: parseRandomPlusIntervalMinutes(parsed.randomPlusIntervalMinutes),
        };
      }
    } catch {
      state = { ...state, ...createFirstInstallMainColorState() };
    } finally {
      if (!state.isHydrated) {
        state = { ...state, isHydrated: true };
      }
      emit();
      ensureAppStateListener();
      applyLaunchRandomIfNeeded();
    }
  })();
  return hydratePromise;
}

export function getActiveMainColorPalette(): MainColorPalette {
  return getMainColorPalette(state.paletteId);
}

export function getMainColorPaletteId(): MainColorPaletteId {
  return state.paletteId;
}

export function getMainColorRandomMode(): MainColorRandomMode {
  return state.randomMode;
}

export function getMainColorRandomPlusIntervalMinutes(): MainColorRandomPlusIntervalMinutes {
  return state.randomPlusIntervalMinutes;
}

export function setMainColorRandomPlusIntervalMinutes(minutes: MainColorRandomPlusIntervalMinutes) {
  if (state.randomPlusIntervalMinutes === minutes) {
    return;
  }
  state = { ...state, randomPlusIntervalMinutes: minutes };
  emit();
  persistPreferences();
  if (state.randomMode === 'randomPlus') {
    applyRandomPalette();
    scheduleRandomPlusRollIfNeeded();
  }
}

/** Manual swatch selection — fixes palette and turns random mode off. */
export function selectMainColorPaletteId(paletteId: MainColorPaletteId) {
  const paletteChanged = state.paletteId !== paletteId;
  const modeChanged = state.randomMode !== 'off';
  if (!paletteChanged && !modeChanged) {
    return;
  }
  clearHourlyTimer();
  state = { ...state, paletteId, randomMode: 'off' };
  emit();
  persistPreferences();
}

/** Sets palette only (internal: random rolls); does not change random mode. */
export function setMainColorPaletteId(paletteId: MainColorPaletteId) {
  if (state.paletteId === paletteId) {
    return;
  }
  state = { ...state, paletteId };
  emit();
  persistPreferences();
}

export function setMainColorRandomMode(mode: MainColorRandomMode) {
  const previousMode = state.randomMode;
  if (previousMode === mode) {
    return;
  }

  state = { ...state, randomMode: mode };
  emit();
  persistPreferences();

  if (mode === 'off') {
    clearHourlyTimer();
    return;
  }

  if (previousMode === 'off') {
    applyRandomPalette();
  }

  if (mode === 'randomPlus') {
    scheduleRandomPlusRollIfNeeded();
  } else {
    clearHourlyTimer();
  }
}

export function useMainColorRandomPlusIntervalMinutes(): MainColorRandomPlusIntervalMinutes {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return snapshot.randomPlusIntervalMinutes;
}

const RANDOM_MODE_CYCLE: MainColorRandomMode[] = ['off', 'random', 'randomPlus'];

export function cycleMainColorRandomMode() {
  const currentIndex = RANDOM_MODE_CYCLE.indexOf(state.randomMode);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  setMainColorRandomMode(RANDOM_MODE_CYCLE[(safeIndex + 1) % RANDOM_MODE_CYCLE.length]!);
}

export function useMainColorPalette(): MainColorPalette {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return getMainColorPalette(snapshot.paletteId);
}

export function useMainColorPaletteId(): MainColorPaletteId {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return snapshot.paletteId;
}

export function useMainColorRandomMode(): MainColorRandomMode {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return snapshot.randomMode;
}

export function useMainColorPreferenceHydrated() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return snapshot.isHydrated;
}

void hydrateMainColorPreference();
