import { ReadingProgressItem, ReadingSrsRating } from '../types/curriculum';

const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;
const BASE_INTERVALS = [1, 3, 7, 14, 30, 60];

export function addDaysToIso(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00`);
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00`);
  const b = new Date(`${toIso}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatIntervalShort(days: number): string {
  if (days <= 0) return 'hari ini';
  if (days === 1) return '1 hr';
  if (days < 7) return `${days} hr`;
  if (days % 30 === 0) return `${days / 30} bln`;
  if (days % 7 === 0) return `${days / 7} mgg`;
  return `${days} hr`;
}

export function formatDueLabel(
  prog: ReadingProgressItem | undefined,
  todayIso: string
): { label: string; status: 'due' | 'overdue' | 'scheduled' | 'new' } {
  if (!prog) {
    return { label: 'Baru', status: 'new' };
  }
  if (prog.lastRating === 'again' && (!prog.nextReviewDate || prog.nextReviewDate > todayIso)) {
    return { label: 'Review hari ini', status: 'due' };
  }
  if (!prog.nextReviewDate) {
    return { label: 'Baru', status: 'new' };
  }
  const diff = diffDaysIso(todayIso, prog.nextReviewDate);
  if (diff < 0) {
    return { label: `Telat ${Math.abs(diff)} hr`, status: 'overdue' };
  }
  if (diff === 0) {
    return { label: 'Review hari ini', status: 'due' };
  }
  return { label: `${formatIntervalShort(diff)} lagi`, status: 'scheduled' };
}

export function isReadingDue(
  prog: ReadingProgressItem | undefined,
  todayIso: string
): boolean {
  if (!prog) return false;
  if (prog.lastRating === 'again') return true;
  if (!prog.nextReviewDate) return false;
  return prog.nextReviewDate <= todayIso;
}

export function previewSrsInterval(
  prev: ReadingProgressItem | undefined,
  rating: ReadingSrsRating
): { nextLevel: number; intervalDays: number; nextEase: number; xp: number } {
  const level = prev?.srsLevel ?? 0;
  const prevInterval = prev?.srsIntervalDays ?? 0;
  const ease = prev?.srsEase ?? DEFAULT_EASE;

  if (rating === 'again') {
    return {
      nextLevel: 0,
      intervalDays: 0,
      nextEase: Math.max(MIN_EASE, Number((ease - 0.2).toFixed(2))),
      xp: 5,
    };
  }

  if (rating === 'hard') {
    const nextLevel = Math.max(1, level);
    const intervalDays =
      prevInterval <= 0 ? 1 : Math.max(2, Math.round(prevInterval * 1.2));
    return {
      nextLevel,
      intervalDays,
      nextEase: Math.max(MIN_EASE, Number((ease - 0.15).toFixed(2))),
      xp: 10,
    };
  }

  if (rating === 'good') {
    const nextLevel = Math.min(BASE_INTERVALS.length, level + 1);
    const intervalDays =
      prevInterval <= 0
        ? BASE_INTERVALS[0]
        : nextLevel <= 3
        ? BASE_INTERVALS[Math.min(nextLevel - 1, BASE_INTERVALS.length - 1)]
        : Math.max(BASE_INTERVALS[2], Math.round(prevInterval * ease));
    return {
      nextLevel,
      intervalDays,
      nextEase: Number(ease.toFixed(2)),
      xp: 15,
    };
  }

  // easy
  const nextLevel = Math.min(BASE_INTERVALS.length, level + 2);
  const intervalDays =
    prevInterval <= 0
      ? 4
      : Math.max(4, Math.round(prevInterval * ease * 1.3));
  return {
    nextLevel,
    intervalDays,
    nextEase: Number((ease + 0.15).toFixed(2)),
    xp: 25,
  };
}

export interface ScoreCalculationInput {
  rating: ReadingSrsRating;
  hidePinyin: boolean;
  hideIndo: boolean;
  pinyinPeekCount: number;
  indoPeekCount: number;
  totalSentences: number;
  comprehensionCorrect?: number;
  comprehensionTotal?: number;
}

export function computeReadingScore(input: ScoreCalculationInput): number {
  // Base score from SRS self-rating (0..60)
  const ratingBase: Record<ReadingSrsRating, number> = {
    again: 22,
    hard: 38,
    good: 50,
    easy: 60,
  };

  // Challenge bonus from hiding pinyin & Indonesian (0..25)
  const denom = Math.max(1, input.totalSentences);
  let challengePts = 0;
  if (input.hidePinyin) {
    const ratio = Math.min(1, input.pinyinPeekCount / denom);
    challengePts += Math.round(13 * (1 - ratio * 0.7));
  } else {
    challengePts += 4;
  }

  if (input.hideIndo) {
    const ratio = Math.min(1, input.indoPeekCount / denom);
    challengePts += Math.round(12 * (1 - ratio * 0.7));
  } else {
    challengePts += 3;
  }

  // Comprehension bonus (0..15)
  let compPts = 10; // neutral default if no comprehension questions on text
  if (input.comprehensionTotal && input.comprehensionTotal > 0) {
    const c = input.comprehensionCorrect ?? 0;
    compPts = Math.round((c / input.comprehensionTotal) * 15);
  } else if (input.rating === 'again') {
    compPts = 4;
  } else if (input.rating === 'hard') {
    compPts = 8;
  } else if (input.rating === 'good') {
    compPts = 12;
  } else {
    compPts = 15;
  }

  return Math.max(10, Math.min(100, ratingBase[input.rating] + challengePts + compPts));
}

export function getScoreGrade(score: number): {
  grade: string;
  label: string;
  badgeClass: string;
  textClass: string;
} {
  if (score >= 90) {
    return {
      grade: 'S',
      label: 'Sangat Menguasai',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      textClass: 'text-emerald-600',
    };
  }
  if (score >= 78) {
    return {
      grade: 'A',
      label: 'Lancar',
      badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
      textClass: 'text-teal-600',
    };
  }
  if (score >= 62) {
    return {
      grade: 'B',
      label: 'Cukup Baik',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      textClass: 'text-sky-600',
    };
  }
  if (score >= 45) {
    return {
      grade: 'C',
      label: 'Perlu Latihan',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      textClass: 'text-amber-600',
    };
  }
  return {
    grade: 'D',
    label: 'Ulangi Segera',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    textClass: 'text-rose-600',
  };
}

export function applyReadingSrsRating(
  prev: ReadingProgressItem | undefined,
  rating: ReadingSrsRating,
  score: number,
  peekCount: number,
  todayIso: string,
  meta?: {
    hidePinyin?: boolean;
    pinyinPeekCount?: number;
    comprehensionCorrect?: number;
    comprehensionTotal?: number;
  }
): { updated: ReadingProgressItem; xpEarned: number } {
  const preview = previewSrsInterval(prev, rating);
  const nextReviewDate = addDaysToIso(todayIso, preview.intervalDays);
  const bestScore = Math.max(prev?.bestScore ?? 0, score);
  const cleanNoPinyin =
    Boolean(meta?.hidePinyin) && (meta?.pinyinPeekCount ?? 0) === 0 && rating !== 'again';

  const updated: ReadingProgressItem = {
    ...prev,
    read: true,
    noPinyin: Boolean(prev?.noPinyin) || cleanNoPinyin,
    review1d: Boolean(prev?.review1d) || preview.intervalDays >= 1 && (prev?.reviewCount ?? 0) >= 1,
    review1w: Boolean(prev?.review1w) || preview.intervalDays >= 7,
    review1m: Boolean(prev?.review1m) || preview.intervalDays >= 30,
    lastReadDate: todayIso,
    srsLevel: preview.nextLevel,
    srsIntervalDays: preview.intervalDays,
    srsEase: preview.nextEase,
    nextReviewDate,
    reviewCount: (prev?.reviewCount ?? 0) + 1,
    lastRating: rating,
    score,
    bestScore,
    peekCount,
    ...(meta?.comprehensionTotal
      ? {
          comprehensionCorrect: meta.comprehensionCorrect ?? 0,
          comprehensionTotal: meta.comprehensionTotal,
        }
      : {}),
  };

  return { updated, xpEarned: preview.xp };
}

export const RATING_META: Record<
  ReadingSrsRating,
  {
    label: string;
    hint: string;
    btnClass: string;
  }
> = {
  again: {
    label: 'Ulangi',
    hint: 'Masih bingung',
    btnClass:
      'bg-rose-50 text-rose-700 border-rose-200 border-b-rose-400 hover:bg-rose-100',
  },
  hard: {
    label: 'Sulit',
    hint: 'Banyak berhenti',
    btnClass:
      'bg-amber-50 text-amber-800 border-amber-200 border-b-amber-400 hover:bg-amber-100',
  },
  good: {
    label: 'Lancar',
    hint: 'Paham sebagian besar',
    btnClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 border-b-emerald-500 hover:bg-emerald-100',
  },
  easy: {
    label: 'Sangat Mudah',
    hint: 'Langsung paham',
    btnClass:
      'bg-sky-50 text-sky-700 border-sky-200 border-b-sky-500 hover:bg-sky-100',
  },
};

export function applyVocabSrsRating(
  prev: import('../types/curriculum').VocabSrsItem | undefined,
  rating: ReadingSrsRating,
  todayIso: string
): { updated: import('../types/curriculum').VocabSrsItem; xpEarned: number } {
  const level = prev?.srsLevel ?? 0;
  const prevInterval = prev?.srsIntervalDays ?? 0;
  const ease = prev?.srsEase ?? DEFAULT_EASE;

  let nextLevel = level;
  let intervalDays = 1;
  let nextEase = ease;
  let xpEarned = 3;

  if (rating === 'again') {
    nextLevel = 0;
    intervalDays = 0;
    nextEase = Math.max(MIN_EASE, Number((ease - 0.2).toFixed(2)));
    xpEarned = 1;
  } else if (rating === 'hard') {
    nextLevel = Math.max(1, level);
    intervalDays = prevInterval <= 0 ? 1 : Math.max(2, Math.round(prevInterval * 1.2));
    nextEase = Math.max(MIN_EASE, Number((ease - 0.15).toFixed(2)));
    xpEarned = 2;
  } else if (rating === 'good') {
    nextLevel = Math.min(BASE_INTERVALS.length, level + 1);
    intervalDays =
      prevInterval <= 0
        ? BASE_INTERVALS[0]
        : nextLevel <= 3
        ? BASE_INTERVALS[Math.min(nextLevel - 1, BASE_INTERVALS.length - 1)]
        : Math.max(BASE_INTERVALS[2], Math.round(prevInterval * ease));
    nextEase = Number(ease.toFixed(2));
    xpEarned = 3;
  } else {
    nextLevel = Math.min(BASE_INTERVALS.length, level + 2);
    intervalDays = prevInterval <= 0 ? 4 : Math.max(4, Math.round(prevInterval * ease * 1.3));
    nextEase = Number((ease + 0.15).toFixed(2));
    xpEarned = 5;
  }

  return {
    updated: {
      rating,
      srsLevel: nextLevel,
      srsIntervalDays: intervalDays,
      srsEase: nextEase,
      nextReviewDate: addDaysToIso(todayIso, intervalDays),
      reviewCount: (prev?.reviewCount ?? 0) + 1,
      lastReviewDate: todayIso,
    },
    xpEarned,
  };
}

export function isVocabDue(
  item: import('../types/curriculum').VocabSrsItem | undefined,
  todayIso: string
): boolean {
  if (!item?.nextReviewDate) return false;
  return item.nextReviewDate <= todayIso;
}

export function formatVocabDueLabel(
  item: import('../types/curriculum').VocabSrsItem | undefined,
  todayIso: string
): { label: string; status: 'due' | 'overdue' | 'scheduled' | 'new' } {
  if (!item?.nextReviewDate) return { label: 'Baru', status: 'new' };
  const diff = diffDaysIso(todayIso, item.nextReviewDate);
  if (diff < 0) return { label: `Telat ${Math.abs(diff)} hr`, status: 'overdue' };
  if (diff === 0) return { label: 'Review hari ini', status: 'due' };
  return { label: `${formatIntervalShort(diff)} lagi`, status: 'scheduled' };
}

export const VOCAB_RATING_COLORS: Record<
  ReadingSrsRating,
  {
    label: string;
    shortLabel: string;
    tileClass: string;
    dotClass: string;
    chipActive: string;
    chipIdle: string;
  }
> = {
  easy: {
    label: 'Sangat Mudah',
    shortLabel: 'Mudah',
    tileClass: 'bg-sky-50 border-sky-300 text-sky-900 shadow-sm hover:border-sky-400',
    dotClass: 'bg-sky-400',
    chipActive: 'bg-sky-600 text-white border-sky-700',
    chipIdle: 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50',
  },
  good: {
    label: 'Lancar',
    shortLabel: 'Lancar',
    tileClass: 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-sm hover:border-emerald-400',
    dotClass: 'bg-emerald-400',
    chipActive: 'bg-emerald-600 text-white border-emerald-700',
    chipIdle: 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50',
  },
  hard: {
    label: 'Sulit',
    shortLabel: 'Sulit',
    tileClass: 'bg-amber-50 border-amber-300 text-amber-900 shadow-sm hover:border-amber-400',
    dotClass: 'bg-amber-400',
    chipActive: 'bg-amber-500 text-white border-amber-600',
    chipIdle: 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50',
  },
  again: {
    label: 'Ulangi',
    shortLabel: 'Ulangi',
    tileClass: 'bg-rose-50 border-rose-300 text-rose-900 shadow-sm hover:border-rose-400',
    dotClass: 'bg-rose-400',
    chipActive: 'bg-rose-600 text-white border-rose-700',
    chipIdle: 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50',
  },
};
