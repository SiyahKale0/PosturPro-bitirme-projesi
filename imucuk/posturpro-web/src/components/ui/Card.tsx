'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'good' | 'warn' | 'bad' | 'accent' | 'none';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const padMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-7',
};

const glowMap = {
  none: '',
  accent: 'shadow-glow',
  good: 'shadow-glow-good',
  warn: 'shadow-glow-warn',
  bad: 'shadow-glow-bad',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glow = 'none', padding = 'md', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'glass rounded-2xl relative overflow-hidden',
          padMap[padding],
          glowMap[glow],
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
Card.displayName = 'Card';

export function CardTitle({ children, className }: React.PropsWithChildren<{ className?: string }>) {
  return (
    <h3
      className={cn(
        'text-caption uppercase tracking-[0.12em] text-text-muted',
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function CardHeading({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <h2 className={cn('text-h2 text-text', className)}>{children}</h2>
  );
}
