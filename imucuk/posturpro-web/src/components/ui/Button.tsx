'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-medium ring-offset-bg transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.97]',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-b from-accent-bright to-accent text-white shadow-[0_8px_24px_-8px_rgba(59,130,246,0.6)] hover:shadow-[0_12px_32px_-8px_rgba(59,130,246,0.8)] hover:brightness-110',
        ghost:
          'bg-white/[0.03] border border-border text-text hover:bg-white/[0.06] hover:border-border-strong',
        outline:
          'border border-border-strong text-text hover:bg-white/[0.04]',
        danger:
          'bg-gradient-to-b from-red-500 to-red-600 text-white shadow-[0_8px_24px_-8px_rgba(239,68,68,0.6)] hover:brightness-110',
        subtle:
          'bg-white/[0.04] text-text-secondary hover:bg-white/[0.07] hover:text-text',
        link:
          'text-accent-bright hover:text-accent-bright/90 underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-11 px-4',
        lg: 'h-12 px-5 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
