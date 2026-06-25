'use client';

import { useState } from 'react';
import { ChevronDown, Download, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { SettingsSection } from './SettingsSection';
import { useSettings } from '@/stores/settingsStore';
import { useSensors } from '@/stores/sensorStore';
import { toast } from '@/stores/toastStore';

export function DeveloperPanel() {
  const showRaw = useSettings((s) => s.showRaw);
  const setShowRaw = useSettings((s) => s.setShowRaw);
  const rawLog = useSensors((s) => s.rawLog);
  const clearLog = useSensors((s) => s.clearLog);
  const [expanded, setExpanded] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(rawLog, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `posturpro-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Log dışa aktarıldı');
  };

  return (
    <SettingsSection
      eyebrow="Geliştirici"
      title="Ham Veri & Diagnostik"
      description="Sensörden gelen ham mesajları inceleyin ve dışa aktarın."
    >
      <Card padding="md" className="space-y-4">
        <Toggle
          checked={showRaw}
          onChange={setShowRaw}
          label="Ham mesajları göster"
          description="Son 200 sensör paketi."
        />

        {showRaw && (
          <>
            <div className="flex flex-wrap gap-2">
              <Button onClick={exportJson} variant="ghost" size="sm">
                <Download className="h-3.5 w-3.5" />
                JSON İndir
              </Button>
              <Button onClick={clearLog} variant="ghost" size="sm">
                <Trash2 className="h-3.5 w-3.5" />
                Temizle
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-bg-secondary/70 overflow-hidden">
              <button
                onClick={() => setExpanded(!expanded)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-xs text-text-secondary hover:text-text transition-colors"
              >
                <span>
                  Mesaj akışı ({rawLog.length})
                </span>
                <motion.span
                  animate={{ rotate: expanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden border-t border-border"
                  >
                    <div className="max-h-80 overflow-y-auto p-2 font-mono text-[11px] leading-relaxed">
                      {rawLog.length === 0 ? (
                        <div className="p-2 text-text-muted">
                          Henüz veri yok.
                        </div>
                      ) : (
                        rawLog
                          .slice()
                          .reverse()
                          .map((r, i) => (
                            <div
                              key={`${r.ts}-${i}`}
                              className="px-2 py-1 rounded hover:bg-white/[0.03]"
                            >
                              <span className="text-text-muted">
                                {new Date(r.ts).toLocaleTimeString()}
                              </span>{' '}
                              <span className="text-accent-bright">
                                {r.id}
                              </span>{' '}
                              <span className="text-text-secondary">
                                pitch=
                              </span>
                              <span className="text-text tabular">
                                {r.pitch.toFixed(2)}
                              </span>{' '}
                              <span className="text-text-secondary">
                                roll=
                              </span>
                              <span className="text-text tabular">
                                {r.roll.toFixed(2)}
                              </span>
                            </div>
                          ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </Card>
    </SettingsSection>
  );
}
