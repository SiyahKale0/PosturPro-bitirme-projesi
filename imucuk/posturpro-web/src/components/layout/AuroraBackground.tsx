'use client';

/**
 * Minimal, statik arka plan. Eski "aurora blob + grain" yerine
 * sadece hafif radyal degrade — light mode'da da temiz görünür.
 */
export function AuroraBackground() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      {/* Tek bir hafif accent radyal — tema değişkenleriyle uyumlu */}
      <div
        className="absolute inset-0 opacity-40 dark:opacity-50"
        style={{
          background:
            'radial-gradient(900px 500px at 18% 100%, rgb(59 130 246 / 0.10), transparent 65%)',
        }}
      />
    </div>
  );
}
