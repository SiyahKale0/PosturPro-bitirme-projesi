'use client';

import { Sun, Moon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from './Logo';
import { ConnectionBadge } from '@/components/status/ConnectionBadge';
import { useSettings } from '@/stores/settingsStore';

export function MobileHeader() {
  const theme = useSettings((s) => s.theme);
  const toggle = useSettings((s) => s.toggleTheme);
  return (
    <header className="lg:hidden sticky top-0 z-30 safe-top">
      <div className="absolute inset-0 bg-bg/85 backdrop-blur-xl border-b border-border" />
      <div className="relative flex items-center justify-between px-4 h-14">
        <Logo />
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Tema değiştir"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-secondary/60 text-text-secondary hover:text-text"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
                  transition={{ duration: 0.18 }}
                >
                  <Sun className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ opacity: 0, scale: 0.5, rotate: 90 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.5, rotate: -90 }}
                  transition={{ duration: 0.18 }}
                >
                  <Moon className="h-4 w-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <ConnectionBadge compact />
        </div>
      </div>
    </header>
  );
}
