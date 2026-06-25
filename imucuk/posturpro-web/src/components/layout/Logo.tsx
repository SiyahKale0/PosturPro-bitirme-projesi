'use client';

import { cn } from '@/lib/utils/cn';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-accent-bright via-accent to-violet-500 shadow-[0_8px_24px_-6px_rgba(59,130,246,0.6)]" />
        <div className="absolute inset-[1.5px] rounded-[10px] bg-bg/60 backdrop-blur-sm" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="absolute inset-0 m-auto h-5 w-5 text-accent-bright"
          aria-hidden
        >
          <path
            d="M12 3c-.6 1.4-1.6 2.5-2.8 3.2-1.4.8-2.2 1.6-2.2 3.3 0 1.8 1 2.7 2 3.5.9.7 1.8 1.4 2 3"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 15c.2 1.6 1.1 2.3 2 3 1 .8 2 1.7 2 3.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="12"
            cy="3.5"
            r="1.1"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none gap-0.5">
        <span className="text-[16px] font-semibold tracking-tight text-text">
          Postür
          <span className="ml-1 text-text-secondary font-normal">Pro</span>
        </span>
        <span className="text-[10px] tracking-[0.16em] uppercase text-text-muted">
          Akıllı İzleme
        </span>
      </div>
    </div>
  );
}
