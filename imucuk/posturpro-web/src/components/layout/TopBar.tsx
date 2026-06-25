'use client';

import { Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from '@/stores/settingsStore';

export function TopBar() {
  const theme = useSettings((s) => s.theme);
  const toggle = useSettings((s) => s.toggleTheme);

  return (
    <div className="hidden lg:flex absolute top-7 right-8 z-20 items-center gap-4">
      <button
        onClick={toggle}
        aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-text-secondary hover:text-text hover:bg-[rgb(var(--border)/0.08)] transition-colors"
      >
        <AnimatePresence mode="wait" initial={false}>
          {theme === 'dark' ? (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              <Sun className="h-[18px] w-[18px]" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: 90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -90, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              <Moon className="h-[18px] w-[18px]" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <div
        aria-label="Kullanıcı"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-[rgb(var(--surface)/0.5)] backdrop-blur-md text-sm font-medium text-text"
      >
        YK
      </div>
    </div>
  );
}
