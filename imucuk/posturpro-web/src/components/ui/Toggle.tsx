'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

export interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
}: ToggleProps) {
  return (
    <label
      className={cn(
        'flex items-center justify-between gap-4 cursor-pointer select-none',
        disabled && 'opacity-50 cursor-not-allowed',
        className,
      )}
    >
      <div className="flex flex-col">
        {label && <span className="text-sm text-text">{label}</span>}
        {description && (
          <span className="text-xs text-text-muted">{description}</span>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border border-border transition-colors duration-200 focus-visible:outline-none',
          checked
            ? 'bg-gradient-to-b from-accent-bright to-accent shadow-[0_4px_16px_-4px_rgba(59,130,246,0.6)]'
            : 'bg-white/[0.04]',
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 700, damping: 38 }}
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.4)]',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
          style={{ marginTop: 2 }}
        />
      </button>
    </label>
  );
}
