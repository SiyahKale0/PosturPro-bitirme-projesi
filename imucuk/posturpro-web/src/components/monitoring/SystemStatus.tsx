'use client';

import { Wifi, WifiOff, Activity } from 'lucide-react';
import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';
import { cn } from '@/lib/utils/cn';
import type { SensorId } from '@/types';

export function SystemStatus() {
  const connection = useSensors((s) => s.connection);
  const demoMode = useSettings((s) => s.demoMode);
  const raw = useSensors((s) => s.raw);
  const open = connection.kind === 'open' || demoMode;

  const sensorLive = (id: SensorId) => {
    const r = raw[id];
    return !!r && Date.now() - r.ts < 2000 && open;
  };

  return (
    <div className="surface rounded-3xl p-6">
      <h3 className="text-h2 text-text">Sistem Durumu</h3>
      <ul className="mt-4">
        <SensorRow
          live={sensorLive('A')}
          label="Sensör A (Boyun)"
        />
        <SensorRow
          live={sensorLive('B')}
          label="Sensör B (Sırt)"
        />
        <NetRow
          icon={
            open ? (
              <Wifi className="h-4 w-4 text-good" />
            ) : (
              <WifiOff className="h-4 w-4 text-bad" />
            )
          }
          label="WebSocket"
          value={demoMode ? 'Demo' : open ? 'Bağlı' : 'Bağlı değil'}
          valueClass={open ? 'text-good' : 'text-bad'}
        />
        <NetRow
          icon={
            <Activity
              className={cn(
                'h-4 w-4',
                open ? 'text-accent-bright' : 'text-text-muted',
              )}
            />
          }
          label="Veri Akışı"
          value={open ? '20 Hz' : '— Hz'}
          valueClass={open ? 'text-accent-bright' : 'text-text-muted'}
          mono
        />
      </ul>
    </div>
  );
}

function SensorRow({ live, label }: { live: boolean; label: string }) {
  return (
    <li className="flex items-center justify-between py-3.5 border-b border-border last:border-b-0">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'h-2 w-2 rounded-full shrink-0',
            live
              ? 'bg-good shadow-[0_0_8px_rgb(16,185,129,0.6)]'
              : 'bg-text-muted/40',
          )}
          aria-hidden
        />
        <span className="text-[14px] text-text">{label}</span>
      </div>
      <span
        className={cn(
          'text-[13px] font-semibold tabular',
          live ? 'text-good' : 'text-text-muted',
        )}
      >
        {live ? 'OK' : '—'}
      </span>
    </li>
  );
}

function NetRow({
  icon,
  label,
  value,
  valueClass,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
  mono?: boolean;
}) {
  return (
    <li className="flex items-center justify-between py-3.5 border-b border-border last:border-b-0">
      <div className="flex items-center gap-3">
        <span className="flex h-4 w-4 items-center justify-center shrink-0">
          {icon}
        </span>
        <span className="text-[14px] text-text">{label}</span>
      </div>
      <span
        className={cn(
          'text-[13px] font-semibold',
          mono && 'font-mono tabular',
          valueClass ?? 'text-text',
        )}
      >
        {value}
      </span>
    </li>
  );
}
