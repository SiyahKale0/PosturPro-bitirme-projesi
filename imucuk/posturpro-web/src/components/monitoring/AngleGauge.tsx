'use client';

import { motion } from 'framer-motion';
import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';
import { cn } from '@/lib/utils/cn';
import type { SensorId, PostureStatus } from '@/types';

const meta: Record<SensorId, { name: string; color: string }> = {
  A: { name: 'Boyun', color: '#a78bfa' },
  B: { name: 'Sırt', color: '#60a5fa' },
};

export function AngleGauge({ id }: { id: SensorId }) {
  const sensor = useSensors((s) => s.sensors[id]);
  const thresholds = useSettings((s) => s.thresholds);
  const limit = id === 'A' ? thresholds.neckLimit : thresholds.backLimit;

  const pitch = sensor?.smoothed.pitch ?? 0;
  const roll = sensor?.smoothed.roll ?? 0;
  const aPitch = useAnimatedNumber(pitch, 0.25);
  const aRoll = useAnimatedNumber(roll, 0.25);
  const status: PostureStatus = sensor?.status ?? 'good';
  const m = meta[id];

  return (
    <div className="p-5 lg:p-6">
      <div className="flex items-center gap-2.5">
        <span
          className="h-2 w-2 rounded-full"
          style={{
            background: m.color,
            boxShadow: `0 0 8px ${m.color}aa`,
          }}
          aria-hidden
        />
        <h3 className="text-sm font-semibold text-text">
          {m.name} <span className="text-text-muted font-normal">({id})</span>
        </h3>
      </div>

      <div className="mt-5 space-y-5">
        <Row
          label="Pitch"
          value={aPitch}
          limit={limit}
          color={m.color}
          status={status}
        />
        <Row
          label="Roll"
          value={aRoll}
          limit={limit}
          color={m.color}
          status={status}
        />
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  limit,
  color,
  status,
}: {
  label: string;
  value: number;
  limit: number;
  color: string;
  status: PostureStatus;
}) {
  const range = 45;
  const pct = Math.max(-1, Math.min(1, value / range));
  const left = 50 + pct * 50;
  const over = Math.abs(value) > limit;

  return (
    <div>
      <div className="text-xs text-text-secondary">{label}</div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span
          className={cn(
            'font-mono tabular text-[34px] leading-none font-semibold transition-colors',
            over ? 'text-bad' : status === 'warn' ? 'text-warn' : 'text-text',
          )}
          style={!over && status !== 'warn' ? { color } : undefined}
        >
          {value >= 0 ? '' : ''}
          {value.toFixed(1)}°
        </span>
      </div>

      <div className="relative mt-3 h-1 rounded-full bg-[rgb(var(--border)/0.1)]">
        {/* Safe zone (inside limit) */}
        <div
          className="absolute inset-y-0 rounded-full"
          style={{
            left: `${50 - (limit / range) * 50}%`,
            right: `${50 - (limit / range) * 50}%`,
            background: 'rgb(16 185 129 / 0.18)',
          }}
        />
        {/* Center marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 h-2.5 w-px"
          style={{
            left: '50%',
            background: 'rgb(var(--border) / 0.4)',
          }}
        />
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full ring-2 ring-bg"
          initial={false}
          animate={{ left: `calc(${left}% - 6px)` }}
          transition={{ type: 'spring', stiffness: 220, damping: 28 }}
          style={{
            background: over ? 'var(--bad)' : color,
            boxShadow: over
              ? '0 0 10px rgb(239 68 68 / 0.8)'
              : `0 0 6px ${color}aa`,
          }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] tabular text-text-muted">
        <span>-{range}°</span>
        <span>0°</span>
        <span>{range}°</span>
      </div>
    </div>
  );
}
