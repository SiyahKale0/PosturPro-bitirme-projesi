'use client';

import { useEffect, useState } from 'react';
import { Server, RefreshCw, Sparkles, Globe } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toggle } from '@/components/ui/Toggle';
import { SettingsSection } from './SettingsSection';
import { useSettings } from '@/stores/settingsStore';
import { useSensors } from '@/stores/sensorStore';
import { ConnectionBadge } from '@/components/status/ConnectionBadge';
import { toast } from '@/stores/toastStore';

export function ConnectionSection() {
  const wsUrl = useSettings((s) => s.wsUrl);
  const setWsUrl = useSettings((s) => s.setWsUrl);
  const demoMode = useSettings((s) => s.demoMode);
  const setDemoMode = useSettings((s) => s.setDemoMode);
  const connection = useSensors((s) => s.connection);
  const requestReconnect = useSensors((s) => s.requestReconnect);

  const [draftUrl, setDraftUrl] = useState(wsUrl);
  useEffect(() => setDraftUrl(wsUrl), [wsUrl]);

  const [host, setHost] = useState<string | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setHost(window.location.hostname);
  }, []);

  return (
    <SettingsSection
      eyebrow="Bağlantı"
      title="WebSocket Sunucusu"
      description="Python köprüsünün dinlediği adres. LAN'dan bağlanmak için cihazın IP'sini girin."
    >
      <Card padding="md" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <Server className="h-4 w-4" /> Durum
          </div>
          <ConnectionBadge />
        </div>

        <Input
          label="Sunucu URL"
          value={draftUrl}
          onChange={(e) => setDraftUrl(e.target.value)}
          placeholder="ws://localhost:8765"
          leading={<Globe className="h-4 w-4" />}
        />

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              setWsUrl(draftUrl);
              toast.success('URL güncellendi', 'Yeniden bağlanılıyor…');
            }}
            disabled={draftUrl === wsUrl || demoMode}
            variant="primary"
          >
            Kaydet & Bağlan
          </Button>
          <Button
            onClick={() => {
              requestReconnect();
              toast.info('Yeniden bağlanılıyor');
            }}
            variant="ghost"
            disabled={demoMode}
          >
            <RefreshCw className="h-4 w-4" />
            Yeniden Bağlan
          </Button>
        </div>

        {host && (
          <div className="rounded-xl bg-white/[0.025] border border-border p-3 text-xs text-text-secondary">
            <p className="text-text-muted">Telefondan açmak için:</p>
            <p className="mt-1 font-mono text-text">
              http://{host}:3000
            </p>
          </div>
        )}
      </Card>

      <Card padding="md">
        <Toggle
          checked={demoMode}
          onChange={(v) => {
            setDemoMode(v);
            if (v) toast.info('Demo modu aktif', 'Simüle veri kullanılıyor.');
          }}
          label="Demo Modu"
          description="Sensör yokken simüle veri ile arayüzü test edin."
        />
        {demoMode && (
          <div className="mt-3 flex items-center gap-2 text-xs text-accent-bright">
            <Sparkles className="h-3.5 w-3.5" /> Sensör verisi simüle ediliyor.
          </div>
        )}
      </Card>

      {connection.kind === 'connecting' && (
        <div className="text-xs text-text-muted">
          Bağlantı deneme #{(connection as { attempt: number }).attempt + 1}
        </div>
      )}
    </SettingsSection>
  );
}
