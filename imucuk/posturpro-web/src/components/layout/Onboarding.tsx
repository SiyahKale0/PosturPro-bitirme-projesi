'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Sparkles,
  Crosshair,
  ChevronRight,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSettings } from '@/stores/settingsStore';

const steps = [
  {
    icon: <Sparkles className="h-7 w-7" />,
    title: 'Postür Pro\'ya hoş geldiniz',
    description:
      'Boyun ve sırt sensörleriyle duruşunuzu gerçek zamanlı izleyin. Demo modu sayesinde sensör olmadan da deneyebilirsiniz.',
  },
  {
    icon: <Activity className="h-7 w-7" />,
    title: '3D Avatar canlı yansıtır',
    description:
      'Boyun (A) ve sırt (B) açıları 3D karaktere anlık aktarılır. Sağdaki skor, son 60 saniyenin özetidir.',
  },
  {
    icon: <Crosshair className="h-7 w-7" />,
    title: 'Önce kalibre edin',
    description:
      'Doğru duruş pozisyonunda Kalibre Et\'e basın. Bundan sonraki tüm açılar bu sıfır noktasından ölçülür.',
  },
];

export function Onboarding() {
  const done = useSettings((s) => s.onboardingDone);
  const finish = useSettings((s) => s.finishOnboarding);
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!done) {
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [done]);

  const close = () => {
    setOpen(false);
    finish();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-bg/75 backdrop-blur-xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="glass-strong relative w-full max-w-md rounded-3xl border border-border-strong overflow-hidden"
          >
            <button
              onClick={close}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.04] text-text-secondary hover:text-text"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Glow */}
            <div
              className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 opacity-60 blur-3xl pointer-events-none"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(59,130,246,0.5), transparent)',
              }}
              aria-hidden
            />

            <div className="relative p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.32 }}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-bright via-accent to-violet-500 text-white shadow-glow">
                    {steps[idx]!.icon}
                  </div>
                  <h2 className="mt-5 text-h1 text-text">
                    {steps[idx]!.title}
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                    {steps[idx]!.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-7 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {steps.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === idx
                          ? 'w-8 bg-accent-bright'
                          : 'w-1.5 bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={close}>
                    Atla
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (idx === steps.length - 1) close();
                      else setIdx(idx + 1);
                    }}
                  >
                    {idx === steps.length - 1 ? 'Başla' : 'İleri'}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
