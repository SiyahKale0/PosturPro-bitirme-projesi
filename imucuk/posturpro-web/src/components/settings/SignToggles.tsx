'use client';

import { Card } from '@/components/ui/Card';
import { Toggle } from '@/components/ui/Toggle';
import { SettingsSection } from './SettingsSection';
import { useSettings } from '@/stores/settingsStore';

export function SignToggles() {
  const signs = useSettings((s) => s.signs);
  const setSigns = useSettings((s) => s.setSigns);
  const autoRotate = useSettings((s) => s.autoRotate);
  const setAutoRotate = useSettings((s) => s.setAutoRotate);
  const reducedMotion = useSettings((s) => s.reducedMotion);
  const setReducedMotion = useSettings((s) => s.setReducedMotion);
  const hapticEnabled = useSettings((s) => s.hapticEnabled);
  const setHapticEnabled = useSettings((s) => s.setHapticEnabled);
  const soundEnabled = useSettings((s) => s.soundEnabled);
  const setSoundEnabled = useSettings((s) => s.setSoundEnabled);

  return (
    <>
      <SettingsSection
        eyebrow="Yön / Sign"
        title="Sensör Yönü"
        description="Sensör baş aşağı veya yanlış yönlendirilmişse buradan tersine çevirin."
      >
        <Card padding="md" className="space-y-4">
          <Toggle
            checked={signs.pitchSign === 1}
            onChange={(v) => setSigns({ pitchSign: v ? 1 : -1 })}
            label="Pitch ters"
            description="Sensör eğildiğinde avatar ters yönde eğiliyorsa açın."
          />
          <Toggle
            checked={signs.rollSign === -1}
            onChange={(v) => setSigns({ rollSign: v ? -1 : 1 })}
            label="Roll ters"
            description="Yana eğim aksi yönde algılanıyorsa açın."
          />
        </Card>
      </SettingsSection>

      <SettingsSection
        eyebrow="Görsel ve Geribildirim"
        title="Deneyim"
        description="3D sahne ve bildirimlerle ilgili tercihleriniz."
      >
        <Card padding="md" className="space-y-4">
          <Toggle
            checked={autoRotate}
            onChange={setAutoRotate}
            label="3D Otomatik Döndür"
            description="Avatar yavaşça döner."
          />
          <Toggle
            checked={reducedMotion}
            onChange={setReducedMotion}
            label="Hareketi Azalt"
            description="Animasyonları minimuma indir."
          />
          <Toggle
            checked={hapticEnabled}
            onChange={setHapticEnabled}
            label="Mobil Titreşim"
            description="Kötü postürde telefon titreşimi."
          />
          <Toggle
            checked={soundEnabled}
            onChange={setSoundEnabled}
            label="Ses Bildirimleri"
            description="Uyarılar için ince 'ting' sesi."
          />
        </Card>
      </SettingsSection>
    </>
  );
}
