'use client';

import { useEffect, useState } from 'react';
import { Crosshair, Clock, Bell } from 'lucide-react';
import { useSession } from '@/stores/sessionStore';
import { useSettings } from '@/stores/settingsStore';

function formatDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function timeAgo(ts: number, now: number) {
  const s = Math.floor((now - ts) / 1000);
  if (s < 60) return `${s} sn önce`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} dk önce`;
  const h = Math.floor(m / 60);
  return `${h} sa önce`;
}

function timeOfDay(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface Props {
  onCalibrationClick?: () => void;
}

export function BottomStats({ onCalibrationClick }: Props) {
  const startedAt = useSession((s) => s.startedAt);
  const lastAlertAt = useSession((s) => s.lastAlertAt);
  const lastAlertMessage = useSession((s) => s.lastAlertMessage);
  const offsets = useSettings((s) => s.offsets);

  const hasCal =
    offsets.A.pitch !== 0 ||
    offsets.A.roll !== 0 ||
    offsets.B.pitch !== 0 ||
    offsets.B.roll !== 0;

  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <Item
        icon={<Crosshair className="h-[18px] w-[18px]" />}
        iconColor="text-text-muted"
        label="Kalibrasyon"
        value={hasCal ? 'Tamamlandı' : 'Yapılmadı'}
        valueClass={hasCal ? 'text-good' : 'text-warn'}
        meta={hasCal ? '2 dk önce' : 'Şimdi yap'}
        onClick={onCalibrationClick}
      />
      <Item
        icon={<Clock className="h-[18px] w-[18px]" />}
        iconColor="text-text-muted"
        label="Oturma Süresi"
        value={formatDuration(now - startedAt)}
        valueClass="text-text font-mono"
        valueSize="text-[26px]"
        meta="Bugün"
      />
      <Item
        icon={<Bell className="h-[18px] w-[18px]" />}
        iconColor={lastAlertMessage ? 'text-warn' : 'text-text-muted'}
        label="Son Uyarı"
        value={lastAlertMessage ?? 'Uyarı yok'}
        valueClass={lastAlertMessage ? 'text-warn' : 'text-text-muted'}
        valueSize="text-sm"
        meta={lastAlertAt ? `${timeOfDay(lastAlertAt)} (${timeAgo(lastAlertAt, now)})` : '—'}
      />
    </div>
  );
}

interface ItemProps {
  icon: React.ReactNode;
  iconColor?: string;
  label: string;
  value: string;
  valueClass?: string;
  valueSize?: string;
  meta?: string;
  onClick?: () => void;
}

function Item({
  icon,
  iconColor,
  label,
  value,
  valueClass = 'text-text',
  valueSize = 'text-base font-semibold',
  meta,
  onClick,
}: ItemProps) {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      onClick={onClick}
      className={`surface rounded-2xl p-4 flex items-start gap-4 text-left ${
        onClick ? 'transition-colors hover:bg-[rgb(var(--surface)/0.7)]' : ''
      }`}
    >
      <div className={`mt-1 ${iconColor ?? 'text-text-muted'}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-[0.14em] text-text-muted">
          {label}
        </div>
        <div className={`mt-1 ${valueSize} ${valueClass} truncate tabular`}>
          {value}
        </div>
        {meta && (
          <div className="text-[11px] text-text-muted mt-0.5 truncate">
            {meta}
          </div>
        )}
      </div>
    </Component>
  );
}
