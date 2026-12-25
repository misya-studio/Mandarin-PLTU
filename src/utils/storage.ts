import {
  HDayKey,
  LessonScoreRecord,
  MistakeItem,
  QuizHistoryEntry,
  ReadingProgressItem,
  StudyStageKey,
  UserProgress,
} from '../types/curriculum';
import { getTodayIso } from './tone';

const STORAGE_KEY = 'mandarin_pltu_progress_v1';
const VARNOTES_STORAGE_KEY = 'mandarin_pltu_varnotes_v1';
const LAST_TEXT_STORAGE_KEY = 'mandarin_pltu_last_text_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  dailyGoalXp: 50,
  streakDays: 0,
  lastActiveDate: null,
  dailyXpLog: {},
  completedPathNodes: [],
  completedDays: [],
  masteredRadicals: [],
  bestDecodeScore: null,
  quizHistory: [],
  mistakes: [],
  hidePinyin: false,
  hideIndo: false,
  activeReviewDay: 1,
  flashcardStrength: {},
  readingProgress: {},
  forgottenWords: [],
  masteredVocab: [],
  vocabSrs: {},
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      dailyXpLog: parsed.dailyXpLog ?? {},
      completedPathNodes: parsed.completedPathNodes ?? [],
      completedDays: parsed.completedDays ?? [],
      masteredRadicals: parsed.masteredRadicals ?? [],
      quizHistory: parsed.quizHistory ?? [],
      mistakes: parsed.mistakes ?? [],
      flashcardStrength: parsed.flashcardStrength ?? {},
      hideIndo: parsed.hideIndo ?? false,
      readingProgress: parsed.readingProgress ?? {},
      forgottenWords: parsed.forgottenWords ?? [],
      masteredVocab: parsed.masteredVocab ?? [],
      vocabSrs: parsed.vocabSrs ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): UserProgress {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return {
    ...DEFAULT_PROGRESS,
    dailyXpLog: {},
    completedPathNodes: [],
    completedDays: [],
    masteredRadicals: [],
    quizHistory: [],
    mistakes: [],
    flashcardStrength: {},
    readingProgress: {},
    forgottenWords: [],
    masteredVocab: [],
    vocabSrs: {},
  };
}

function daysBetweenIso(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00`);
  const db = new Date(`${b}T00:00:00`);
  const diff = db.getTime() - da.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function applyXpAndStreak(
  prev: UserProgress,
  earnedXp: number,
  todayIso: string = getTodayIso()
): UserProgress {
  const prevLog = prev.dailyXpLog[todayIso] ?? 0;
  let nextStreak = prev.streakDays;

  if (!prev.lastActiveDate) {
    nextStreak = 1;
  } else {
    const diff = daysBetweenIso(prev.lastActiveDate, todayIso);
    if (diff === 1) {
      nextStreak = Math.max(1, prev.streakDays + 1);
    } else if (diff > 1) {
      nextStreak = 1;
    } else if (nextStreak === 0) {
      nextStreak = 1;
    }
  }

  return {
    ...prev,
    xp: prev.xp + earnedXp,
    streakDays: nextStreak,
    lastActiveDate: todayIso,
    dailyXpLog: {
      ...prev.dailyXpLog,
      [todayIso]: prevLog + earnedXp,
    },
  };
}

export function chapterQuizMasteryKey(chapterNumber: number): string {
  return `qm:${chapterNumber}`;
}

export function getChapterMasteredItemTokens(
  progress: UserProgress,
  chapterNumber: number
): Set<string> {
  const raw = progress.flashcardStrength[chapterQuizMasteryKey(chapterNumber)];
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

export function recordMasteredQuizItems(
  prev: UserProgress,
  masteryKeys: string[]
): UserProgress {
  if (!masteryKeys || masteryKeys.length === 0) return prev;
  const updatesByChapter = new Map<number, Set<string>>();

  for (const key of masteryKeys) {
    const colonIdx = key.indexOf(':');
    if (colonIdx <= 0) continue;
    const ch = Number(key.slice(0, colonIdx));
    const token = key.slice(colonIdx + 1).trim();
    if (!Number.isInteger(ch) || ch < 1 || ch > 14 || !token) continue;
    let set = updatesByChapter.get(ch);
    if (!set) {
      set = getChapterMasteredItemTokens(prev, ch);
      updatesByChapter.set(ch, set);
    }
    set.add(token);
  }

  if (updatesByChapter.size === 0) return prev;

  const nextFlashcardStrength = { ...prev.flashcardStrength };
  for (const [ch, tokenSet] of updatesByChapter.entries()) {
    nextFlashcardStrength[chapterQuizMasteryKey(ch)] = Array.from(tokenSet).join(',');
  }

  return {
    ...prev,
    flashcardStrength: nextFlashcardStrength,
  };
}

export function recordQuizResult(
  prev: UserProgress,
  entry: Omit<QuizHistoryEntry, 'id' | 'date'>,
  newMistakes: Omit<MistakeItem, 'addedAt'>[],
  correctMetaKeys: string[],
  clearedMistakeIds: string[] = [],
  todayIso: string = getTodayIso(),
  masteredItemKeys: string[] = []
): UserProgress {
  const withXp = applyXpAndStreak(prev, entry.xpEarned, todayIso);
  const withMasteredItems = recordMasteredQuizItems(withXp, masteredItemKeys);

  const historyEntry: QuizHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: todayIso,
  };

  const masteredSet = new Set(prev.masteredRadicals);
  for (const key of correctMetaKeys) {
    if (key.startsWith('chk-') || key.startsWith('ch-')) {
      masteredSet.add(key);
    }
  }

  const mistakeMap = new Map<string, MistakeItem>();
  for (const m of prev.mistakes) {
    if (!clearedMistakeIds.includes(m.id)) {
      mistakeMap.set(m.id, m);
    }
  }
  for (const m of newMistakes) {
    mistakeMap.set(m.id, { ...m, addedAt: todayIso });
  }

  return {
    ...withMasteredItems,
    masteredRadicals: Array.from(masteredSet).slice(0, 100),
    quizHistory: [historyEntry, ...prev.quizHistory].slice(0, 40),
    mistakes: Array.from(mistakeMap.values()).slice(0, 60),
  };
}

function emptyReadingItem(): ReadingProgressItem {
  return {
    read: false,
    noPinyin: false,
    review1d: false,
    review1w: false,
    review1m: false,
  };
}

export function toggleHDay(
  prev: UserProgress,
  textId: string,
  day: HDayKey,
  todayIso: string = getTodayIso()
): { updated: UserProgress; checked: boolean } {
  const existing = prev.readingProgress[textId] ?? emptyReadingItem();
  const prevHDays = existing.hDays ?? {};
  const nextChecked = !prevHDays[day];
  const nextHDays: Partial<Record<HDayKey, boolean>> = {
    ...prevHDays,
    [day]: nextChecked,
  };

  const anyDone = Object.values(nextHDays).some(Boolean);
  const nextItem: ReadingProgressItem = {
    ...existing,
    read: existing.read || anyDone,
    review1d: existing.review1d || Boolean(nextHDays.H2),
    review1w: existing.review1w || Boolean(nextHDays.H7),
    review1m: existing.review1m || Boolean(nextHDays.H30),
    lastReadDate: nextChecked ? todayIso : existing.lastReadDate,
    hDays: nextHDays,
  };

  const base = nextChecked ? applyXpAndStreak(prev, 5, todayIso) : prev;
  return {
    updated: {
      ...base,
      readingProgress: {
        ...base.readingProgress,
        [textId]: nextItem,
      },
    },
    checked: nextChecked,
  };
}

export function toggleStageDone(
  prev: UserProgress,
  textId: string,
  stage: StudyStageKey,
  todayIso: string = getTodayIso()
): { updated: UserProgress; checked: boolean } {
  const existing = prev.readingProgress[textId] ?? emptyReadingItem();
  const prevStages = existing.stageDone ?? {};
  const nextChecked = !prevStages[stage];
  const nextStages: Partial<Record<StudyStageKey, boolean>> = {
    ...prevStages,
    [stage]: nextChecked,
  };

  const nextItem: ReadingProgressItem = {
    ...existing,
    read: existing.read || nextChecked,
    lastReadDate: nextChecked ? todayIso : existing.lastReadDate,
    stageDone: nextStages,
  };

  const base = nextChecked ? applyXpAndStreak(prev, 4, todayIso) : prev;
  return {
    updated: {
      ...base,
      readingProgress: {
        ...base.readingProgress,
        [textId]: nextItem,
      },
    },
    checked: nextChecked,
  };
}

export function rubricKey(week: number, aspectId: string): string {
  return `rubric:w${week}:${aspectId}`;
}

export function getRubricScore(
  progress: UserProgress,
  week: number,
  aspectId: string
): number | null {
  const raw = progress.flashcardStrength[rubricKey(week, aspectId)];
  if (!raw) return null;
  const num = Number(raw);
  return num >= 1 && num <= 5 ? num : null;
}

export function setRubricScore(
  prev: UserProgress,
  week: number,
  aspectId: string,
  score: number | null
): UserProgress {
  const key = rubricKey(week, aspectId);
  const nextMap = { ...prev.flashcardStrength };
  if (score === null) {
    delete nextMap[key];
  } else {
    const clamped = Math.max(1, Math.min(5, Math.round(score)));
    nextMap[key] = String(clamped);
  }
  return {
    ...prev,
    flashcardStrength: nextMap,
  };
}

export function toggleConceptCheck(prev: UserProgress, checkId: string): UserProgress {
  const set = new Set(prev.masteredRadicals);
  if (set.has(checkId)) {
    set.delete(checkId);
  } else {
    set.add(checkId);
  }
  return {
    ...prev,
    masteredRadicals: Array.from(set).slice(0, 100),
  };
}

export function toggleWeekComplete(prev: UserProgress, week: number): UserProgress {
  const clamped = Math.max(1, Math.min(12, Math.round(week)));
  const exists = prev.completedDays.includes(clamped);
  const completedDays = exists
    ? prev.completedDays.filter((d) => d !== clamped)
    : [...prev.completedDays, clamped].sort((a, b) => a - b);
  return {
    ...prev,
    completedDays,
  };
}

export function getNextUncompletedWeek(completedDays: number[]): number {
  for (let w = 1; w <= 12; w++) {
    if (!completedDays.includes(w)) return w;
  }
  return 12;
}

export const LESSON_PASS_THRESHOLD = 60;

export function lessonScoreKey(lessonId: string): string {
  return `lsn:${lessonId}`;
}

export function getLessonStars(pct: number): 0 | 1 | 2 | 3 {
  if (pct >= 90) return 3;
  if (pct >= 75) return 2;
  if (pct >= LESSON_PASS_THRESHOLD) return 1;
  return 0;
}

export function parseLessonScore(raw?: string): LessonScoreRecord | null {
  if (!raw) return null;
  const parts = raw.split('|');
  if (parts.length < 3) return null;
  const bestPct = Number(parts[0]);
  const bestCorrect = Number(parts[1]);
  const total = Number(parts[2]);
  const lastPct = parts.length >= 4 ? Number(parts[3]) : bestPct;
  if (
    !Number.isFinite(bestPct) ||
    !Number.isFinite(bestCorrect) ||
    !Number.isFinite(total) ||
    total <= 0
  ) {
    return null;
  }
  const safeBestPct = Math.max(0, Math.min(100, Math.round(bestPct)));
  const safeLastPct = Number.isFinite(lastPct)
    ? Math.max(0, Math.min(100, Math.round(lastPct)))
    : safeBestPct;
  return {
    bestPct: safeBestPct,
    bestCorrect: Math.max(0, Math.min(total, Math.round(bestCorrect))),
    total: Math.round(total),
    lastPct: safeLastPct,
    passed: safeBestPct >= LESSON_PASS_THRESHOLD,
    stars: getLessonStars(safeBestPct),
  };
}

export function getLessonScore(
  progress: UserProgress,
  lessonId: string
): LessonScoreRecord | null {
  return parseLessonScore(progress.flashcardStrength[lessonScoreKey(lessonId)]);
}

export function recordLessonScore(
  prev: UserProgress,
  lessonId: string,
  correct: number,
  total: number,
  chapterLessonIds?: string[],
  chapterNumber?: number
): UserProgress {
  const safeTotal = Math.max(1, Math.round(total));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(correct)));
  const pct = Math.round((safeCorrect / safeTotal) * 100);
  const existing = getLessonScore(prev, lessonId);

  const bestPct = existing ? Math.max(existing.bestPct, pct) : pct;
  const bestCorrect =
    existing && existing.bestPct > pct ? existing.bestCorrect : safeCorrect;
  const recordTotal =
    existing && existing.bestPct > pct ? existing.total : safeTotal;

  const nextMap = {
    ...prev.flashcardStrength,
    [lessonScoreKey(lessonId)]: `${bestPct}|${bestCorrect}|${recordTotal}|${pct}`,
  };

  let completedPathNodes = prev.completedPathNodes;
  if (
    chapterNumber !== undefined &&
    chapterLessonIds &&
    chapterLessonIds.length > 0
  ) {
    const allPassed = chapterLessonIds.every((id) => {
      const rec = parseLessonScore(nextMap[lessonScoreKey(id)]);
      return Boolean(rec?.passed);
    });
    const nodeId = `bab-${chapterNumber}`;
    if (allPassed && !completedPathNodes.includes(nodeId)) {
      completedPathNodes = [...completedPathNodes, nodeId].slice(0, 100);
    }
  }

  return {
    ...prev,
    flashcardStrength: nextMap,
    completedPathNodes,
  };
}

// Local-only per-text variation notes (Stage 6) — kept outside Firestore's 500-key flashcardStrength cap
function readVariationNotesMap(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(VARNOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function loadVariationNote(textId: string): string {
  return readVariationNotesMap()[textId] ?? '';
}

export function saveVariationNote(textId: string, note: string): void {
  if (typeof window === 'undefined') return;
  try {
    const map = readVariationNotesMap();
    if (note.trim()) {
      map[textId] = note;
    } else {
      delete map[textId];
    }
    window.localStorage.setItem(VARNOTES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function loadLastTextId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_TEXT_STORAGE_KEY);
    return raw && raw.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

export function saveLastTextId(textId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_TEXT_STORAGE_KEY, textId);
  } catch {
    // ignore
  }
}

export interface ProgressBackupPayload {
  version: 1;
  app: 'mandarin-power-plant';
  exportedAt: string;
  progress: UserProgress;
  variationNotes?: Record<string, string>;
  lastTextId?: string | null;
}

export function exportProgressJson(progress: UserProgress): string {
  const payload: ProgressBackupPayload = {
    version: 1,
    app: 'mandarin-power-plant',
    exportedAt: new Date().toISOString(),
    progress,
    variationNotes: readVariationNotesMap(),
    lastTextId: loadLastTextId(),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateProgressJson(rawJson: string): {
  progress: UserProgress;
  variationNotes?: Record<string, string>;
  lastTextId?: string | null;
} {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Format file backup tidak valid.');
  }
  const source = (
    parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : parsed
  ) as Partial<UserProgress>;

  if (
    typeof source.xp !== 'number' &&
    !source.readingProgress &&
    !source.vocabSrs &&
    !source.quizHistory
  ) {
    throw new Error('File JSON tidak berisi data progres Mandarin PLTU.');
  }

  const normalized: UserProgress = {
    ...DEFAULT_PROGRESS,
    xp: Math.max(0, Number(source.xp) || 0),
    dailyGoalXp: Math.max(10, Math.min(1000, Number(source.dailyGoalXp) || 50)),
    streakDays: Math.max(0, Number(source.streakDays) || 0),
    lastActiveDate: typeof source.lastActiveDate === 'string' ? source.lastActiveDate : null,
    dailyXpLog: source.dailyXpLog && typeof source.dailyXpLog === 'object' ? source.dailyXpLog : {},
    completedPathNodes: Array.isArray(source.completedPathNodes)
      ? source.completedPathNodes.map(String).slice(0, 100)
      : [],
    completedDays: Array.isArray(source.completedDays)
      ? source.completedDays.map(Number).filter(Number.isFinite).slice(0, 60)
      : [],
    masteredRadicals: Array.isArray(source.masteredRadicals)
      ? source.masteredRadicals.map(String).slice(0, 100)
      : [],
    bestDecodeScore:
      source.bestDecodeScore && typeof source.bestDecodeScore === 'object'
        ? {
            meaning: Number(source.bestDecodeScore.meaning) || 0,
            sound: Number(source.bestDecodeScore.sound) || 0,
            total: Number(source.bestDecodeScore.total) || 0,
          }
        : null,
    quizHistory: Array.isArray(source.quizHistory) ? source.quizHistory.slice(0, 40) : [],
    mistakes: Array.isArray(source.mistakes) ? source.mistakes.slice(0, 60) : [],
    hidePinyin: Boolean(source.hidePinyin),
    hideIndo: Boolean(source.hideIndo),
    activeReviewDay: Math.max(1, Math.min(60, Number(source.activeReviewDay) || 1)),
    flashcardStrength:
      source.flashcardStrength && typeof source.flashcardStrength === 'object'
        ? source.flashcardStrength
        : {},
    readingProgress:
      source.readingProgress && typeof source.readingProgress === 'object'
        ? source.readingProgress
        : {},
    forgottenWords: Array.isArray(source.forgottenWords) ? source.forgottenWords.slice(0, 200) : [],
    masteredVocab: Array.isArray(source.masteredVocab)
      ? source.masteredVocab.map(String).slice(0, 2500)
      : [],
    vocabSrs:
      source.vocabSrs && typeof source.vocabSrs === 'object' ? source.vocabSrs : {},
  };

  let variationNotes: Record<string, string> | undefined;
  if (parsed.variationNotes && typeof parsed.variationNotes === 'object') {
    variationNotes = {};
    for (const [k, v] of Object.entries(parsed.variationNotes as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) {
        variationNotes[k] = v;
      }
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(VARNOTES_STORAGE_KEY, JSON.stringify(variationNotes));
      } catch {
        // ignore
      }
    }
  }

  const lastTextId = typeof parsed.lastTextId === 'string' ? parsed.lastTextId : null;
  if (lastTextId) {
    saveLastTextId(lastTextId);
  }

  return { progress: normalized, variationNotes, lastTextId };
}

