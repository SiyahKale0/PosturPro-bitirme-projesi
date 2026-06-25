'use client';

import { cn } from '@/lib/utils/cn';

interface Props {
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({
  eyebrow,
  title,
  description,
  children,
  className,
}: Props) {
  return (
    <section
      className={cn(
        'grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5 lg:gap-10 py-7 border-t border-border first:border-t-0',
        className,
      )}
    >
      <header>
        <p className="text-caption uppercase tracking-[0.16em] text-text-muted">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-h2 text-text">{title}</h2>
        {description && (
          <p className="mt-2 text-sm text-text-secondary max-w-xs">
            {description}
          </p>
        )}
      </header>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
