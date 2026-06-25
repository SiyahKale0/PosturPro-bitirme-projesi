'use client';

import { useEffect, useState } from 'react';
import { Clock, Bell, Crosshair } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useSession } from '@/stores/sessionStore';
import { useSettings } from '@/stores/settingsStore';

function formatDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function SessionStats() {
  const startedAt = useSession((s) => s.startedAt);
  const lastAlertAt = useSession((s) => s.lastAlertAt);
  const lastAlertMessage = useSession((s) => s.lastAlertMessage);
  const offsets = useSettings((s) => s.offsets);
  const hasCal = offsets.A.pitch !== 0 || offsets.B.pitch !== 0;

  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <Stat
        icon={<Crosshair className="h-4 w-4" />}
        label="Kalibrasyon"
        value={hasCal ? 'Tamamlandı' : 'Yapılmadı'}
        tone={hasCal ? 'good' : 'muted'}
        meta={hasCal ? 'Az önce' : '—'}
      />
      <Stat
        icon={<Clock className="h-4 w-4" />}
        label="Oturum Süresi"
        value={formatDuration(now - startedAt)}
        tone="muted"
        meta="Bugün"
        mono
      />
      <Stat
        icon={<Bell className="h-4 w-4" />}
        label="Son Uyarı"
        value={lastAlertMessage ?? 'Uyarı yok'}
        tone={lastAlertMessage ? 'warn' : 'muted'}
        meta={lastAlertAt ? timeAgo(lastAlertAt, now) : '—'}
      />
    </div>
  );
}

function timeAgo(ts: number, now: number) {
  const s = Math.floor((now - ts) / 1000);
  if (s < 60) return `${s} sn önce`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} dk önce`;
  const h = Math.floor(m / 60);
  return `${h} sa önce`;
}

interface StatProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  meta?: string;
  tone?: 'good' | 'warn' | 'bad' | 'muted';
  mono?: boolean;
}

function Stat({ icon, label, value, meta, tone = 'muted', mono }: StatProps) {
  const toneClass = {
    good: 'text-good',
    warn: 'text-warn',
    bad: 'text-bad',
    muted: 'text-text',
  }[tone];
  return (
    <Card padding="md" className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] border border-border text-text-secondary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-[0.14em] text-text-muted">
          {label}
        </div>
        <div
          className={`${toneClass} text-base font-semibold truncate ${
            mono ? 'tabular font-mono' : ''
          }`}
        >
          {value}
        </div>
        {meta && (
          <div className="text-[11px] text-text-muted truncate">{meta}</div>
        )}
      </div>
    </Card>
  );
}
