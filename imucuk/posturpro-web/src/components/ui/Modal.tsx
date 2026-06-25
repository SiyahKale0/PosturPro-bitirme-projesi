'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  customHeader?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Mobil → alttan açılan sheet (drag handle, rounded-top)
 * Masaüstü → ortalanmış modal (rounded-3xl, fade-scale)
 * Backdrop her zaman koyu + blur (arka plan içeriği görünmez)
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  customHeader,
  children,
  footer,
  className,
  bodyClassName,
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 safe-top">
          {/* Görünmez click layer — sadece dış tıklamayla kapatma için */}
          <div
            onClick={onClose}
            className="absolute inset-0 bg-transparent"
            aria-hidden
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className={cn(
              'relative w-full max-w-lg flex flex-col overflow-hidden',
              'bg-bg-secondary border border-border-strong shadow-[0_-20px_60px_-10px_rgba(0,0,0,0.6)] sm:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.55)]',
              'rounded-t-[28px] sm:rounded-[24px]',
              // Mobil: minimum 85dvh ile her zaman dolu sheet; max 100dvh viewport
              'h-[88dvh] sm:h-auto',
              'sm:max-h-[88dvh]',
              className,
            )}
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="h-1 w-10 rounded-full bg-text-muted/40" />
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              aria-label="Kapat"
              className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[rgb(var(--surface)/0.7)] text-text-secondary hover:bg-[rgb(var(--surface)/0.9)] hover:text-text transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            {customHeader ? (
              <div className="shrink-0">{customHeader}</div>
            ) : (title || description) ? (
              <div className="shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-3 sm:pb-4">
                {title && (
                  <h2 className="text-h2 sm:text-h1 text-text pr-12">{title}</h2>
                )}
                {description && (
                  <p className="mt-1 text-sm text-text-secondary">{description}</p>
                )}
              </div>
            ) : null}

            {/* Body (scrollable) — content kendi padding'ini yönetir */}
            <div
              className={cn(
                'flex-1 min-h-0 overflow-y-auto no-scrollbar',
                bodyClassName,
              )}
            >
              {children}
            </div>

            {/* Sticky footer */}
            {footer && (
              <div className="shrink-0 border-t border-border bg-[rgb(var(--surface)/0.5)] backdrop-blur-md px-5 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-end gap-2 safe-bottom">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
