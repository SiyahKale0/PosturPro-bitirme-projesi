'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';
import { Badge } from '@/components/ui/Badge';

export function ConnectionBadge({ compact = false }: { compact?: boolean }) {
  const connection = useSensors((s) => s.connection);
  const demoMode = useSettings((s) => s.demoMode);

  let tone: 'good' | 'warn' | 'bad' | 'accent' = 'warn';
  let label = 'Bağlanıyor';
  let icon: React.ReactNode = (
    <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
  );

  if (demoMode) {
    tone = 'accent';
    label = 'Demo Modu';
    icon = <Wifi className="h-3 w-3" aria-hidden />;
  } else if (connection.kind === 'open') {
    tone = 'good';
    label = 'Bağlı';
    icon = <Wifi className="h-3 w-3" aria-hidden />;
  } else if (connection.kind === 'error' || connection.kind === 'closed') {
    tone = 'bad';
    label = 'Bağlı değil';
    icon = <WifiOff className="h-3 w-3" aria-hidden />;
  } else if (connection.kind === 'idle') {
    tone = 'warn';
    label = 'Bekliyor';
  }

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={`${tone}-${label}`}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 4 }}
        transition={{ duration: 0.18 }}
      >
        <Badge tone={tone} dot size={compact ? 'sm' : 'md'}>
          {icon}
          {label}
        </Badge>
      </motion.span>
    </AnimatePresence>
  );
}
