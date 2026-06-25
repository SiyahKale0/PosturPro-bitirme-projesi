'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'good' | 'warn' | 'bad';
  dot?: boolean;
  size?: 'sm' | 'md';
}

const toneMap = {
  neutral: 'bg-white/[0.05] text-text-secondary border-white/10',
  accent: 'bg-accent/10 text-accent-bright border-accent/30',
  good: 'bg-good/10 text-good border-good/30',
  warn: 'bg-warn/10 text-warn border-warn/30',
  bad: 'bg-bad/10 text-bad border-bad/30',
};

const dotMap = {
  neutral: 'bg-text-secondary',
  accent: 'bg-accent-bright shadow-[0_0_8px_rgba(96,165,250,0.7)]',
  good: 'bg-good shadow-[0_0_8px_rgba(16,185,129,0.7)]',
  warn: 'bg-warn shadow-[0_0_8px_rgba(245,158,11,0.7)]',
  bad: 'bg-bad shadow-[0_0_8px_rgba(239,68,68,0.7)]',
};

export function Badge({
  className,
  tone = 'neutral',
  dot,
  size = 'sm',
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
        toneMap[tone],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full', dotMap[tone])}
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}
