export type SensorId = 'A' | 'B';

export interface SensorReading {
  id: SensorId;
  pitch: number;
  roll: number;
  ts: number;
}

export type ConnectionState =
  | { kind: 'idle' }
  | { kind: 'connecting'; attempt: number }
  | { kind: 'open' }
  | { kind: 'closed'; reason?: string }
  | { kind: 'error'; message: string };

export type PostureStatus = 'good' | 'warn' | 'bad';

export interface ProcessedSensor {
  raw: { pitch: number; roll: number };
  processed: { pitch: number; roll: number };
  smoothed: { pitch: number; roll: number };
  magnitude: number;
  status: PostureStatus;
  lastUpdate: number;
}

export interface CalibrationOffsets {
  A: { pitch: number; roll: number };
  B: { pitch: number; roll: number };
}

export interface ThresholdSettings {
  neckLimit: number;
  backLimit: number;
  warnDuration: number;
  sensitivity: number;
  smoothing: number;
  deadzone: number;
}

export interface SignSettings {
  pitchSign: -1 | 1;
  rollSign: -1 | 1;
}
