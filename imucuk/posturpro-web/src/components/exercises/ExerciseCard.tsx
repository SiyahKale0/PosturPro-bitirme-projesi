'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { ArrowUpRight, Clock } from 'lucide-react';
import { ExerciseIllustration } from './ExerciseIllustration';
import {
  difficultyLabels,
  categoryLabels,
  type Exercise,
} from '@/data/exercises';
import { cn } from '@/lib/utils/cn';

function fmtDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s === 0 ? `${m} dk` : `${m}:${String(s).padStart(2, '0')}`;
}

const difficultyTone: Record<Exercise['difficulty'], string> = {
  easy: 'text-good',
  medium: 'text-warn',
  hard: 'text-bad',
};

interface Props {
  exercise: Exercise;
  onClick: () => void;
}

export function ExerciseCard({ exercise, onClick }: Props) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="group surface w-full text-left rounded-2xl sm:rounded-3xl overflow-hidden hover:border-border-strong transition-colors"
    >
      {/* Mobilde yatay (img sol + içerik sağ), sm+'da dikey */}
      <div className="flex sm:block">
        {/* Görsel alanı */}
        <div
          className={cn(
            'relative shrink-0 overflow-hidden',
            // Mobile: kare, sabit 132px genişlik
            'w-[132px] aspect-square',
            // sm+: kart genişliği × 4:3
            'sm:w-full sm:aspect-[4/3]',
          )}
        >
          {/* Soft backdrop */}
          <div
            className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.02]"
            style={{
              background:
                'radial-gradient(120% 80% at 50% 100%, rgb(59 130 246 / 0.12), transparent 60%), linear-gradient(180deg, rgb(var(--border) / 0.04), rgb(var(--border) / 0.10))',
            }}
          />

          {exercise.image ? (
            <Image
              src={exercise.image}
              alt={exercise.title}
              fill
              sizes="(max-width: 640px) 132px, (max-width: 1280px) 45vw, 30vw"
              className="object-contain p-2 sm:p-4 transition-transform duration-700 group-hover:scale-105"
              priority={false}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-accent-bright">
              <ExerciseIllustration
                variant={exercise.illustration}
                size={100}
              />
            </div>
          )}

          {/* Kategori chip — sadece sm+'da görselin üzerinde */}
          <div className="hidden sm:block absolute top-3 right-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-bg/65 backdrop-blur-md border border-border-strong px-2.5 py-1 text-[11px] font-medium text-text">
              {categoryLabels[exercise.category]}
            </span>
          </div>
        </div>

        {/* İçerik */}
        <div className="flex-1 min-w-0 p-3.5 sm:p-5 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              {/* Mobilde kategori chip içerikte */}
              <div className="sm:hidden mb-1.5">
                <span className="inline-flex items-center rounded-full border border-border bg-[rgb(var(--surface)/0.5)] px-2 py-0.5 text-[10px] font-medium text-text-secondary uppercase tracking-wider">
                  {categoryLabels[exercise.category]}
                </span>
              </div>
              <h3 className="text-[15px] sm:text-[17px] font-semibold text-text leading-tight">
                {exercise.title}
              </h3>
            </div>
            <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 mt-0.5 text-text-muted group-hover:text-accent-bright transition-colors" />
          </div>

          <p className="mt-1.5 sm:mt-2 text-[12px] sm:text-[13px] text-text-secondary leading-relaxed line-clamp-2">
            {exercise.description}
          </p>

          <div className="mt-auto pt-2.5 sm:pt-4 flex items-center gap-3 sm:gap-4 text-[11px] sm:text-[12px]">
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              {fmtDuration(exercise.durationSec)}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5',
                difficultyTone[exercise.difficulty],
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {difficultyLabels[exercise.difficulty]}
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}
