'use client';

import { Activity, Dumbbell, Settings as Cog, Wifi, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from './Logo';
import { cn } from '@/lib/utils/cn';
import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';
import type { TabId } from './tabs';

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'monitor', label: 'Canlı İzleme', icon: <Activity className="h-5 w-5" /> },
  { id: 'exercises', label: 'Egzersizler', icon: <Dumbbell className="h-5 w-5" /> },
  { id: 'settings', label: 'Ayarlar', icon: <Cog className="h-5 w-5" /> },
];

interface Props {
  active: TabId;
  onChange: (id: TabId) => void;
}

export function Sidebar({ active, onChange }: Props) {
  const connection = useSensors((s) => s.connection);
  const demoMode = useSettings((s) => s.demoMode);
  const wsUrl = useSettings((s) => s.wsUrl);

  const isConnected = connection.kind === 'open' || demoMode;

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-[240px] flex-col border-r border-border bg-bg/95 backdrop-blur-xl z-30">
      <div className="px-6 pt-6 pb-8">
        <Logo />
      </div>

      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.id === active;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onChange(item.id)}
                  className={cn(
                    'relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-all',
                    isActive ? 'nav-item-active' : 'nav-item',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-pill"
                      className="absolute inset-0 rounded-xl"
                      style={{
                        background: 'rgb(59 130 246 / 0.10)',
                        border: '1px solid rgb(59 130 246 / 0.18)',
                      }}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative shrink-0">{item.icon}</span>
                  <span className="relative">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-5 border-t border-border">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0 mt-[5px]">
            <span
              className={cn(
                'absolute inset-0 rounded-full',
                isConnected && 'bg-good/40 animate-ping',
              )}
              aria-hidden
            />
            <span
              className={cn(
                'relative block h-3 w-3 rounded-full',
                isConnected ? 'bg-good shadow-[0_0_8px_rgb(16,185,129,0.7)]' : 'bg-bad',
              )}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[15px] font-medium text-text">
              {isConnected ? (
                <>
                  <Wifi className="h-4 w-4 text-good" />
                  {demoMode ? 'Demo Modu' : 'Bağlı'}
                </>
              ) : (
                <>
                  <WifiOff className="h-4 w-4 text-bad" />
                  Bağlı değil
                </>
              )}
            </div>
            <div className="mt-0.5 text-[12px] text-text-muted font-mono truncate" title={wsUrl}>
              {wsUrl.replace(/^wss?:\/\//, '')}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
