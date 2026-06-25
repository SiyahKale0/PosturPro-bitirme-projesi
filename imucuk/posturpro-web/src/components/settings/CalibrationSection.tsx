'use client';

import { Crosshair, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SettingsSection } from './SettingsSection';
import { useSettings } from '@/stores/settingsStore';
import { useCalibration } from '@/hooks/useCalibration';
import { toast } from '@/stores/toastStore';
import type { SensorId } from '@/types';

export function CalibrationSection() {
  const offsets = useSettings((s) => s.offsets);
  const clearOffsets = useSettings((s) => s.clearOffsets);
  const calibrate = useCalibration();

  const rows: { id: SensorId; label: string }[] = [
    { id: 'A', label: 'Sensör A (Boyun)' },
    { id: 'B', label: 'Sensör B (Sırt)' },
  ];

  return (
    <SettingsSection
      eyebrow="Kalibrasyon"
      title="Sıfır Noktası"
      description="Doğru postürdeyken kalibre edin, böylece açılar buradan ölçülür."
    >
      <Card padding="md" className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {rows.map((r) => (
            <div
              key={r.id}
              className="rounded-xl bg-white/[0.025] border border-border p-3"
            >
              <div className="text-xs uppercase tracking-[0.16em] text-text-muted">
                {r.label}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm tabular font-mono">
                <div>
                  <span className="text-text-muted text-xs">Pitch </span>
                  <span className="text-text">
                    {offsets[r.id].pitch.toFixed(2)}°
                  </span>
                </div>
                <div>
                  <span className="text-text-muted text-xs">Roll </span>
                  <span className="text-text">
                    {offsets[r.id].roll.toFixed(2)}°
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={calibrate} variant="primary">
            <Crosshair className="h-4 w-4" />
            Şu Anki Pozisyonu Sıfır Yap
          </Button>
          <Button
            onClick={() => {
              clearOffsets();
              toast.info('Offsetler temizlendi');
            }}
            variant="ghost"
          >
            <Trash2 className="h-4 w-4" />
            Temizle
          </Button>
        </div>
      </Card>
    </SettingsSection>
  );
}
