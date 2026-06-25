'use client';

import { motion } from 'framer-motion';
import { Activity, Dumbbell, Settings as Cog } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { TabId } from './tabs';

const items: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'monitor', label: 'İzleme', icon: <Activity className="h-5 w-5" /> },
  { id: 'exercises', label: 'Egzersiz', icon: <Dumbbell className="h-5 w-5" /> },
  { id: 'settings', label: 'Ayarlar', icon: <Cog className="h-5 w-5" /> },
];

interface Props {
  active: TabId;
  onChange: (id: TabId) => void;
}

export function BottomTabs({ active, onChange }: Props) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden safe-bottom">
      <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/70 to-transparent backdrop-blur-xl" />
      <div className="relative mx-auto max-w-md p-3">
        <div className="glass-strong relative flex items-center justify-around rounded-2xl border border-border-strong px-2 py-1.5">
          {items.map((item) => {
            const isActive = item.id === active;
            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                className={cn(
                  'relative flex flex-1 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium transition-colors',
                  isActive ? 'text-accent-bright' : 'text-text-muted hover:text-text',
                )}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-tab-bg"
                    className="absolute inset-0 rounded-xl bg-accent-soft"
                    transition={{
                      type: 'spring',
                      stiffness: 380,
                      damping: 32,
                    }}
                  />
                )}
                <span className="relative">{item.icon}</span>
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
