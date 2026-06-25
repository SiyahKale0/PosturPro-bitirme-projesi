'use client';

import { Crosshair, Sliders } from 'lucide-react';
import { useCalibration } from '@/hooks/useCalibration';

interface Props {
  onOpenThresholds?: () => void;
}

export function QuickActions({ onOpenThresholds }: Props) {
  const calibrate = useCalibration();

  return (
    <div className="surface rounded-3xl p-6">
      <h3 className="text-h2 text-text">Hızlı İşlemler</h3>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          onClick={calibrate}
          className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-border bg-[rgb(var(--surface)/0.4)] py-5 transition-all hover:bg-[rgb(var(--surface)/0.7)] hover:border-border-strong active:scale-[0.98]"
        >
          <Crosshair className="h-5 w-5 text-text-secondary transition-colors group-hover:text-accent-bright" />
          <span className="text-[14px] font-medium text-text">Kalibrasyon</span>
        </button>

        <button
          onClick={onOpenThresholds}
          className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-accent/30 bg-accent/10 py-5 transition-all hover:bg-accent/15 active:scale-[0.98]"
        >
          <Sliders className="h-5 w-5 text-accent-bright" />
          <span className="text-[14px] font-medium text-text">Eşik Ayarları</span>
        </button>
      </div>
    </div>
  );
}
