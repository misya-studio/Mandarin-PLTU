import { useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  History,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { PLTU_CHAPTERS, RUBRIC_ASPECTS, RUBRIC_WEEKS } from '../data/pltuChapters';
import { ALL_PLTU_TEXTS } from '../data/pltuTexts';
import { ReadingProgressItem, UserProgress } from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import {
  getChapterQuizMasteryTokens,
  getChapterQuizPoolStats,
} from '../utils/quizBuilder';
import {
  diffDaysIso,
  formatDueLabel,
  formatIntervalShort,
  isReadingDue,
  RATING_META,
} from '../utils/readingSrs';
import {
  exportProgressJson,
  getChapterMasteredItemTokens,
  getRubricScore,
  parseAndValidateProgressJson,
} from '../utils/storage';
import { getLast7DaysIso, getLevelInfo, getTodayIso } from '../utils/tone';

interface ProgressViewProps {
  progress: UserProgress;
  onOpenText: (textId: string) => void;
  onStartChapterQuiz: (chapterNumber: number) => void;
  onOpenReport60: () => void;
  onResetProgress: () => void;
  onImportProgress: (imported: UserProgress) => void;
}

type SrsStatusFilter = 'all' | 'due' | 'scheduled' | 'unread';

const TOTAL_TEXTS = ALL_PLTU_TEXTS.length; // 95

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatDateId(iso: string | undefined): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  const mIdx = Number(m) - 1;
  const mLabel = MONTHS_ID[mIdx] ?? m;
  return `${Number(d)} ${mLabel} ${y}`;
}

function getRowBucket(
  rp: ReadingProgressItem | undefined,
  todayIso: string
): { bucket: 'due' | 'scheduled' | 'unrated_read' | 'unread'; sortRank: number } {
  if (!rp || (!rp.read && !rp.nextReviewDate && !rp.lastReadDate)) {
    return { bucket: 'unread', sortRank: 4 };
  }
  if (isReadingDue(rp, todayIso)) {
    const isOverdue = rp.nextReviewDate ? diffDaysIso(todayIso, rp.nextReviewDate) < 0 : false;
    return { bucket: 'due', sortRank: isOverdue ? 0 : 1 };
  }
  if (rp.nextReviewDate) {
    return { bucket: 'scheduled', sortRank: 2 };
  }
  return { bucket: 'unrated_read', sortRank: 3 };
}

export function ProgressView({
  progress,
  onOpenText,
  onStartChapterQuiz,
  onOpenReport60,
  onResetProgress,
  onImportProgress,
}: ProgressViewProps) {
  const [srsChapter, setSrsChapter] = useState<number | 'all'>('all');
  const [srsStatusFilter, setSrsStatusFilter] = useState<SrsStatusFilter>('all');
  const [srsQuery, setSrsQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportBackup = () => {
    try {
      const json = exportProgressJson(progress);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-mandarin-pltu-${getTodayIso()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupNotice({ kind: 'ok', text: 'File backup JSON berhasil diunduh.' });
    } catch {
      setBackupNotice({ kind: 'err', text: 'Gagal mengekspor data backup.' });
    }
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        const { progress: parsed } = parseAndValidateProgressJson(raw);
        onImportProgress(parsed);
        setBackupNotice({ kind: 'ok', text: 'Progres berhasil dipulihkan dari file backup.' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'File JSON tidak valid.';
        setBackupNotice({ kind: 'err', text: msg });
      }
    };
    reader.readAsText(file);
  };

  const todayIso = getTodayIso();
  const levelInfo = getLevelInfo(progress.xp);
  const todayXp = progress.dailyXpLog[todayIso] ?? 0;
  const dailyPct = Math.min(100, Math.round((todayXp / Math.max(1, progress.dailyGoalXp)) * 100));

  const mainChapters = useMemo(() => PLTU_CHAPTERS.filter((c) => c.number >= 1), []);
  const completedChapters = useMemo(
    () =>
      mainChapters.filter((ch) =>
        progress.completedPathNodes.includes(`bab-${ch.number}`)
      ).length,
    [mainChapters, progress.completedPathNodes]
  );

  const practicedTexts = useMemo(
    () =>
      ALL_PLTU_TEXTS.filter((t) => progress.readingProgress[t.id]?.read).length,
    [progress.readingProgress]
  );

  // Per-chapter quiz item mastery (Bab 1–14)
  const quizMasteryRows = useMemo(() => {
    const chapters = PLTU_CHAPTERS.filter((c) => c.number >= 1 && c.number <= 14);
    return chapters.map((ch) => {
      const stats = getChapterQuizPoolStats(ch.number);
      const validTokens = getChapterQuizMasteryTokens(ch.number);
      const masteredSet = getChapterMasteredItemTokens(progress, ch.number);
      const mastered = validTokens.filter((t) => masteredSet.has(t)).length;
      const pct = stats.total > 0 ? Math.round((mastered / stats.total) * 100) : 0;
      return { ch, stats, mastered, pct };
    });
  }, [progress]);

  const totalQuizPool = useMemo(
    () => quizMasteryRows.reduce((acc, r) => acc + r.stats.total, 0),
    [quizMasteryRows]
  );
  const totalMasteredItems = useMemo(
    () => quizMasteredSum(quizMasteryRows),
    [quizMasteryRows]
  );
  const totalQuizPct =
    totalQuizPool > 0 ? Math.round((totalMasteredItems / totalQuizPool) * 100) : 0;

  const last7Days = useMemo(() => {
    return getLast7DaysIso().map(({ iso, shortLabel }) => ({
      iso,
      label: shortLabel,
      xp: progress.dailyXpLog[iso] ?? 0,
    }));
  }, [progress.dailyXpLog]);

  const maxWeekXp = Math.max(progress.dailyGoalXp, ...last7Days.map((d) => d.xp), 50);

  const vocabCounts = useMemo(() => {
    const counts = { easy: 0, good: 0, hard: 0, again: 0 };
    for (const item of Object.values(progress.vocabSrs)) {
      if (item.rating && counts[item.rating] !== undefined) {
        counts[item.rating]++;
      }
    }
    return counts;
  }, [progress.vocabSrs]);
  const totalRatedVocab = vocabCounts.easy + vocabCounts.good + vocabCounts.hard + vocabCounts.again;

  const rubricSummary = useMemo(() => {
    return RUBRIC_WEEKS.map((w) => {
      const scores: number[] = [];
      for (const a of RUBRIC_ASPECTS) {
        const s = getRubricScore(progress, w, a.id);
        if (s !== null) scores.push(s);
      }
      const avg = scores.length > 0 ? scores.reduce((acc, v) => acc + v, 0) / scores.length : null;
      return { week: w, avg, filled: scores.length };
    });
  }, [progress]);

  const trackerChapters = useMemo(
    () => PLTU_CHAPTERS.filter((c) => c.textIds.length > 0),
    []
  );

  // Automatic SRS tracker summary & sorted list
  const srsSummary = useMemo(() => {
    let due = 0;
    let scheduled = 0;
    let unread = 0;
    let unratedRead = 0;
    for (const t of ALL_PLTU_TEXTS) {
      const { bucket } = getRowBucket(progress.readingProgress[t.id], todayIso);
      if (bucket === 'due') due++;
      else if (bucket === 'scheduled') scheduled++;
      else if (bucket === 'unrated_read') unratedRead++;
      else unread++;
    }
    return { due, scheduled, unratedRead, unread };
  }, [progress.readingProgress, todayIso]);

  const srsRows = useMemo(() => {
    const q = srsQuery.trim().toLowerCase();
    const enriched = ALL_PLTU_TEXTS.map((text, idx) => {
      const rp = progress.readingProgress[text.id];
      const info = getRowBucket(rp, todayIso);
      const dueMeta = formatDueLabel(rp, todayIso);
      return { text, idx, rp, ...info, dueMeta };
    });

    const filtered = enriched.filter((row) => {
      if (srsChapter !== 'all' && row.text.chapter !== srsChapter) return false;
      if (srsStatusFilter === 'due' && row.bucket !== 'due') return false;
      if (srsStatusFilter === 'scheduled' && row.bucket !== 'scheduled') return false;
      if (srsStatusFilter === 'unread' && row.bucket !== 'unread') return false;
      if (q) {
        return (
          row.text.code.toLowerCase().includes(q) ||
          row.text.title.toLowerCase().includes(q)
        );
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
      if (a.sortRank <= 2) {
        const da = a.rp?.nextReviewDate ?? '9999-12-31';
        const db = b.rp?.nextReviewDate ?? '9999-12-31';
        if (da !== db) return da.localeCompare(db);
      }
      return a.idx - b.idx;
    });

    return filtered;
  }, [progress.readingProgress, todayIso, srsChapter, srsStatusFilter, srsQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Hero XP / Level / Streak */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#115E59] text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-teal-100">
              Level {levelInfo.level} · Progres Belajar 电厂汉语
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              {levelInfo.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-teal-50/95 pt-1">
              <span className="inline-flex items-center gap-1.5 font-bold tabular-nums">
                <Award className="w-4 h-4 text-amber-300" />
                {progress.xp} XP
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold tabular-nums">
                <Flame className="w-4 h-4 text-orange-300" />
                {progress.streakDays} hari beruntun
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold tabular-nums">
                <CalendarCheck className="w-4 h-4 text-teal-200" />
                {progress.completedDays.length}/12 minggu
              </span>
            </div>
          </div>

          <div className="w-full lg:w-80 rounded-2xl bg-white/12 border border-white/15 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-300" />
                Target Harian
              </span>
              <span className="tabular-nums">
                {todayXp} / {progress.dailyGoalXp} XP ({dailyPct}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-300 transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-teal-100/90 tabular-nums">
              <span>Progres Level {levelInfo.level} → {levelInfo.level + 1}</span>
              <span>{Math.round(levelInfo.pct)}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <BookOpen className="w-4 h-4 text-teal-600" />
            Teks Dilatih
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums font-display">
            {practicedTexts}
            <span className="text-base font-semibold text-slate-400">/{TOTAL_TEXTS}</span>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
            Penguasaan Soal
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums font-display">
            {totalMasteredItems}
            <span className="text-base font-semibold text-slate-400">/{totalQuizPool}</span>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            Bab Selesai
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums font-display">
            {completedChapters}
            <span className="text-base font-semibold text-slate-400">/{mainChapters.length}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenReport60}
          className="text-left rounded-2xl bg-white border border-slate-200 hover:border-teal-400 p-5 shadow-xs transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Trophy className="w-4 h-4 text-amber-500" />
            Laporan 60s Terbaik
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums font-display">
            {progress.bestDecodeScore ? (
              <>
                {progress.bestDecodeScore.total}
                <span className="text-base font-semibold text-slate-400">/10</span>
              </>
            ) : (
              <span className="text-lg font-bold text-teal-700">Uji Sekarang</span>
            )}
          </div>
        </button>
      </section>

      {/* Activity 7 days + Vocab SRS Summary + Rubric Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-day bar chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 font-display">
              Aktivitas 7 Hari Terakhir
            </h2>
            <span className="text-xs font-mono text-slate-500">XP / hari</span>
          </div>
          <div className="h-44 flex items-end justify-between gap-2 pt-4">
            {last7Days.map((d) => {
              const heightPct = d.xp > 0 ? Math.max(8, Math.round((d.xp / maxWeekXp) * 100)) : 4;
              const isToday = d.iso === todayIso;
              return (
                <div key={d.iso} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                    {d.xp > 0 ? d.xp : ''}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        isToday
                          ? 'bg-teal-600'
                          : d.xp >= progress.dailyGoalXp
                          ? 'bg-emerald-500'
                          : d.xp > 0
                          ? 'bg-teal-300'
                          : 'bg-slate-100'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      isToday ? 'text-teal-700 font-bold' : 'text-slate-500'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vocab SRS 4-Color Breakdown (aligned with VOCAB_RATING_COLORS) */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 font-display">
              Kosakata Teknis SRS
            </h2>
            <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
              {totalRatedVocab} kata
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3">
              <div className="text-xs font-bold text-sky-700">Sangat Mudah</div>
              <div className="text-xl font-extrabold text-sky-900 tabular-nums mt-0.5">
                {vocabCounts.easy}
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
              <div className="text-xs font-bold text-emerald-700">Lancar</div>
              <div className="text-xl font-extrabold text-emerald-900 tabular-nums mt-0.5">
                {vocabCounts.good}
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
              <div className="text-xs font-bold text-amber-700">Sulit</div>
              <div className="text-xl font-extrabold text-amber-900 tabular-nums mt-0.5">
                {vocabCounts.hard}
              </div>
            </div>
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
              <div className="text-xs font-bold text-rose-700">Ulangi</div>
              <div className="text-xl font-extrabold text-rose-900 tabular-nums mt-0.5">
                {vocabCounts.again}
              </div>
            </div>
          </div>
        </div>

        {/* Rubric Self-Assessment Summary */}
        <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 font-display">
            Rata-Rata Rubrik
          </h2>
          <div className="space-y-2.5">
            {rubricSummary.map((r) => (
              <div key={r.week} className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-bold text-slate-500 w-9 shrink-0">
                  M{r.week}
                </span>
                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-500"
                    style={{ width: r.avg ? `${(r.avg / 5) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-700 tabular-nums w-8 text-right">
                  {r.avg !== null ? r.avg.toFixed(1) : '–'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter Progress 1-14 (Reading Texts) */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 font-display">
          Kemajuan 14 Bab Kurikulum
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
          {mainChapters.map((ch) => {
            const theme = getChapterTheme(ch.number);
            const done = progress.completedPathNodes.includes(`bab-${ch.number}`);
            const totalInCh = ch.textIds.length;
            const readInCh = ch.textIds.filter(
              (id) => progress.readingProgress[id]?.read
            ).length;
            const pct = totalInCh > 0 ? Math.round((readInCh / totalInCh) * 100) : done ? 100 : 0;
            return (
              <div key={ch.number} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-800 truncate">
                    {ch.code}: {ch.title}
                  </span>
                  <span className="font-mono font-bold text-slate-500 tabular-nums shrink-0">
                    {totalInCh > 0 ? `${readInCh}/${totalInCh} teks` : done ? 'Selesai' : '0%'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${theme.progressBar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quiz Mastery per Chapter (Bab 2-12) */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 font-display flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              Penguasaan Soal per Bab
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jumlah item unik yang pernah dijawab benar dari total bank soal kuis tiap bab. Klik bab untuk langsung latihan.
            </p>
          </div>
          <div className="text-xs font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200/80 px-3 py-1.5 rounded-xl tabular-nums shrink-0 self-start sm:self-auto">
            {totalMasteredItems}/{totalQuizPool} item · {totalQuizPct}%
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quizMasteryRows.map(({ ch, stats, mastered, pct }) => {
            const theme = getChapterTheme(ch.number);
            return (
              <button
                key={ch.number}
                type="button"
                onClick={() => onStartChapterQuiz(ch.number)}
                className="text-left rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-teal-300 p-3.5 transition-all space-y-2 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md shrink-0 ${theme.badgeBg} ${theme.text}`}
                    >
                      B{ch.number}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {ch.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-teal-700 tabular-nums shrink-0">
                    {pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${theme.progressBar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="truncate">{stats.breakdown}</span>
                  <span className="font-mono font-semibold text-slate-700 tabular-nums shrink-0">
                    {mastered}/{stats.total} item
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Automatic SRS Repetition Tracker */}
      <section className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-display flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600" />
                Pelacak Pengulangan Otomatis (SRS)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Jadwal otomatis mengikuti penilaian spaced repetition pada setiap teks. Teks jatuh tempo diurutkan paling atas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
              <button
                type="button"
                onClick={() =>
                  setSrsStatusFilter(srsStatusFilter === 'due' ? 'all' : 'due')
                }
                className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  srsStatusFilter === 'due'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                }`}
              >
                Jatuh Tempo: {srsSummary.due}
              </button>
              <button
                type="button"
                onClick={() =>
                  setSrsStatusFilter(srsStatusFilter === 'scheduled' ? 'all' : 'scheduled')
                }
                className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  srsStatusFilter === 'scheduled'
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
                }`}
              >
                Terjadwal: {srsSummary.scheduled}
              </button>
              <button
                type="button"
                onClick={() =>
                  setSrsStatusFilter(srsStatusFilter === 'unread' ? 'all' : 'unread')
                }
                className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  srsStatusFilter === 'unread'
                    ? 'bg-slate-700 text-white border-slate-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Belum Dibaca: {srsSummary.unread}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={srsQuery}
                onChange={(e) => setSrsQuery(e.target.value)}
                placeholder="Cari kode atau judul teks..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
              />
            </div>
            <select
              value={srsChapter}
              onChange={(e) =>
                setSrsChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Filter bab pelacak SRS"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="all">Semua Bab ({TOTAL_TEXTS} teks)</option>
              {trackerChapters.map((c) => (
                <option key={c.number} value={c.number}>
                  {c.code}: {c.title} ({c.textIds.length})
                </option>
              ))}
            </select>
            <select
              value={srsStatusFilter}
              onChange={(e) => setSrsStatusFilter(e.target.value as SrsStatusFilter)}
              aria-label="Filter status pelacak SRS"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="all">Semua Status ({TOTAL_TEXTS})</option>
              <option value="due">Jatuh Tempo ({srsSummary.due})</option>
              <option value="scheduled">Terjadwal ({srsSummary.scheduled})</option>
              <option value="unread">Belum Dibaca ({srsSummary.unread})</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="sticky top-0 bg-white z-10 border-b border-slate-200 shadow-2xs">
              <tr>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600">Teks</th>
                <th className="py-2.5 px-2 text-xs font-bold text-slate-600">Judul</th>
                <th className="py-2.5 px-2 text-xs font-bold text-slate-600">Status</th>
                <th className="py-2.5 px-2 text-xs font-bold text-slate-600">Baca Terakhir</th>
                <th className="py-2.5 px-2 text-xs font-bold text-slate-600">Pengulangan Selanjutnya</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-600 text-right">Interval / Nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {srsRows.map(({ text, rp, bucket, dueMeta }) => {
                const theme = getChapterTheme(text.chapter);
                const statusBadge =
                  bucket === 'due'
                    ? dueMeta.status === 'overdue'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                    : bucket === 'scheduled'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : bucket === 'unrated_read'
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200';

                const statusLabel =
                  bucket === 'due'
                    ? dueMeta.status === 'overdue'
                      ? 'Terlambat'
                      : 'Jatuh Tempo'
                    : bucket === 'scheduled'
                    ? 'Terjadwal'
                    : bucket === 'unrated_read'
                    ? 'Belum Dinilai'
                    : 'Belum Dibaca';

                const nextReviewText =
                  bucket === 'due'
                    ? rp?.nextReviewDate
                      ? `${formatDateId(rp.nextReviewDate)} · ${dueMeta.label}`
                      : dueMeta.label
                    : bucket === 'scheduled' && rp?.nextReviewDate
                    ? `${formatDateId(rp.nextReviewDate)} · ${dueMeta.label}`
                    : bucket === 'unrated_read'
                    ? 'Nilai SRS di teks'
                    : '—';

                const intervalLabel =
                  rp && typeof rp.srsIntervalDays === 'number' && rp.lastRating
                    ? formatIntervalShort(rp.srsIntervalDays)
                    : null;
                const ratingLabel = rp?.lastRating ? RATING_META[rp.lastRating].label : null;

                return (
                  <tr
                    key={text.id}
                    className={`hover:bg-slate-50/80 ${
                      bucket === 'due' ? 'bg-rose-50/20' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenText(text.id)}
                        className={`text-xs font-bold font-mono px-2 py-0.5 rounded-md cursor-pointer hover:opacity-80 ${theme.badgeBg} ${theme.text}`}
                      >
                        {text.code}
                      </button>
                    </td>
                    <td className="py-2.5 px-2">
                      <button
                        type="button"
                        onClick={() => onOpenText(text.id)}
                        className="text-xs font-medium text-slate-800 hover:text-teal-700 text-left line-clamp-1 cursor-pointer"
                      >
                        {text.title}
                      </button>
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-md border ${statusBadge}`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDateId(rp?.lastReadDate)}
                    </td>
                    <td
                      className={`py-2.5 px-2 text-xs whitespace-nowrap tabular-nums ${
                        bucket === 'due'
                          ? dueMeta.status === 'overdue'
                            ? 'text-rose-700 font-bold'
                            : 'text-amber-800 font-semibold'
                          : bucket === 'scheduled'
                          ? 'text-teal-800 font-medium'
                          : 'text-slate-400'
                      }`}
                    >
                      {nextReviewText}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-right whitespace-nowrap tabular-nums">
                      {intervalLabel && ratingLabel ? (
                        <span className="text-slate-700 font-medium">
                          {intervalLabel} <span className="text-slate-300">·</span>{' '}
                          <span className="font-bold">{ratingLabel}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {srsRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    Tidak ada teks yang cocok dengan filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quiz History + Reset Data */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <History className="w-4 h-4 text-slate-600" />
            <h2 className="text-sm font-extrabold text-slate-900 font-display">
              Riwayat Kuis Terakhir
            </h2>
          </div>
          {progress.quizHistory.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              Belum ada riwayat kuis. Selesaikan satu kuis di tab Latihan untuk mulai mencatat skor.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {progress.quizHistory.map((h) => {
                const acc = h.total > 0 ? Math.round((h.correct / h.total) * 100) : 0;
                return (
                  <div key={h.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{h.title}</div>
                      <div className="text-xs text-slate-500 font-mono">{h.date}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                          acc >= 80
                            ? 'bg-emerald-50 text-emerald-700'
                            : acc >= 60
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {h.correct}/{h.total} ({acc}%)
                      </span>
                      <span className="text-xs font-bold text-teal-700">+{h.xpEarned} XP</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          {/* Backup & Restore */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-teal-700">
                <Download className="w-4 h-4" />
                <h2 className="text-sm font-extrabold font-display">Backup &amp; Pulihkan Progres</h2>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Simpan cadangan XP, jadwal SRS, catatan variasi, dan skor ke file JSON atau pulihkan di perangkat lain.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold py-2.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold py-2.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Impor JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  handleImportFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            {backupNotice && (
              <p
                className={`text-xs font-semibold ${
                  backupNotice.kind === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {backupNotice.text}
              </p>
            )}
          </div>

          {/* Reset Progres */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-rose-700">
                <RotateCcw className="w-4 h-4" />
                <h2 className="text-sm font-extrabold font-display">Reset Progres Belajar</h2>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Hapus seluruh XP, status SRS teks, penguasaan soal, skor rubrik, status SRS kosakata, dan riwayat kuis dari perangkat ini (serta cloud jika sedang masuk).
              </p>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Reset Semua Data
              </button>
            ) : (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-2.5">
                <p className="text-xs font-bold text-rose-900">
                  Yakin ingin menghapus seluruh progres? Tindakan ini tidak bisa dibatalkan.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold py-2 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function quizMasteredSum(rows: { mastered: number }[]): number {
  let sum = 0;
  for (const r of rows) sum += r.mastered;
  return sum;
}
