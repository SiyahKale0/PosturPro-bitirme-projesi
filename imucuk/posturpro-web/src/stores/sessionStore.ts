'use client';

import { create } from 'zustand';

export interface SessionState {
  startedAt: number;
  alertCount: number;
  lastAlertMessage: string | null;
  lastAlertAt: number | null;

  reset: () => void;
  registerAlert: (message: string) => void;
}

export const useSession = create<SessionState>((set) => ({
  startedAt: Date.now(),
  alertCount: 0,
  lastAlertMessage: null,
  lastAlertAt: null,

  reset: () =>
    set({
      startedAt: Date.now(),
      alertCount: 0,
      lastAlertMessage: null,
      lastAlertAt: null,
    }),
  registerAlert: (message) =>
    set((s) => ({
      alertCount: s.alertCount + 1,
      lastAlertMessage: message,
      lastAlertAt: Date.now(),
    })),
}));
