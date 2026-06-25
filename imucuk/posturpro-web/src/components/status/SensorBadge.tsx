'use client';

import { Circle } from 'lucide-react';
import { useSensors } from '@/stores/sensorStore';
import { cn } from '@/lib/utils/cn';
import type { SensorId } from '@/types';

const labels: Record<SensorId, string> = {
  A: 'Sensör A (Boyun)',
  B: 'Sensör B (Sırt)',
};

export function SensorBadge({ id }: { id: SensorId }) {
  const sensor = useSensors((s) => s.sensors[id]);
  const raw = useSensors((s) => s.raw[id]);
  const connection = useSensors((s) => s.connection);

  const live =
    !!raw && Date.now() - raw.ts < 2000 && connection.kind === 'open';

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.025] border border-border px-3.5 py-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={cn(
            'relative flex h-2.5 w-2.5 items-center justify-center',
          )}
          aria-hidden
        >
          {live && (
            <span className="absolute inset-0 rounded-full bg-good/40 animate-ping" />
          )}
          <Circle
            className={cn(
              'h-2.5 w-2.5 shrink-0 fill-current',
              live ? 'text-good' : 'text-text-muted',
            )}
          />
        </div>
        <span className="text-sm text-text truncate">{labels[id]}</span>
      </div>
      <span
        className={cn(
          'text-xs font-medium',
          live ? 'text-good' : 'text-text-muted',
        )}
      >
        {live ? 'OK' : '—'}
      </span>
    </div>
  );
}

export function DataRateBadge() {
  const raw = useSensors((s) => s.raw);
  const connection = useSensors((s) => s.connection);
  const live =
    connection.kind === 'open' &&
    ((raw.A && Date.now() - raw.A.ts < 2000) ||
      (raw.B && Date.now() - raw.B.ts < 2000));
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.025] border border-border px-3.5 py-2.5">
      <span className="text-sm text-text">Veri Akışı</span>
      <span
        className={cn(
          'text-xs font-medium tabular',
          live ? 'text-accent-bright' : 'text-text-muted',
        )}
      >
        {live ? '20 Hz' : '— Hz'}
      </span>
    </div>
  );
}
