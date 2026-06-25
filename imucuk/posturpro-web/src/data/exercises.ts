export type ExerciseDifficulty = 'easy' | 'medium' | 'hard';
export type ExerciseCategory = 'neck' | 'back' | 'shoulder' | 'chest';
export type PhaseSide = 'left' | 'right' | 'center';

export interface Phase {
  name: string;
  durationSec: number;
  hint?: string;
  side?: PhaseSide;
}

export interface Routine {
  sets: number;
  restBetweenSetsSec: number;
  phases: Phase[];
}

export interface Exercise {
  id: string;
  title: string;
  description: string;
  fullDescription: string;
  durationSec: number; // toplam tahmini süre (gösterim amaçlı)
  difficulty: ExerciseDifficulty;
  category: ExerciseCategory;
  illustration: string; // SVG fallback
  image?: string; // /models/xxx.png
  routine: Routine;
  benefits: string[];
}

export function totalRoutineSeconds(routine: Routine): number {
  const setSec = routine.phases.reduce((sum, p) => sum + p.durationSec, 0);
  const totalSetSec = setSec * routine.sets;
  const restSec = routine.restBetweenSetsSec * Math.max(0, routine.sets - 1);
  return totalSetSec + restSec;
}

export const exercises: Exercise[] = [
  {
    id: 'neck-side-bend',
    title: 'Boyun Yana Eğme',
    description: 'Yan boyun kaslarını gevşetir, gerginliği azaltır.',
    fullDescription:
      'Kulağı omuza yaklaştırma hareketi ile sternocleidomastoid ve scalene kaslarını yumuşatır. Masa başı çalışanlar için günde 2-3 kez önerilen temel postür egzersizi.',
    durationSec: 132,
    difficulty: 'easy',
    category: 'neck',
    illustration: 'neck-bend',
    image: '/models/egzersiz1.png',
    routine: {
      sets: 3,
      restBetweenSetsSec: 6,
      phases: [
        {
          name: 'Sağa Eğil',
          durationSec: 3,
          side: 'right',
          hint: 'Kulağı sağ omuza yavaşça yaklaştır',
        },
        {
          name: 'Sağda Tut',
          durationSec: 15,
          side: 'right',
          hint: 'Omuzları indir, derin nefes al',
        },
        {
          name: 'Merkeze Dön',
          durationSec: 3,
          side: 'center',
        },
        {
          name: 'Sola Eğil',
          durationSec: 3,
          side: 'left',
          hint: 'Kulağı sol omuza yavaşça yaklaştır',
        },
        {
          name: 'Solda Tut',
          durationSec: 15,
          side: 'left',
          hint: 'Omuzları gevşek tut, sabit nefes al',
        },
        {
          name: 'Merkeze Dön',
          durationSec: 3,
          side: 'center',
        },
      ],
    },
    benefits: ['Trapez gerginliği', 'Postür', 'Stres'],
  },
  {
    id: 'seated-torso-twist',
    title: 'Oturarak Gövde Rotasyonu',
    description: 'Sırt orta bölgesi mobilizasyonu, omurga esnekliği.',
    fullDescription:
      'Sandalyede otururken gövdeyi yana çevirme hareketi, torakal omurganın hareket aralığını genişletir ve oblik karın kaslarını çalıştırır. Uzun süre oturanlar için ideal mola egzersizi.',
    durationSec: 120,
    difficulty: 'easy',
    category: 'back',
    illustration: 'cat-cow',
    image: '/models/egzersiz2.png',
    routine: {
      sets: 3,
      restBetweenSetsSec: 6,
      phases: [
        {
          name: 'Sağa Dön',
          durationSec: 3,
          side: 'right',
          hint: 'Gövdeni sağa çevir, sandalyenin arkasından tut',
        },
        {
          name: 'Sağda Tut',
          durationSec: 12,
          side: 'right',
          hint: 'Omurganı uzun tut, nefes al',
        },
        {
          name: 'Merkeze Dön',
          durationSec: 3,
          side: 'center',
        },
        {
          name: 'Sola Dön',
          durationSec: 3,
          side: 'left',
          hint: 'Gövdeni sola çevir, omuzlar gevşek',
        },
        {
          name: 'Solda Tut',
          durationSec: 12,
          side: 'left',
          hint: 'Bel sabit, sadece gövde dönsün',
        },
        {
          name: 'Merkeze Dön',
          durationSec: 3,
          side: 'center',
        },
      ],
    },
    benefits: ['Omurga mobilitesi', 'Oblik kaslar', 'Masa molası'],
  },
  {
    id: 'shoulder-rolls',
    title: 'Omuz Çevirme',
    description: 'Omuz mobilitesi ve trapez gevşemesi.',
    fullDescription:
      'Her iki omzu yukarı kaldırıp geriye doğru yumuşak dairesel hareketler ile çevirerek üst trapez ve skapula kaslarını gevşetir. Klavye başında biriken omuz gerginliğini hızla giderir.',
    durationSec: 120,
    difficulty: 'easy',
    category: 'shoulder',
    illustration: 'shoulder-ytw',
    image: '/models/egzersiz3.png',
    routine: {
      sets: 3,
      restBetweenSetsSec: 6,
      phases: [
        {
          name: 'Geriye Çevir',
          durationSec: 15,
          side: 'center',
          hint: 'Omuzları yavaşça yukarı kaldır, geriye yuvarla, aşağı bırak',
        },
        {
          name: 'Kısa Mola',
          durationSec: 3,
          side: 'center',
        },
        {
          name: 'Öne Çevir',
          durationSec: 15,
          side: 'center',
          hint: 'Aynı hareketi ters yönde — öne doğru yuvarla',
        },
        {
          name: 'Kısa Mola',
          durationSec: 3,
          side: 'center',
        },
      ],
    },
    benefits: ['Omuz gerginliği', 'Trapez', 'Postür reset'],
  },
];

export const difficultyLabels: Record<ExerciseDifficulty, string> = {
  easy: 'Kolay',
  medium: 'Orta',
  hard: 'Zor',
};

export const categoryLabels: Record<ExerciseCategory, string> = {
  neck: 'Boyun',
  back: 'Sırt',
  shoulder: 'Omuz',
  chest: 'Göğüs',
};
