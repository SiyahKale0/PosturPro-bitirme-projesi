'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ScorePanel } from './ScorePanel';
import { AngleGauge } from './AngleGauge';
import { SystemStatus } from './SystemStatus';
import { BottomStats } from './BottomStats';
import { QuickActions } from './QuickActions';
import { useSensors } from '@/stores/sensorStore';
import { useSettings } from '@/stores/settingsStore';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn';

const Avatar3D = dynamic(
  () => import('./Avatar3D').then((m) => m.Avatar3D),
  {
    ssr: false,
    loading: () => <Skeleton className="absolute inset-0 rounded-3xl" />,
  },
);

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

interface Props {
  onOpenThresholds?: () => void;
}

export function MonitoringView({ onOpenThresholds }: Props) {
  const demoMode = useSettings((s) => s.demoMode);
  const connection = useSensors((s) => s.connection);
  const live = connection.kind === 'open' || demoMode;

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-5 lg:h-full lg:min-h-0"
    >
      {/* Header */}
      <motion.div
        variants={item}
        className="flex items-center justify-between gap-4 shrink-0"
      >
        <div className="flex items-center gap-4">
          <h1 className="text-h1 text-text">Canlı İzleme</h1>
          <span className="inline-flex items-center gap-2 text-[13px] text-text-secondary">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                live
                  ? 'bg-accent-bright shadow-[0_0_8px_rgb(96,165,250,0.7)]'
                  : 'bg-warn shadow-[0_0_8px_rgb(245,158,11,0.7)]',
              )}
              aria-hidden
            />
            {live ? 'Gerçek zamanlı' : 'Bekleniyor'}
          </span>
        </div>
      </motion.div>

      {/* Main grid — sağ panel daha geniş, flex ile ekranı doldur */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_460px] gap-5 lg:flex-1 lg:min-h-0">
        {/* LEFT: 3D + angles + bottom stats */}
        <motion.div
          variants={item}
          className="flex flex-col gap-5 min-w-0 lg:min-h-0"
        >
          <div className="surface rounded-3xl overflow-hidden lg:flex-1 lg:min-h-0">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] h-full">
              <div className="relative min-h-[440px] lg:min-h-0 lg:h-full">
                <Avatar3D className="absolute inset-0" />
              </div>
              <div className="flex flex-col border-t border-border lg:border-t-0 lg:border-l">
                <div className="flex-1 min-h-0 flex flex-col justify-center">
                  <AngleGauge id="A" />
                </div>
                <div className="border-t border-border" />
                <div className="flex-1 min-h-0 flex flex-col justify-center">
                  <AngleGauge id="B" />
                </div>
              </div>
            </div>
          </div>

          <BottomStats onCalibrationClick={() => {}} />
        </motion.div>

        {/* RIGHT: Score + system + quick actions */}
        <div className="flex flex-col gap-5 lg:min-h-0">
          <motion.div variants={item} className="lg:flex-1 lg:min-h-0">
            <ScorePanel />
          </motion.div>
          <motion.div variants={item} className="shrink-0">
            <SystemStatus />
          </motion.div>
          <motion.div variants={item} className="shrink-0">
            <QuickActions onOpenThresholds={onOpenThresholds} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
