export const tokens = {
  color: {
    bg: '#050816',
    bgSecondary: '#0B1120',
    surface: 'rgba(20, 28, 45, 0.5)',
    border: 'rgba(148, 163, 184, 0.08)',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    accent: '#3B82F6',
    accentBright: '#60A5FA',
    good: '#10B981',
    warn: '#F59E0B',
    bad: '#EF4444',
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  motion: {
    fast: 0.16,
    base: 0.24,
    slow: 0.36,
    ease: [0.22, 1, 0.36, 1] as const,
  },
} as const;

export type Tokens = typeof tokens;
