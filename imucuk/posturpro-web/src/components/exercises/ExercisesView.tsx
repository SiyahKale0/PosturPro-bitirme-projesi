'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Dumbbell } from 'lucide-react';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseModal } from './ExerciseModal';
import {
  exercises,
  categoryLabels,
  type Exercise,
  type ExerciseCategory,
} from '@/data/exercises';
import { cn } from '@/lib/utils/cn';

type Filter = 'all' | ExerciseCategory;

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export function ExercisesView() {
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Exercise | null>(null);

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      const matchFilter = filter === 'all' || e.category === filter;
      const q = query.trim().toLowerCase();
      const matchSearch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.benefits.some((b) => b.toLowerCase().includes(q));
      return matchFilter && matchSearch;
    });
  }, [filter, query]);

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="space-y-6 sm:space-y-8"
    >
      {/* Header */}
      <motion.div
        variants={item}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-h1 text-text">Egzersizler</h1>
          <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-sm text-text-secondary max-w-prose">
            Postürünüzü iyileştirmek için günlük rutininize ekleyebileceğiniz
            rehber egzersizler.
          </p>
        </div>

        <div className="flex items-center gap-3 md:w-[420px]">
          <SearchBox value={query} onChange={setQuery} />
        </div>
      </motion.div>

      {/* Filter */}
      <motion.div variants={item}>
        <FilterPills value={filter} onChange={setFilter} />
      </motion.div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <motion.div
          variants={stagger}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5"
        >
          {filtered.map((ex) => (
            <motion.div key={ex.id} variants={item}>
              <ExerciseCard exercise={ex} onClick={() => setActive(ex)} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          variants={item}
          className="surface rounded-3xl py-16 flex flex-col items-center text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent-bright">
            <Dumbbell className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-h2 text-text">Eşleşen egzersiz yok</h3>
          <p className="mt-1.5 text-sm text-text-secondary max-w-sm">
            Arama veya kategori filtresini değiştirerek farklı egzersizler
            keşfedebilirsiniz.
          </p>
        </motion.div>
      )}

      <ExerciseModal exercise={active} onClose={() => setActive(null)} />
    </motion.div>
  );
}

function SearchBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="group flex flex-1 items-center gap-2.5 rounded-2xl border border-border bg-[rgb(var(--surface)/0.45)] px-4 h-11 transition-colors focus-within:border-accent/50 focus-within:bg-[rgb(var(--surface)/0.7)]">
      <Search className="h-4 w-4 text-text-muted shrink-0" />
      <input
        type="search"
        placeholder="Egzersiz veya yarar ara…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 bg-transparent outline-none text-sm text-text placeholder:text-text-muted/80"
        aria-label="Egzersiz ara"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="text-text-muted hover:text-text text-xs"
          aria-label="Aramayı temizle"
        >
          temizle
        </button>
      )}
    </div>
  );
}

function FilterPills({
  value,
  onChange,
}: {
  value: Filter;
  onChange: (v: Filter) => void;
}) {
  const items: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Tümü' },
    { id: 'neck', label: categoryLabels.neck },
    { id: 'back', label: categoryLabels.back },
    { id: 'shoulder', label: categoryLabels.shoulder },
    { id: 'chest', label: categoryLabels.chest },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {items.map((it) => (
        <button
          key={it.id}
          onClick={() => onChange(it.id)}
          className={cn(
            'whitespace-nowrap rounded-full px-3.5 sm:px-4 py-1.5 text-[12px] sm:text-[13px] font-medium transition-all border',
            value === it.id
              ? 'bg-accent text-white border-accent shadow-[0_4px_16px_-4px_rgb(59,130,246,0.5)]'
              : 'border-border bg-[rgb(var(--surface)/0.4)] text-text-secondary hover:text-text hover:border-border-strong',
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
