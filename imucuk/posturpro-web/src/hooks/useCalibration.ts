'use client';

import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';
import { toast } from '@/stores/toastStore';

export function useCalibration() {
  return () => {
    const raw = useSensors.getState().raw;
    const offsets = {
      A: raw.A
        ? { pitch: raw.A.pitch, roll: raw.A.roll }
        : { pitch: 0, roll: 0 },
      B: raw.B
        ? { pitch: raw.B.pitch, roll: raw.B.roll }
        : { pitch: 0, roll: 0 },
    };
    useSettings.getState().setOffsets(offsets);
    toast.success('Kalibrasyon tamamlandı', 'Sıfır noktası kaydedildi.');
  };
}
