'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useToasts, type ToastTone } from '@/stores/toastStore';
import { cn } from '@/lib/utils/cn';

const iconMap: Record<ToastTone, React.ReactNode> = {
  info: <Info className="h-4 w-4" />,
  success: <CheckCircle2 className="h-4 w-4" />,
  warn: <AlertTriangle className="h-4 w-4" />,
  error: <XCircle className="h-4 w-4" />,
};

const toneStyles: Record<ToastTone, string> = {
  info: 'border-accent/30 text-accent-bright',
  success: 'border-good/30 text-good',
  warn: 'border-warn/30 text-warn',
  error: 'border-bad/30 text-bad',
};

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2 safe-bottom">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 120, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className={cn(
              'glass-strong pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5',
              toneStyles[t.tone],
            )}
          >
            <div className="mt-0.5 shrink-0">{iconMap[t.tone]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-text-secondary">
                  {t.description}
                </p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="shrink-0 text-text-muted hover:text-text transition-colors"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
