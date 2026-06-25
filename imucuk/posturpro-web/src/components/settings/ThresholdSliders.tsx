'use client';

import { Card } from '@/components/ui/Card';
import { Slider } from '@/components/ui/Slider';
import { SettingsSection } from './SettingsSection';
import { useSettings } from '@/stores/settingsStore';

export function ThresholdSliders() {
  const thresholds = useSettings((s) => s.thresholds);
  const setThresholds = useSettings((s) => s.setThresholds);

  return (
    <SettingsSection
      eyebrow="Eşikler"
      title="Uyarı Sınırları"
      description="Hangi açıdan sonra uyarı tetiklensin? Hassasiyet ve yumuşatma da burada."
    >
      <Card padding="md" className="space-y-5">
        <Slider
          label="Boyun Pitch Eşiği"
          min={10}
          max={45}
          step={1}
          value={thresholds.neckLimit}
          onChange={(v) => setThresholds({ neckLimit: v })}
          format={(v) => `${v}°`}
          hint="Bu açının üzerinde 'kötü' kabul edilir."
        />
        <Slider
          label="Sırt Roll Eşiği"
          min={10}
          max={45}
          step={1}
          value={thresholds.backLimit}
          onChange={(v) => setThresholds({ backLimit: v })}
          format={(v) => `${v}°`}
        />
        <Slider
          label="Uyarı Süresi"
          min={1}
          max={30}
          step={1}
          value={thresholds.warnDuration}
          onChange={(v) => setThresholds({ warnDuration: v })}
          format={(v) => `${v} sn`}
          hint="Bu süreden fazla aşılırsa uyarı verilir."
        />
      </Card>

      <Card padding="md" className="space-y-5">
        <Slider
          label="Hassasiyet"
          min={0.1}
          max={1.5}
          step={0.05}
          value={thresholds.sensitivity}
          onChange={(v) => setThresholds({ sensitivity: v })}
          format={(v) => v.toFixed(2)}
        />
        <Slider
          label="Yumuşatma"
          min={0}
          max={0.95}
          step={0.05}
          value={thresholds.smoothing}
          onChange={(v) => setThresholds({ smoothing: v })}
          format={(v) => v.toFixed(2)}
          hint="Yüksek değer = daha yumuşak, ama yavaş tepki."
        />
        <Slider
          label="Ölü Bölge"
          min={0}
          max={10}
          step={0.5}
          value={thresholds.deadzone}
          onChange={(v) => setThresholds({ deadzone: v })}
          format={(v) => `${v}°`}
          hint="Bu açının altındaki titreşimler yok sayılır."
        />
      </Card>
    </SettingsSection>
  );
}
