import type {
  ProcessedSensor,
  PostureStatus,
  SensorReading,
  ThresholdSettings,
  SignSettings,
  CalibrationOffsets,
  SensorId,
} from '@/types';
import { clamp, deadzone, lerp, magnitude, wrap180 } from '@/lib/utils/angles';
import { POSTURE_CONSTANTS } from './constants';

interface PipelineInput {
  reading: SensorReading;
  prevSmoothed?: { pitch: number; roll: number };
  offsets: CalibrationOffsets;
  thresholds: ThresholdSettings;
  signs: SignSettings;
}

export function processReading(input: PipelineInput): ProcessedSensor {
  const { reading, prevSmoothed, offsets, thresholds, signs } = input;
  const offset = offsets[reading.id];

  // 1. Roll wrap normalize
  let p = wrap180(reading.pitch);
  let r = wrap180(reading.roll);

  // 2. Offset
  p = p - offset.pitch;
  r = r - offset.roll;

  // 3. Dead zone
  p = deadzone(p, thresholds.deadzone);
  r = deadzone(r, thresholds.deadzone);

  // 4. Sign
  p = p * signs.pitchSign;
  r = r * signs.rollSign;

  // 5. Sensitivity
  p = p * thresholds.sensitivity;
  r = r * thresholds.sensitivity;

  // 6. Clamp
  p = clamp(p, -POSTURE_CONSTANTS.CLAMP_DEG, POSTURE_CONSTANTS.CLAMP_DEG);
  r = clamp(r, -POSTURE_CONSTANTS.CLAMP_DEG, POSTURE_CONSTANTS.CLAMP_DEG);

  // 7. Lerp smoothing
  const alpha = 1 - thresholds.smoothing;
  const sp = prevSmoothed ? lerp(prevSmoothed.pitch, p, alpha) : p;
  const sr = prevSmoothed ? lerp(prevSmoothed.roll, r, alpha) : r;

  const mag = magnitude(sp, sr);
  const limit = reading.id === 'A' ? thresholds.neckLimit : thresholds.backLimit;
  const status: PostureStatus =
    mag < limit * 0.6 ? 'good' : mag < limit ? 'warn' : 'bad';

  return {
    raw: { pitch: reading.pitch, roll: reading.roll },
    processed: { pitch: p, roll: r },
    smoothed: { pitch: sp, roll: sr },
    magnitude: mag,
    status,
    lastUpdate: reading.ts,
  };
}

export function statusFromMagnitude(
  mag: number,
  limit: number,
): PostureStatus {
  if (mag < limit * 0.6) return 'good';
  if (mag < limit) return 'warn';
  return 'bad';
}

export function combinedStatus(a: PostureStatus, b: PostureStatus): PostureStatus {
  const rank = { good: 0, warn: 1, bad: 2 } as const;
  return rank[a] >= rank[b] ? a : b;
}

export const SENSOR_LABELS: Record<SensorId, string> = {
  A: 'Boyun',
  B: 'Sırt',
};
