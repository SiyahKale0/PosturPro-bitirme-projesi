'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { BottomTabs } from '@/components/layout/BottomTabs';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MonitoringView } from '@/components/monitoring/MonitoringView';
import { ExercisesView } from '@/components/exercises/ExercisesView';
import { SettingsView } from '@/components/settings/SettingsView';
import { Toaster } from '@/components/ui/Toaster';
import { Onboarding } from '@/components/layout/Onboarding';
import { useWebSocketBridge } from '@/hooks/useWebSocket';
import type { TabId } from '@/components/layout/tabs';

const variants = {
  enter: { opacity: 0, y: 12 },
  center: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function HomePage() {
  const [tab, setTab] = useState<TabId>('monitor');
  useWebSocketBridge();

  return (
    <div className="relative min-h-dvh">
      <Sidebar active={tab} onChange={setTab} />
      <MobileHeader />
      <TopBar />

      <main className="lg:pl-[240px] pt-0 pb-28 lg:pb-0 min-h-dvh lg:h-dvh lg:overflow-hidden">
        <div className="w-full h-full px-4 sm:px-6 lg:px-10 pt-6 lg:pt-7 lg:pb-7 lg:pr-[110px] lg:flex lg:flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              className="lg:flex-1 lg:min-h-0 lg:flex lg:flex-col"
            >
              {tab === 'monitor' && (
                <MonitoringView onOpenThresholds={() => setTab('settings')} />
              )}
              {tab === 'exercises' && (
                <div className="lg:h-full lg:overflow-y-auto lg:pr-2 -mr-2">
                  <ExercisesView />
                </div>
              )}
              {tab === 'settings' && (
                <div className="lg:h-full lg:overflow-y-auto lg:pr-2 -mr-2">
                  <SettingsView />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <BottomTabs active={tab} onChange={setTab} />
      <Toaster />
      <Onboarding />
    </div>
  );
}
