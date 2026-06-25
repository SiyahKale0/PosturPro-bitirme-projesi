'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSensors } from '@/stores/sensorStore';
import { scoreBand } from '@/lib/posture/scoring';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils/cn';

export function ScorePanel() {
  const score = useSensors((s) => s.score);
  const animated = useAnimatedNumber(score, 0.55);
  const band = scoreBand(score);
  const history = useScoreHistory();

  return (
    <div className="surface rounded-3xl p-6 h-full flex flex-col min-h-0">
      <div className="flex items-start justify-between gap-3 shrink-0">
        <h3 className="text-h2 text-text">Postür Skoru</h3>
        <span className="text-[12px] text-text-muted">Son 60 saniye</span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              'font-mono tabular leading-none transition-colors duration-300',
              'text-[72px] font-semibold',
              band.color === 'good' && 'text-text',
              band.color === 'warn' && 'text-warn',
              band.color === 'bad' && 'text-bad',
            )}
          >
            {Math.round(animated)}
          </span>
          <span className="text-text-muted text-xl">/100</span>
        </div>
        <div className="mb-2.5">
          <Badge tone={band.color} dot size="md">
            {band.label}
          </Badge>
        </div>
      </div>

      {/* Gradient progress bar */}
      <div className="mt-4">
        <div className="relative h-1.5 rounded-full bg-[rgb(var(--border)/0.1)] overflow-hidden">
          <div
            className="absolute inset-0 bg-gradient-to-r from-bad via-warn to-good"
            style={{
              clipPath: `inset(0 ${100 - Math.max(2, animated)}% 0 0)`,
            }}
          />
        </div>
      </div>

      {/* Sparkline — kart yüksekliğine göre genişler */}
      <div className="flex-1 min-h-[110px] mt-5">
        <Sparkline data={history} band={band.color} />
      </div>
    </div>
  );
}

function Sparkline({
  data,
  band,
}: {
  data: number[];
  band: 'good' | 'warn' | 'bad';
}) {
  const w = 320;
  const h = 110;
  if (data.length < 2) {
    return (
      <div className="h-full min-h-[110px] rounded-xl bg-[rgb(var(--border)/0.04)] flex items-center justify-center text-xs text-text-muted">
        Veri toplanıyor…
      </div>
    );
  }
  const min = 0;
  const max = 100;
  const step = w / Math.max(data.length - 1, 1);
  const points = data
    .map((v, i) => {
      const x = i * step;
      const y = h - ((v - min) / (max - min)) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const stroke =
    band === 'good' ? 'var(--good)' : band === 'warn' ? 'var(--warn)' : 'var(--bad)';

  return (
    <div className="relative h-full flex flex-col">
      {/* Y-axis labels + chart */}
      <div className="relative flex-1 min-h-0">
        <div className="absolute left-0 top-0 bottom-0 w-7 flex flex-col justify-between text-[10px] text-text-muted text-right pr-1 tabular pointer-events-none">
          <span>100</span>
          <span>75</span>
          <span>25</span>
          <span>0</span>
        </div>
        <div className="ml-8 h-full">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden
          >
            <defs>
              <linearGradient id="sparkGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
                <stop offset="100%" stopColor={stroke} stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((p) => (
              <line
                key={p}
                x1="0"
                x2={w}
                y1={h * p}
                y2={h * p}
                stroke="rgb(var(--border) / 0.18)"
                strokeDasharray="2 4"
              />
            ))}
            <polygon
              points={`0,${h} ${points} ${w},${h}`}
              fill="url(#sparkGrad)"
            />
            <polyline
              points={points}
              fill="none"
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="ml-8 mt-1.5 flex justify-between text-[10px] text-text-muted shrink-0">
        <span>-60s</span>
        <span>-45s</span>
        <span>-30s</span>
        <span>-15s</span>
        <span>Şimdi</span>
      </div>
    </div>
  );
}

function useScoreHistory(intervalMs = 1000, points = 60) {
  const score = useSensors((s) => s.score);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    const id = setInterval(() => {
      setHistory((prev) => {
        const next = [...prev, score];
        if (next.length > points) next.shift();
        return next;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, points, score]);

  return history;
}
