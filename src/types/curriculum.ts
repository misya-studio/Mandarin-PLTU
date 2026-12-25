export type ToneNumber = 0 | 1 | 2 | 3 | 4;

export type AppView = 'bacaan' | 'kuis' | 'pustaka' | 'progres';

export type ReadingSrsRating = 'again' | 'hard' | 'good' | 'easy';

export type HDayKey = 'H1' | 'H2' | 'H4' | 'H7' | 'H14' | 'H30';

export const H_DAY_KEYS: HDayKey[] = ['H1', 'H2', 'H4', 'H7', 'H14', 'H30'];

export type StudyStageKey = 'pahami' | 'shadowing' | 'cloze' | 'keywords' | 'id2zh' | 'record';

export type QuizCategory =
  | 'chapter'
  | 'tones'
  | 'grammar'
  | 'numbers'
  | 'systems'
  | 'safety'
  | 'traps'
  | 'manager'
  | 'vocab-srs'
  | 'mistakes'
  | 'lampiranA'
  | 'review';

export type QuizMode = 'zh2id' | 'id2zh' | 'listen';

export interface PltuVocabItem {
  hanzi: string;
  pinyin: string;
  indo: string;
  chapter?: number;
  sourceTextId?: string;
  category?: string;
}

export interface PltuSentence {
  hanzi: string;
  pinyin: string;
  indo: string;
  /** Keyword chunks (in Chinese) matching the PDF's colored bold blocks for Cloze & Kata Kunci. */
  keywords: string[];
}

export interface PltuFlow {
  label?: string;
  hanzi: string;
  pinyin: string;
  indo: string;
}

export interface PltuText {
  id: string;
  chapter: number;
  kind: 'core' | 'subsystem' | 'master';
  code: string;
  title: string;
  subtitleZh?: string;
  subtitlePy?: string;
  intro?: string;
  situation: string;
  flow?: PltuFlow[];
  sentences: PltuSentence[];
  vocab?: PltuVocabItem[];
}

export interface PltuDialogTurn {
  speaker: string;
  hanzi: string;
  pinyin: string;
  indo: string;
}

export interface PltuDialog {
  id: string;
  chapter: number;
  title: string;
  turns: PltuDialogTurn[];
}

export interface PltuKeySentence {
  id: string;
  chapter: number;
  hanzi: string;
  pinyin: string;
  indo: string;
}

export interface PltuGrammarItem {
  pattern: string;
  pinyin?: string;
  meaning: string;
  exampleZh: string;
  examplePy: string;
  exampleId: string;
}

export interface PltuConceptCheck {
  id: string;
  question: string;
  answer: string;
}

export interface PltuReviewQuestion {
  q: string;
  a: string;
}

export interface PltuChapter {
  number: number; // 0 = Panduan Metode, 1..14 = Bab 1..14
  code: string;
  title: string;
  titleZh: string;
  titlePy: string;
  summaryShort: string;
  whyImportant: string;
  objectives: string[];
  keyTerms: { hanzi: string; pinyin: string; indo: string }[];
  highlights: string[];
  conceptChecks: PltuConceptCheck[];
  reviewQuestions: PltuReviewQuestion[];
  speakingTasks: string[];
  refresher?: PltuReviewQuestion[];
  textIds: string[];
  subsystemCodes?: string[];
  pdfPage: number;
  noteBox?: {
    kind: 'lapangan' | 'nada' | 'speaking' | 'budaya' | 'keselamatan' | 'aturan';
    title: string;
    body: string;
  };
}

export interface LampiranAItem {
  id: string;
  hanzi: string;
  pinyin: string;
  indo: string;
}

export interface CommonMistakeItem {
  wrong: string;
  correct: string;
  correctPinyin: string;
  note: string;
}

export interface ManagerWordItem {
  hanzi: string;
  pinyin: string;
  indo: string;
}

export interface TranslationTrapItem {
  hanzi: string;
  pinyin: string;
  wrong: string;
  correct: string;
}

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  prompt: string;
  subPrompt?: string;
  hanzi?: string;
  hanziPinyin?: string;
  tone?: ToneNumber;
  choices: string[];
  correctAnswer: string;
  explanation: string;
  metaKey?: string;
  masteryKey?: string;
  quizMode?: QuizMode;
  audioText?: string;
  isConceptCard?: boolean;
  conceptNote?: string;
  conceptExamples?: { char: string; pinyin?: string; label: string }[];
  stepLabel?: string;
  stepKind?: 'materi' | 'cek' | 'latihan';
}

export interface PathSubLesson {
  id: string;
  chapter: number;
  code: string;
  title: string;
  titleZh?: string;
  /** Bahas apa */
  discusses: string;
  /** Melatih apa */
  trains: string;
  /** Ngecek konsep apa */
  checks: string;
  conceptCount: number;
  quizCount: number;
  durationMin: number;
  linkedTextIds?: string[];
}

export interface LessonScoreRecord {
  bestPct: number;
  bestCorrect: number;
  total: number;
  lastPct: number;
  passed: boolean;
  stars: 0 | 1 | 2 | 3;
}

export interface QuizHistoryEntry {
  id: string;
  date: string;
  category: QuizCategory;
  title: string;
  correct: number;
  total: number;
  xpEarned: number;
}

export interface MistakeItem {
  id: string;
  category: QuizCategory;
  prompt: string;
  hanzi?: string;
  hanziPinyin?: string;
  masteryKey?: string;
  tone?: ToneNumber;
  correctAnswer: string;
  choices: string[];
  explanation: string;
  addedAt: string;
}

export interface ReadingProgressItem {
  read: boolean;
  noPinyin: boolean;
  review1d: boolean;
  review1w: boolean;
  review1m: boolean;
  lastReadDate?: string;
  srsLevel?: number;
  srsIntervalDays?: number;
  srsEase?: number;
  nextReviewDate?: string;
  reviewCount?: number;
  lastRating?: ReadingSrsRating;
  score?: number;
  bestScore?: number;
  peekCount?: number;
  comprehensionCorrect?: number;
  comprehensionTotal?: number;
  /** PLTU H1..H30 repetition tracker checkboxes */
  hDays?: Partial<Record<HDayKey, boolean>>;
  /** PLTU 6-stage learning cycle checkboxes */
  stageDone?: Partial<Record<StudyStageKey, boolean>>;
}

export interface ForgottenWordItem {
  hanzi: string;
  pinyin: string;
  meaning: string;
  sourceTextId: string;
  sourceTitle: string;
  addedAt: string;
}

export interface VocabSrsItem {
  rating: ReadingSrsRating;
  srsLevel: number;
  srsIntervalDays: number;
  srsEase: number;
  nextReviewDate: string;
  reviewCount: number;
  lastReviewDate: string;
}

export interface UserProgress {
  xp: number;
  dailyGoalXp: number;
  streakDays: number;
  lastActiveDate: string | null;
  dailyXpLog: Record<string, number>;
  /** Completed chapter nodes ('bab-0'..'bab-14') and milestone keys */
  completedPathNodes: string[];
  /** Completed weeks (1..12) from Bab 13 schedule */
  completedDays: number[];
  /** Checked concept checks / refresher IDs */
  masteredRadicals: string[];
  /** Best 60-second report / Teks Master evaluation score */
  bestDecodeScore: {
    meaning: number;
    sound: number;
    total: number;
  } | null;
  quizHistory: QuizHistoryEntry[];
  mistakes: MistakeItem[];
  hidePinyin: boolean;
  hideIndo: boolean;
  /** Active study week (1..12) */
  activeReviewDay: number;
  /** Stores flashcard ratings ('strong' | 'review') and rubric scores ('rubric:w2:nada' -> '1'..'5') */
  flashcardStrength: Record<string, string>;
  /** Per-text PLTU reading/SRS/H1..H30 tracker map */
  readingProgress: Record<string, ReadingProgressItem>;
  forgottenWords: ForgottenWordItem[];
  masteredVocab: string[];
  vocabSrs: Record<string, VocabSrsItem>;
}
