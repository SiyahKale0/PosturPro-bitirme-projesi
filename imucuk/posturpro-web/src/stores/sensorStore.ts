'use client';

import { create } from 'zustand';
import type {
  ConnectionState,
  ProcessedSensor,
  SensorId,
  SensorReading,
} from '@/types';

export interface RawSample {
  pitch: number;
  roll: number;
  ts: number;
}

export interface SensorState {
  connection: ConnectionState;
  paused: boolean;
  sensors: Record<SensorId, ProcessedSensor | null>;
  raw: Record<SensorId, RawSample | null>;
  rawLog: SensorReading[];
  score: number;
  lastAlertAt: number | null;
  reconnectNonce: number;

  setConnection: (state: ConnectionState) => void;
  setPaused: (v: boolean) => void;
  setProcessed: (id: SensorId, data: ProcessedSensor) => void;
  setRaw: (id: SensorId, sample: RawSample) => void;
  pushLog: (reading: SensorReading) => void;
  clearLog: () => void;
  setScore: (s: number) => void;
  setAlertAt: (ts: number | null) => void;
  requestReconnect: () => void;
}

const LOG_LIMIT = 200;

export const useSensors = create<SensorState>((set) => ({
  connection: { kind: 'idle' },
  paused: false,
  sensors: { A: null, B: null },
  raw: { A: null, B: null },
  rawLog: [],
  score: 100,
  lastAlertAt: null,
  reconnectNonce: 0,

  setConnection: (state) => set({ connection: state }),
  setPaused: (v) => set({ paused: v }),
  setProcessed: (id, data) =>
    set((s) => ({ sensors: { ...s.sensors, [id]: data } })),
  setRaw: (id, sample) => set((s) => ({ raw: { ...s.raw, [id]: sample } })),
  pushLog: (reading) =>
    set((s) => {
      const next = s.rawLog.length >= LOG_LIMIT ? s.rawLog.slice(1) : s.rawLog.slice();
      next.push(reading);
      return { rawLog: next };
    }),
  clearLog: () => set({ rawLog: [] }),
  setScore: (s) => set({ score: s }),
  setAlertAt: (ts) => set({ lastAlertAt: ts }),
  requestReconnect: () => set((s) => ({ reconnectNonce: s.reconnectNonce + 1 })),
}));
