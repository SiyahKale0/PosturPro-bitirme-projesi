'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export function Skeleton({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'shimmer rounded-xl bg-white/[0.05]',
        className,
      )}
      {...rest}
    />
  );
}
