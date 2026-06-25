import { POSTURE_CONSTANTS } from './constants';
import type { PostureStatus } from '@/types';

interface ScoreSample {
  ts: number;
  status: PostureStatus;
}

export class ScoreTracker {
  private samples: ScoreSample[] = [];
  private windowMs = POSTURE_CONSTANTS.SCORE_WINDOW_SEC * 1000;

  push(status: PostureStatus, now: number = Date.now()) {
    this.samples.push({ ts: now, status });
    this.evict(now);
  }

  setWindow(seconds: number) {
    this.windowMs = seconds * 1000;
  }

  private evict(now: number) {
    const cutoff = now - this.windowMs;
    while (this.samples.length && this.samples[0]!.ts < cutoff) {
      this.samples.shift();
    }
  }

  score(now: number = Date.now()): number {
    this.evict(now);
    if (this.samples.length < 2) return 100;

    let badMs = 0;
    let warnMs = 0;
    const cutoff = now - this.windowMs;
    let prev = Math.max(this.samples[0]!.ts, cutoff);
    let prevStatus = this.samples[0]!.status;

    for (let i = 1; i < this.samples.length; i++) {
      const cur = this.samples[i]!;
      const dt = cur.ts - prev;
      if (prevStatus === 'bad') badMs += dt;
      else if (prevStatus === 'warn') warnMs += dt;
      prev = cur.ts;
      prevStatus = cur.status;
    }

    // Account for tail (last status until now)
    const tail = now - prev;
    if (prevStatus === 'bad') badMs += tail;
    else if (prevStatus === 'warn') warnMs += tail;

    const windowSec = this.windowMs / 1000;
    const badSec = badMs / 1000;
    const warnSec = warnMs / 1000;
    const penalty = badSec + warnSec * 0.3;
    const score = 100 - (penalty / windowSec) * 100;
    return Math.max(0, Math.min(100, score));
  }

  clear() {
    this.samples = [];
  }
}

export function scoreBand(score: number): {
  label: string;
  color: 'good' | 'warn' | 'bad';
} {
  if (score >= 80) return { label: 'İyi', color: 'good' };
  if (score >= 55) return { label: 'Orta', color: 'warn' };
  return { label: 'Kötü', color: 'bad' };
}
