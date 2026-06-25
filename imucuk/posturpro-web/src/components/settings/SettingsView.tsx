'use client';

import { motion } from 'framer-motion';
import { ConnectionSection } from './ConnectionSection';
import { CalibrationSection } from './CalibrationSection';
import { ThresholdSliders } from './ThresholdSliders';
import { SignToggles } from './SignToggles';
import { DeveloperPanel } from './DeveloperPanel';

export function SettingsView() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="mb-2">
        <h1 className="text-h1 text-text">Ayarlar</h1>
        <p className="mt-2 text-sm text-text-secondary max-w-prose">
          Bağlantı, kalibrasyon ve uyarı tercihlerinizi buradan yönetin. Tüm
          değişiklikler otomatik olarak kaydedilir.
        </p>
      </header>

      <div>
        <ConnectionSection />
        <CalibrationSection />
        <ThresholdSliders />
        <SignToggles />
        <DeveloperPanel />
      </div>
    </motion.div>
  );
}
