import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['class', '.theme-dark'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: 'var(--bg)',
          secondary: 'var(--bg-secondary)',
        },
        text: {
          DEFAULT: 'var(--text)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          bright: 'var(--accent-bright)',
        },
        good: 'var(--good)',
        warn: 'var(--warn)',
        bad: 'var(--bad)',
        border: {
          DEFAULT: 'rgb(var(--border) / var(--border-alpha))',
          strong: 'rgb(var(--border) / var(--border-strong-alpha))',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        display: ['52px', { lineHeight: '1', letterSpacing: '-0.04em', fontWeight: '700' }],
        h1: ['28px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '600' }],
        h2: ['18px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        body: ['14px', { lineHeight: '1.5' }],
        caption: ['11px', { lineHeight: '1.4', letterSpacing: '0.08em', fontWeight: '500' }],
      },
      borderRadius: {
        '2xl': '14px',
        '3xl': '20px',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
        'pulse-glow': 'pulseGlow 2.4s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
        breath: 'breath 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.5', filter: 'blur(40px)' },
          '50%': { opacity: '0.9', filter: 'blur(56px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        breath: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgb(59 130 246 / 0.18), 0 8px 32px rgb(59 130 246 / 0.18)',
        'glow-good': '0 0 0 1px rgb(16 185 129 / 0.18), 0 8px 32px rgb(16 185 129 / 0.18)',
        'glow-warn': '0 0 0 1px rgb(245 158 11 / 0.18), 0 8px 32px rgb(245 158 11 / 0.18)',
        'glow-bad': '0 0 0 1px rgb(239 68 68 / 0.18), 0 8px 32px rgb(239 68 68 / 0.18)',
        card: 'var(--shadow-card)',
      },
    },
  },
  plugins: [],
};

export default config;
