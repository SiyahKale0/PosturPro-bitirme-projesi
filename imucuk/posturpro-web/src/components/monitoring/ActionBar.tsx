'use client';

import { Crosshair, Pause, Play, Sliders } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useCalibration } from '@/hooks/useCalibration';
import { useSensors } from '@/stores/sensorStore';

interface Props {
  onOpenThresholds?: () => void;
}

export function ActionBar({ onOpenThresholds }: Props) {
  const calibrate = useCalibration();
  const paused = useSensors((s) => s.paused);
  const setPaused = useSensors((s) => s.setPaused);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <Button onClick={calibrate} variant="primary" size="lg" className="w-full">
        <Crosshair className="h-4 w-4" />
        Kalibre Et
      </Button>
      <Button
        onClick={() => setPaused(!paused)}
        variant="ghost"
        size="lg"
        className="w-full"
      >
        {paused ? (
          <>
            <Play className="h-4 w-4" /> Devam
          </>
        ) : (
          <>
            <Pause className="h-4 w-4" /> Duraklat
          </>
        )}
      </Button>
      <Button
        onClick={onOpenThresholds}
        variant="outline"
        size="lg"
        className="w-full"
      >
        <Sliders className="h-4 w-4" />
        Eşik Ayarları
      </Button>
    </div>
  );
}
