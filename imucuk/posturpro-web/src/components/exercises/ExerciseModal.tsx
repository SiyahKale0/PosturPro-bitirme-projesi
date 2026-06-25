'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  Pause,
  Play,
  RotateCcw,
  Check,
  Clock,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { ExerciseIllustration } from './ExerciseIllustration';
import {
  type Exercise,
  type Phase,
  difficultyLabels,
  categoryLabels,
  totalRoutineSeconds,
} from '@/data/exercises';
import { cn } from '@/lib/utils/cn';

interface Props {
  exercise: Exercise | null;
  onClose: () => void;
}

const difficultyTone: Record<Exercise['difficulty'], string> = {
  easy: 'text-good',
  medium: 'text-warn',
  hard: 'text-bad',
};

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.max(0, sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface RoutineState {
  setIdx: number;
  phaseIdx: number;
  remaining: number;
  resting: boolean;
  restRemaining: number;
  status: 'idle' | 'running' | 'paused' | 'completed';
  elapsedTotal: number;
}

function makeInitialState(ex: Exercise): RoutineState {
  return {
    setIdx: 0,
    phaseIdx: 0,
    remaining: ex.routine.phases[0]?.durationSec ?? 0,
    resting: false,
    restRemaining: 0,
    status: 'idle',
    elapsedTotal: 0,
  };
}

export function ExerciseModal({ exercise, onClose }: Props) {
  const [state, setState] = useState<RoutineState | null>(null);
  const lastTickRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!exercise) return;
    setState(makeInitialState(exercise));
  }, [exercise]);

  useEffect(() => {
    if (!exercise || !state || state.status !== 'running') return;

    lastTickRef.current = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = now - lastTickRef.current;
      lastTickRef.current = now;

      setState((prev) => {
        if (!prev || prev.status !== 'running') return prev;
        const elapsedTotal = prev.elapsedTotal + dt;

        if (prev.resting) {
          const restRem = Math.max(0, prev.restRemaining - dt / 1000);
          if (restRem === 0) {
            const nextSet = prev.setIdx + 1;
            return {
              ...prev,
              resting: false,
              restRemaining: 0,
              setIdx: nextSet,
              phaseIdx: 0,
              remaining: exercise.routine.phases[0]!.durationSec,
              elapsedTotal,
            };
          }
          return { ...prev, restRemaining: restRem, elapsedTotal };
        }

        const remaining = Math.max(0, prev.remaining - dt / 1000);
        if (remaining > 0) {
          return { ...prev, remaining, elapsedTotal };
        }

        const nextPhaseIdx = prev.phaseIdx + 1;
        if (nextPhaseIdx < exercise.routine.phases.length) {
          return {
            ...prev,
            phaseIdx: nextPhaseIdx,
            remaining: exercise.routine.phases[nextPhaseIdx]!.durationSec,
            elapsedTotal,
          };
        }
        if (prev.setIdx + 1 < exercise.routine.sets) {
          return {
            ...prev,
            resting: true,
            restRemaining: exercise.routine.restBetweenSetsSec,
            elapsedTotal,
          };
        }
        return {
          ...prev,
          status: 'completed',
          remaining: 0,
          elapsedTotal,
        };
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [exercise, state?.status]);

  const totalSec = useMemo(
    () => (exercise ? totalRoutineSeconds(exercise.routine) : 0),
    [exercise],
  );

  if (!exercise || !state) {
    return <Modal open={false} onClose={onClose} />;
  }

  const routine = exercise.routine;
  const currentPhase = routine.phases[state.phaseIdx]!;
  const nextPhase =
    routine.phases[state.phaseIdx + 1] ??
    (state.setIdx + 1 < routine.sets ? routine.phases[0] : null);
  const phaseDuration = state.resting
    ? routine.restBetweenSetsSec
    : currentPhase.durationSec;
  const displayRemaining = state.resting
    ? state.restRemaining
    : state.remaining;
  // Countdown stili: başlangıçta dolu, biterken boşalır
  const phasePct = displayRemaining / Math.max(1, phaseDuration);
  const overallPct =
    totalSec > 0 ? Math.min(1, state.elapsedTotal / 1000 / totalSec) : 0;

  const start = () => {
    setState((prev) => (prev ? { ...prev, status: 'running' } : prev));
  };
  const pause = () => {
    setState((prev) => (prev ? { ...prev, status: 'paused' } : prev));
  };
  const reset = () => {
    setState(makeInitialState(exercise));
  };

  const isCompleted = state.status === 'completed';
  const isRunning = state.status === 'running';

  return (
    <Modal
      open={!!exercise}
      onClose={onClose}
      className="max-w-xl"
      footer={
        isCompleted ? (
          <>
            <Button variant="ghost" size="md" onClick={onClose}>
              Kapat
            </Button>
            <Button variant="primary" size="md" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              Tekrar Yap
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="md"
              onClick={reset}
              disabled={state.elapsedTotal === 0}
            >
              <RotateCcw className="h-4 w-4" />
              Sıfırla
            </Button>
            {isRunning ? (
              <Button
                variant="primary"
                size="md"
                onClick={pause}
                className="min-w-[140px]"
              >
                <Pause className="h-4 w-4" />
                Duraklat
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={start}
                className="min-w-[140px]"
              >
                <Play className="h-4 w-4" />
                {state.status === 'paused' ? 'Devam' : 'Başlat'}
              </Button>
            )}
          </>
        )
      }
    >
      {isCompleted ? (
        <CompletedView
          totalSec={Math.round(state.elapsedTotal / 1000)}
          sets={routine.sets}
        />
      ) : (
        <>
          <ImageHero exercise={exercise} totalSec={totalSec} />
          <Stage
            phase={currentPhase}
            nextPhase={nextPhase}
            setIdx={state.setIdx}
            totalSets={routine.sets}
            phaseIdx={state.phaseIdx}
            totalPhases={routine.phases.length}
            phaseDuration={phaseDuration}
            displayRemaining={displayRemaining}
            phasePct={phasePct}
            resting={state.resting}
            overallPct={overallPct}
            running={isRunning}
          />
        </>
      )}
    </Modal>
  );
}

/* ────────────────────────────────────────────────
   IMAGE HERO — büyük görsel + başlık altta
   ──────────────────────────────────────────────── */
function ImageHero({
  exercise,
  totalSec,
}: {
  exercise: Exercise;
  totalSec: number;
}) {
  return (
    <div className="relative">
      {/* Görsel */}
      <div className="relative h-[200px] sm:h-[220px] overflow-hidden">
        {/* Tonlu backdrop */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 80% at 50% 30%, rgb(59 130 246 / 0.14), transparent 70%)',
          }}
        />
        {exercise.image ? (
          <Image
            src={exercise.image}
            alt={exercise.title}
            fill
            sizes="(max-width: 640px) 100vw, 640px"
            className="object-contain p-3"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-accent-bright">
            <ExerciseIllustration variant={exercise.illustration} size={180} />
          </div>
        )}
        {/* Alttan modal arka planına yumuşak geçiş */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg-secondary to-transparent pointer-events-none" />
      </div>

      {/* Başlık + meta */}
      <div className="px-5 sm:px-6 -mt-2 relative">
        <h2 className="text-[20px] sm:text-[22px] font-semibold text-text leading-tight pr-12">
          {exercise.title}
        </h2>
        <div className="mt-1.5 flex items-center flex-wrap gap-x-3 gap-y-1 text-[12px] sm:text-[13px]">
          <span className="text-text-secondary">
            {categoryLabels[exercise.category]}
          </span>
          <span className="text-text-muted">·</span>
          <span
            className={cn(
              'inline-flex items-center gap-1.5',
              difficultyTone[exercise.difficulty],
            )}
          >
            <span className="h-1 w-1 rounded-full bg-current" />
            {difficultyLabels[exercise.difficulty]}
          </span>
          <span className="text-text-muted">·</span>
          <span className="inline-flex items-center gap-1 text-text-muted">
            <Clock className="h-3 w-3" />
            {Math.floor(totalSec / 60)}:{String(totalSec % 60).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   STAGE — timer + phase info + progress
   ──────────────────────────────────────────────── */
interface StageProps {
  phase: Phase;
  nextPhase: Phase | null;
  setIdx: number;
  totalSets: number;
  phaseIdx: number;
  totalPhases: number;
  phaseDuration: number;
  displayRemaining: number;
  phasePct: number;
  resting: boolean;
  overallPct: number;
  running: boolean;
}

function Stage(p: StageProps) {
  return (
    <div className="px-5 sm:px-6 pt-4 sm:pt-5 pb-6 flex flex-col items-center text-center">
      {/* TIMER */}
      <div className="mt-2">
        <BigTimer
          remaining={p.displayRemaining}
          pct={p.phasePct}
          tone={p.resting ? 'rest' : 'active'}
          running={p.running}
        />
      </div>

      {/* Yön chip + Phase name + hint */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${p.setIdx}-${p.phaseIdx}-${p.resting}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="mt-5 sm:mt-6 max-w-sm"
        >
          {p.resting ? (
            <>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-good/15 text-good text-[11px] font-medium uppercase tracking-wider">
                Dinlenme
              </div>
              <div className="mt-2.5 text-[20px] sm:text-[22px] font-semibold text-text">
                Sonraki Sete Hazırlan
              </div>
              <p className="mt-1.5 text-[13px] text-text-secondary">
                Nefes al, rahatla.
              </p>
            </>
          ) : (
            <>
              {p.phase.side && (
                <SideChip side={p.phase.side} />
              )}
              <div className="mt-2.5 text-[22px] sm:text-[26px] font-semibold text-text leading-tight">
                {p.phase.name}
              </div>
              {p.phase.hint && (
                <p className="mt-2 text-[13px] sm:text-[14px] text-text-secondary leading-relaxed">
                  {p.phase.hint}
                </p>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Next phase preview */}
      {p.nextPhase && (
        <div className="mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-[rgb(var(--surface)/0.4)] text-[12px]">
          <span className="text-text-muted">Sıradaki</span>
          <span className="text-text font-medium">{p.nextPhase.name}</span>
          <span className="text-text-muted">·</span>
          <span className="text-text-muted tabular font-mono">
            {p.nextPhase.durationSec}sn
          </span>
        </div>
      )}

      {/* Progress section: bar + phase pills + set pills */}
      <div className="w-full max-w-md mt-7 space-y-3">
        {/* Overall bar with set/phase numbers */}
        <div className="flex items-center justify-between text-[11px] text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="text-text-muted">Set</span>
            <span className="font-mono tabular text-text font-semibold">
              {p.setIdx + 1}
            </span>
            <span className="text-text-muted">/ {p.totalSets}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-text-muted">Aşama</span>
            <span className="font-mono tabular text-text font-semibold">
              {p.phaseIdx + 1}
            </span>
            <span className="text-text-muted">/ {p.totalPhases}</span>
          </span>
          <span className="font-mono tabular text-text-muted">
            {Math.round(p.overallPct * 100)}%
          </span>
        </div>

        {/* Phase pills (segmented) */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: p.totalPhases }).map((_, i) => {
            const isCurrent = i === p.phaseIdx && !p.resting;
            const isDone = i < p.phaseIdx || p.resting;
            return (
              <div
                key={i}
                className="flex-1 h-1.5 rounded-full overflow-hidden bg-[rgb(148_163_184/0.18)]"
              >
                {(isDone || isCurrent) && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: isCurrent ? `${(1 - p.phasePct) * 100}%` : '100%' }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      'h-full rounded-full',
                      isCurrent
                        ? 'bg-gradient-to-r from-accent to-accent-bright'
                        : 'bg-good',
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Set pills */}
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: p.totalSets }).map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 w-10 rounded-full transition-colors',
                i < p.setIdx
                  ? 'bg-good'
                  : i === p.setIdx
                    ? 'bg-accent-bright'
                    : 'bg-[rgb(148_163_184/0.22)]',
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function SideChip({ side }: { side: NonNullable<Phase['side']> }) {
  const map = {
    left: {
      icon: <ArrowLeft className="h-3 w-3" />,
      label: 'Sol',
      color: 'bg-accent/15 text-accent-bright',
    },
    right: {
      icon: <ArrowRight className="h-3 w-3" />,
      label: 'Sağ',
      color: 'bg-accent/15 text-accent-bright',
    },
    center: {
      icon: <span className="h-1.5 w-1.5 rounded-full bg-current" />,
      label: 'Merkez',
      color: 'bg-good/15 text-good',
    },
  } as const;
  const c = map[side];
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider',
        c.color,
      )}
    >
      {c.icon}
      {c.label}
    </div>
  );
}

/* ────────────────────────────────────────────────
   BIG TIMER — ana odak noktası
   ──────────────────────────────────────────────── */
function BigTimer({
  remaining,
  pct,
  tone,
  running,
}: {
  remaining: number;
  pct: number;
  tone: 'active' | 'rest';
  running: boolean;
}) {
  const r = 44;
  const c = 2 * Math.PI * r;

  return (
    <div className="relative h-[180px] w-[180px] sm:h-[200px] sm:w-[200px]">
      {/* Glow when running */}
      {running && (
        <div
          className="absolute -inset-3 rounded-full opacity-50 animate-pulse-glow pointer-events-none"
          style={{
            background:
              tone === 'rest'
                ? 'radial-gradient(closest-side, rgb(16,185,129,0.5), transparent 70%)'
                : 'radial-gradient(closest-side, rgb(96,165,250,0.55), transparent 70%)',
            filter: 'blur(20px)',
          }}
        />
      )}
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        {/* Background ring - belirgin */}
        <circle
          cx="50"
          cy="50"
          r={r}
          stroke="rgb(148 163 184 / 0.22)"
          strokeWidth="6"
          fill="none"
        />
        {/* Foreground - countdown */}
        <circle
          cx="50"
          cy="50"
          r={r}
          stroke={tone === 'rest' ? 'url(#bigRestGrad)' : 'url(#bigActiveGrad)'}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c - pct * c}
          style={{ transition: 'stroke-dashoffset 200ms linear' }}
        />
        <defs>
          <linearGradient id="bigActiveGrad" x1="0" x2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
          <linearGradient id="bigRestGrad" x1="0" x2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            'font-mono tabular text-[64px] sm:text-[72px] font-semibold leading-none tracking-tight',
            running ? 'text-text' : 'text-text-secondary',
          )}
        >
          {Math.ceil(remaining)}
        </span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-text-muted mt-1">
          saniye
        </span>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   COMPLETED VIEW
   ──────────────────────────────────────────────── */
function CompletedView({
  totalSec,
  sets,
}: {
  totalSec: number;
  sets: number;
}) {
  return (
    <div className="px-5 sm:px-6 py-14 sm:py-16 flex flex-col items-center text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="relative flex h-20 w-20 items-center justify-center rounded-full bg-good/15 text-good"
      >
        <div
          className="absolute inset-0 rounded-full bg-good/30 animate-ping"
          aria-hidden
        />
        <Check className="relative h-10 w-10" strokeWidth={2.5} />
      </motion.div>

      <h3 className="mt-5 text-[24px] sm:text-[26px] font-semibold text-text">
        Tebrikler!
      </h3>
      <p className="mt-2 text-[14px] text-text-secondary max-w-sm">
        Egzersizi başarıyla tamamladınız. Postürünüz için harika bir adım.
      </p>

      <div className="mt-7 grid grid-cols-2 gap-3 w-full max-w-xs">
        <Stat label="Toplam Süre" value={fmt(totalSec)} />
        <Stat label="Set" value={`${sets}`} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-[rgb(var(--surface)/0.45)] p-3.5">
      <div className="text-[10px] uppercase tracking-[0.16em] text-text-muted">
        {label}
      </div>
      <div className="mt-1.5 text-[22px] font-semibold text-text font-mono tabular">
        {value}
      </div>
    </div>
  );
}
