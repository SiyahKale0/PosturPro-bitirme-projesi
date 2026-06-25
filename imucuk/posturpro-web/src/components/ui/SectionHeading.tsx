'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  trailing?: React.ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  trailing,
  className,
}: Props) {
  return (
    <div className={cn('flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && (
          <p className="text-caption uppercase tracking-[0.16em] text-text-muted">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1.5 text-h1 text-text">{title}</h1>
        {description && (
          <p className="mt-1.5 text-sm text-text-secondary max-w-prose">
            {description}
          </p>
        )}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}
