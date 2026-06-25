'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  CalibrationOffsets,
  ThresholdSettings,
  SignSettings,
} from '@/types';
import { POSTURE_CONSTANTS } from '@/lib/posture/constants';

export type ThemeMode = 'dark' | 'light';

export interface SettingsState {
  wsUrl: string;
  demoMode: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  showRaw: boolean;
  theme: ThemeMode;
  thresholds: ThresholdSettings;
  signs: SignSettings;
  offsets: CalibrationOffsets;
  onboardingDone: boolean;

  setWsUrl: (url: string) => void;
  setDemoMode: (v: boolean) => void;
  setAutoRotate: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setSoundEnabled: (v: boolean) => void;
  setHapticEnabled: (v: boolean) => void;
  setShowRaw: (v: boolean) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setThresholds: (patch: Partial<ThresholdSettings>) => void;
  setSigns: (patch: Partial<SignSettings>) => void;
  setOffsets: (offsets: CalibrationOffsets) => void;
  clearOffsets: () => void;
  finishOnboarding: () => void;
}

const defaultThresholds: ThresholdSettings = {
  neckLimit: POSTURE_CONSTANTS.NECK_LIMIT,
  backLimit: POSTURE_CONSTANTS.BACK_LIMIT,
  warnDuration: POSTURE_CONSTANTS.WARN_DURATION_SEC,
  sensitivity: POSTURE_CONSTANTS.SENSITIVITY,
  smoothing: POSTURE_CONSTANTS.SMOOTHING_ALPHA,
  deadzone: POSTURE_CONSTANTS.DEADZONE_DEG,
};

const defaultSigns: SignSettings = {
  pitchSign: -1,
  rollSign: 1,
};

const defaultOffsets: CalibrationOffsets = {
  A: { pitch: 0, roll: 0 },
  B: { pitch: 0, roll: 0 },
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      wsUrl: POSTURE_CONSTANTS.DEFAULT_WS_URL,
      demoMode: false,
      autoRotate: true,
      reducedMotion: false,
      soundEnabled: false,
      hapticEnabled: true,
      showRaw: false,
      theme: 'dark',
      thresholds: defaultThresholds,
      signs: defaultSigns,
      offsets: defaultOffsets,
      onboardingDone: false,

      setWsUrl: (url) => set({ wsUrl: url }),
      setDemoMode: (v) => set({ demoMode: v }),
      setAutoRotate: (v) => set({ autoRotate: v }),
      setReducedMotion: (v) => set({ reducedMotion: v }),
      setSoundEnabled: (v) => set({ soundEnabled: v }),
      setHapticEnabled: (v) => set({ hapticEnabled: v }),
      setShowRaw: (v) => set({ showRaw: v }),
      setTheme: (t) => set({ theme: t }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setThresholds: (patch) =>
        set((s) => ({ thresholds: { ...s.thresholds, ...patch } })),
      setSigns: (patch) => set((s) => ({ signs: { ...s.signs, ...patch } })),
      setOffsets: (offsets) => set({ offsets }),
      clearOffsets: () => set({ offsets: defaultOffsets }),
      finishOnboarding: () => set({ onboardingDone: true }),
    }),
    {
      name: 'posturpro-settings-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
