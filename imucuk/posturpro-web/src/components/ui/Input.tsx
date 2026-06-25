'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, leading, trailing, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="text-sm text-text-secondary">{label}</label>
        )}
        <div
          className={cn(
            'group flex items-center gap-2 rounded-2xl border border-border bg-white/[0.02] px-3.5 h-11 transition-colors hover:border-border-strong focus-within:border-accent/60 focus-within:bg-white/[0.04]',
            className,
          )}
        >
          {leading && (
            <span className="text-text-muted shrink-0">{leading}</span>
          )}
          <input
            ref={ref}
            className="flex-1 bg-transparent outline-none text-sm text-text placeholder:text-text-muted/70"
            {...props}
          />
          {trailing && <span className="shrink-0">{trailing}</span>}
        </div>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
      </div>
    );
  },
);
Input.displayName = 'Input';
