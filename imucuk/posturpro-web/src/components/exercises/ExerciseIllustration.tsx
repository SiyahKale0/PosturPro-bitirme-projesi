'use client';

import { motion } from 'framer-motion';

interface Props {
  variant: string;
  className?: string;
  size?: number;
}

/**
 * Stilize line-art illustrasyonları. Tek dosya, hafif animasyon, sadece SVG.
 */
export function ExerciseIllustration({
  variant,
  className,
  size = 96,
}: Props) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 100 100',
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  if (variant === 'neck-rotate') {
    return (
      <svg {...props} aria-hidden>
        <motion.g
          animate={{ rotate: [0, 14, -14, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50% 30%' }}
        >
          <circle cx="50" cy="26" r="9" />
        </motion.g>
        <path d="M50 35 V60" />
        <path d="M50 60 L40 78 M50 60 L60 78" />
        <path d="M50 40 L36 50 M50 40 L64 50" />
        <path d="M28 16 Q50 8 72 16" strokeDasharray="2 3" opacity="0.5" />
        <path d="M70 14 L74 18 L70 22" opacity="0.5" />
      </svg>
    );
  }

  if (variant === 'neck-bend') {
    return (
      <svg {...props} aria-hidden>
        <motion.g
          animate={{ rotate: [10, -10, 10] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50% 60%' }}
        >
          <circle cx="50" cy="26" r="9" />
          <path d="M50 35 V58" />
        </motion.g>
        <path d="M50 58 L40 78 M50 58 L60 78" />
        <path d="M50 38 L36 50 M50 38 L64 50" />
      </svg>
    );
  }

  if (variant === 'chin-tuck') {
    return (
      <svg {...props} aria-hidden>
        <motion.g
          animate={{ x: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="50" cy="28" r="9" />
        </motion.g>
        <path d="M50 37 V60" />
        <path d="M50 60 L40 80 M50 60 L60 80" />
        <path d="M50 40 L36 52 M50 40 L64 52" />
        <path d="M62 26 L70 26" opacity="0.5" />
        <path d="M70 26 L66 22 M70 26 L66 30" opacity="0.5" />
      </svg>
    );
  }

  if (variant === 'shoulder-ytw') {
    return (
      <svg {...props} aria-hidden>
        <circle cx="50" cy="26" r="8" />
        <path d="M50 34 V58" />
        <path d="M50 58 L42 80 M50 58 L58 80" />
        <motion.path
          d="M50 42 L30 28 M50 42 L70 28"
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50% 42%' }}
        />
      </svg>
    );
  }

  if (variant === 'cat-cow') {
    return (
      <svg {...props} aria-hidden>
        <motion.path
          d="M20 65 Q50 50 80 65"
          animate={{ d: ['M20 65 Q50 50 80 65', 'M20 65 Q50 75 80 65', 'M20 65 Q50 50 80 65'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle cx="80" cy="63" r="6" />
        <path d="M28 65 V80 M40 65 V80 M60 65 V80 M72 65 V80" />
      </svg>
    );
  }

  if (variant === 'brugger') {
    return (
      <svg {...props} aria-hidden>
        <circle cx="50" cy="22" r="8" />
        <path d="M50 30 V52" />
        <motion.path
          d="M50 38 L28 36 M50 38 L72 36"
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50% 38%' }}
        />
        <path d="M50 52 L40 80 M50 52 L60 80" />
      </svg>
    );
  }

  if (variant === 'chest-opener') {
    return (
      <svg {...props} aria-hidden>
        <circle cx="42" cy="26" r="8" />
        <path d="M42 34 V58" />
        <path d="M42 58 L34 80 M42 58 L50 80" />
        <motion.g
          animate={{ rotate: [-12, 6, -12] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '42% 40%' }}
        >
          <path d="M42 40 L70 30" />
          <path d="M70 30 L80 24" />
        </motion.g>
        <path d="M82 18 V60" opacity="0.4" />
      </svg>
    );
  }

  if (variant === 'scap-stab') {
    return (
      <svg {...props} aria-hidden>
        <motion.g
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="22" cy="50" r="7" />
          <path d="M22 57 L22 78" />
          <path d="M22 78 L14 90 M22 78 L30 90" />
          <path d="M22 60 L60 60" />
          <path d="M60 60 L80 50" />
          <path d="M80 50 L86 56" />
        </motion.g>
      </svg>
    );
  }

  // Default
  return (
    <svg {...props} aria-hidden>
      <circle cx="50" cy="50" r="20" />
    </svg>
  );
}
