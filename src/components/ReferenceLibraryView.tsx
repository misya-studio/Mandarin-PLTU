import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  Calculator,
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Layers,
  MessageSquare,
  Scale,
  Search,
  ShieldAlert,
  Volume2,
  Workflow,
  X,
} from 'lucide-react';
import {
  DAILY_ROUTINE_40,
  PLTU_CHAPTERS,
  RUBRIC_ASPECTS,
  RUBRIC_WEEKS,
  WEEKLY_PLAN_12,
} from '../data/pltuChapters';
import {
  CHANGE_WORDS,
  CIRCUMLOCUTION_EXAMPLES,
  CORE_GRAMMAR,
  EMERGENCY_PHRASES,
  EXTRA_MEETING_SITUATIONS,
  INTERPRETER_STEPS,
  INTERPRETER_SYMBOLS,
  LAB_UNITS,
  LAMPIRAN_A,
  LAMPIRAN_B,
  LAMPIRAN_C,
  LOTO_STEPS,
  MAIN_PLTU_FLOWS,
  MANAGER_ETIQUETTE,
  MEETING_PHRASE_SECTIONS,
  MINIMAL_PAIRS,
  NUMBER_EXAMPLES,
  PARAMETER_EXAMPLES,
  PLTU_30S_INTRO,
  PLTU_DIALOGS,
  PLTU_UNITS,
  POLITE_SPEAKING_TIP,
  PROCUREMENT_STEPS,
  QA_DRILLS,
  ROLEPLAY_SCENARIOS,
  STRUCTURE_DIFFS,
  SUBSTITUTION_DRILL,
  TIME_EXPRESSIONS,
  TRANSLATION_TRAPS,
} from '../data/pltuReference';
import { getAllSubsystemFlows } from '../data/pltuTexts';
import { ALL_PLTU_VOCAB } from '../data/pltuVocabIndex';
import { PltuVocabItem, ReadingSrsRating, UserProgress } from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import {
  formatVocabDueLabel,
  RATING_META,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import { getRubricScore } from '../utils/storage';
import {
  getTodayIso,
  getTtsRate,
  setTtsRate,
  speakHanzi,
  TTS_RATES,
} from '../utils/tone';

type RefTab =
  | 'lampiranA'
  | 'dialog'
  | 'alur'
  | 'angka'
  | 'tatabahasa'
  | 'konsep'
  | 'glosarium'
  | 'rubrik';

interface ReferenceLibraryViewProps {
  progress: UserProgress;
  hidePinyin: boolean;
  hideIndo: boolean;
  onToggleHidePinyin: () => void;
  onToggleHideIndo: () => void;
  onRateVocab: (hanzi: string, rating: ReadingSrsRating) => void;
  onToggleWeekComplete: (week: number) => void;
  onSetRubricScore: (week: number, aspectId: string, score: number | null) => void;
  onOpenText: (textId: string) => void;
  onStartFilteredQuiz: (title: string, vocabList: PltuVocabItem[]) => void;
  onStartFilteredFlashcards: (title: string, vocabList: PltuVocabItem[]) => void;
}

const TABS: { id: RefTab; label: string; icon: typeof BookMarked }[] = [
  { id: 'lampiranA', label: 'Lampiran A', icon: BookMarked },
  { id: 'dialog', label: 'Dialog Bab', icon: MessageSquare },
  { id: 'alur', label: 'Alur PLTU', icon: Workflow },
  { id: 'angka', label: 'Angka & Satuan', icon: Calculator },
  { id: 'tatabahasa', label: 'Tata Bahasa & Panduan', icon: Scale },
  { id: 'konsep', label: 'Cek Konsep', icon: HelpCircle },
  { id: 'glosarium', label: 'Glosarium', icon: FileText },
  { id: 'rubrik', label: 'Rubrik & 12 Minggu', icon: CalendarCheck2 },
];

const SRS_ORDER: ReadingSrsRating[] = ['again', 'hard', 'good', 'easy'];

export function ReferenceLibraryView({
  progress,
  hidePinyin,
  hideIndo,
  onToggleHidePinyin,
  onToggleHideIndo,
  onRateVocab,
  onToggleWeekComplete,
  onSetRubricScore,
  onOpenText,
  onStartFilteredQuiz,
  onStartFilteredFlashcards,
}: ReferenceLibraryViewProps) {
  const [activeTab, setActiveTab] = useState<RefTab>('lampiranA');
  const [lampiranQuery, setLampiranQuery] = useState('');
  const [dialogChapter, setDialogChapter] = useState<number | 'all'>('all');
  const [konsepChapter, setKonsepChapter] = useState<number | 'all'>('all');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [drillUnitIdx, setDrillUnitIdx] = useState(0);
  const [drillPartIdx, setDrillPartIdx] = useState(0);
  const [drillIssueIdx, setDrillIssueIdx] = useState(0);
  const [drillTeamIdx, setDrillTeamIdx] = useState(0);
  const [ttsRate, setTtsRateState] = useState<number>(() => getTtsRate());
  const [vocabQuery, setVocabQuery] = useState('');
  const [vocabChapter, setVocabChapter] = useState<number | 'all'>('all');
  const [vocabRatingFilter, setVocabRatingFilter] = useState<ReadingSrsRating | 'all' | 'unrated'>('all');
  const [selectedVocabHanzi, setSelectedVocabHanzi] = useState<string | null>(null);
  const [vocabRevealPinyin, setVocabRevealPinyin] = useState(false);
  const [vocabRevealIndo, setVocabRevealIndo] = useState(false);
  const [flowQuery, setFlowQuery] = useState('');

  const handleChangeRate = (nextRate: number) => {
    setTtsRateState(setTtsRate(nextRate));
  };

  const todayIso = getTodayIso();
  const subsystemFlows = useMemo(() => getAllSubsystemFlows(), []);

  const filteredLampiranA = useMemo(() => {
    const q = lampiranQuery.trim().toLowerCase();
    if (!q) return LAMPIRAN_A;
    return LAMPIRAN_A.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.hanzi.includes(q) ||
        item.pinyin.toLowerCase().includes(q) ||
        item.indo.toLowerCase().includes(q)
    );
  }, [lampiranQuery]);

  const filteredSubsystemFlows = useMemo(() => {
    const q = flowQuery.trim().toLowerCase();
    if (!q) return subsystemFlows;
    return subsystemFlows.filter(
      (f) =>
        f.id.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        f.flows.some(
          (step) =>
            step.hanzi.includes(q) ||
            step.pinyin.toLowerCase().includes(q) ||
            step.indo.toLowerCase().includes(q)
        )
    );
  }, [subsystemFlows, flowQuery]);

  const vocabChapters = useMemo(
    () => PLTU_CHAPTERS.filter((c) => c.number >= 1 && c.number <= 13),
    []
  );

  // Base filtered list (by chapter + search only) so legend counts stay accurate
  const vocabBaseFiltered = useMemo(() => {
    const q = vocabQuery.trim().toLowerCase();
    return ALL_PLTU_VOCAB.filter((v) => {
      if (vocabChapter !== 'all' && v.chapter !== vocabChapter) return false;
      if (!q) return true;
      return (
        v.hanzi.includes(q) ||
        v.pinyin.toLowerCase().includes(q) ||
        v.indo.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    });
  }, [vocabQuery, vocabChapter]);

  const vocabLegendCounts = useMemo(() => {
    const counts = { all: vocabBaseFiltered.length, unrated: 0, again: 0, hard: 0, good: 0, easy: 0 };
    for (const v of vocabBaseFiltered) {
      const r = progress.vocabSrs[v.hanzi]?.rating;
      if (!r) counts.unrated++;
      else counts[r]++;
    }
    return counts;
  }, [vocabBaseFiltered, progress.vocabSrs]);

  const filteredVocab = useMemo(() => {
    return vocabBaseFiltered.filter((v) => {
      const srs = progress.vocabSrs[v.hanzi];
      if (vocabRatingFilter === 'unrated' && srs) return false;
      if (
        vocabRatingFilter !== 'all' &&
        vocabRatingFilter !== 'unrated' &&
        srs?.rating !== vocabRatingFilter
      ) {
        return false;
      }
      return true;
    });
  }, [vocabBaseFiltered, vocabRatingFilter, progress.vocabSrs]);

  const selectedVocabIndex = useMemo(() => {
    if (!selectedVocabHanzi) return -1;
    return filteredVocab.findIndex((v) => v.hanzi === selectedVocabHanzi);
  }, [filteredVocab, selectedVocabHanzi]);

  const selectedVocab = useMemo(() => {
    if (!selectedVocabHanzi) return null;
    if (selectedVocabIndex >= 0) return filteredVocab[selectedVocabIndex];
    return ALL_PLTU_VOCAB.find((v) => v.hanzi === selectedVocabHanzi) ?? null;
  }, [selectedVocabHanzi, selectedVocabIndex, filteredVocab]);

  const openVocabDetail = (hanzi: string) => {
    setSelectedVocabHanzi(hanzi);
    setVocabRevealPinyin(false);
    setVocabRevealIndo(false);
  };

  useEffect(() => {
    if (!selectedVocabHanzi) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedVocabHanzi(null);
      } else if (e.key === 'ArrowLeft' && selectedVocabIndex > 0) {
        openVocabDetail(filteredVocab[selectedVocabIndex - 1].hanzi);
      } else if (
        e.key === 'ArrowRight' &&
        selectedVocabIndex >= 0 &&
        selectedVocabIndex < filteredVocab.length - 1
      ) {
        openVocabDetail(filteredVocab[selectedVocabIndex + 1].hanzi);
      } else if (e.key === '1') {
        onRateVocab(selectedVocabHanzi, 'again');
      } else if (e.key === '2') {
        onRateVocab(selectedVocabHanzi, 'hard');
      } else if (e.key === '3') {
        onRateVocab(selectedVocabHanzi, 'good');
      } else if (e.key === '4') {
        onRateVocab(selectedVocabHanzi, 'easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const vocabGroupedByChapter = useMemo(() => {
    const map = new Map<number, typeof filteredVocab>();
    for (const v of filteredVocab) {
      const ch = v.chapter ?? 0;
      const list = map.get(ch) ?? [];
      list.push(v);
      map.set(ch, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredVocab]);

  const weakFilteredVocab = useMemo(
    () =>
      vocabBaseFiltered.filter((v) => {
        const r = progress.vocabSrs[v.hanzi]?.rating;
        return r === 'again' || r === 'hard';
      }),
    [vocabBaseFiltered, progress.vocabSrs]
  );

  const dialogChapters = useMemo(
    () => Array.from(new Set(PLTU_DIALOGS.map((d) => d.chapter))).sort((a, b) => a - b),
    []
  );

  const filteredDialogs = useMemo(
    () =>
      dialogChapter === 'all'
        ? PLTU_DIALOGS
        : PLTU_DIALOGS.filter((d) => d.chapter === dialogChapter),
    [dialogChapter]
  );

  const konsepChapters = useMemo(
    () =>
      PLTU_CHAPTERS.filter(
        (c) =>
          c.number >= 1 &&
          (c.conceptChecks.length > 0 ||
            c.reviewQuestions.length > 0 ||
            c.speakingTasks.length > 0 ||
            (c.refresher && c.refresher.length > 0) ||
            Boolean(c.noteBox))
      ),
    []
  );

  const filteredKonsepChapters = useMemo(
    () =>
      konsepChapter === 'all'
        ? konsepChapters
        : konsepChapters.filter((c) => c.number === konsepChapter),
    [konsepChapters, konsepChapter]
  );

  const toggleAnswer = (key: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <section className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 font-mono">
              Pustaka Referensi · 参考资料
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display tracking-tight mt-1">
              Buku Saku, Alur Sistem & Glosarium PLTU
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Gunakan sebagai referensi cepat sebelum rapat harian — tidak perlu dihafal terpisah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={ttsRate}
              onChange={(e) => handleChangeRate(Number(e.target.value))}
              aria-label="Kecepatan suara"
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-mono font-bold text-slate-700 outline-none focus:border-teal-500"
            >
              {TTS_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onToggleHidePinyin}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                hidePinyin
                  ? 'bg-teal-50 border-teal-300 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {hidePinyin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {hidePinyin ? 'Pinyin Tutup' : 'Tutup Pinyin'}
            </button>
            <button
              type="button"
              onClick={onToggleHideIndo}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                hideIndo
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {hideIndo ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {hideIndo ? 'Arti Tutup' : 'Tutup Arti'}
            </button>
          </div>
        </div>

        {/* 6 Segmented Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: Lampiran A */}
      {activeTab === 'lampiranA' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                Lampiran A: 30 Kalimat Paling Sering di Rapat Harian
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-hanzi">
                常用句三十条 · Hafalkan 1 kalimat sehari sebagai kartu saku rapat.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lampiranQuery}
                onChange={(e) => setLampiranQuery(e.target.value)}
                placeholder="Cari Hanzi, pinyin, arti..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredLampiranA.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start justify-between gap-3 shadow-xs hover:border-teal-300 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="text-xs font-bold font-mono text-teal-700 bg-teal-50 px-2 py-1 rounded-lg shrink-0 mt-0.5">
                    {item.id}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <p className="text-lg font-bold text-slate-900 font-hanzi leading-snug">
                      {item.hanzi}
                    </p>
                    {!hidePinyin && (
                      <p className="text-xs text-teal-700 font-medium">{item.pinyin}</p>
                    )}
                    {!hideIndo && (
                      <p className="text-sm text-slate-600">{item.indo}</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakHanzi(item.hanzi)}
                  aria-label={`Putar audio ${item.id}`}
                  className="shrink-0 w-9 h-9 rounded-xl bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          {filteredLampiranA.length === 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              Tidak ada kalimat yang cocok dengan pencarian &ldquo;{lampiranQuery}&rdquo;.
            </div>
          )}
        </section>
      )}

      {/* TAB: Dialog Bab (13 Dialog Lengkap dari PDF) */}
      {activeTab === 'dialog' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                Kumpulan Dialog Rapat &amp; Lapangan ({PLTU_DIALOGS.length} Dialog)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Seluruh dialog lengkap Bab 2–12 beserta pinyin, arti Indonesia, dan audio per giliran bicara.
              </p>
            </div>
            <select
              value={dialogChapter}
              onChange={(e) =>
                setDialogChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Filter bab dialog"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="all">Semua Bab ({PLTU_DIALOGS.length} dialog)</option>
              {dialogChapters.map((chNum) => (
                <option key={chNum} value={chNum}>
                  Bab {chNum}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {filteredDialogs.map((dlg) => {
              const theme = getChapterTheme(dlg.chapter);
              return (
                <div
                  key={dlg.id}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs"
                >
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md shrink-0 ${theme.badgeBg} ${theme.text}`}
                      >
                        Bab {dlg.chapter}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">{dlg.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(dlg.turns.map((t) => t.hanzi).join(' '), ttsRate)}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 px-2.5 py-1 text-xs font-bold shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Putar Semua
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {dlg.turns.map((turn, idx) => (
                      <div key={idx} className="px-5 py-3 flex items-start gap-3">
                        <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-800 font-hanzi text-xs font-bold shrink-0 mt-0.5">
                          {turn.speaker}
                        </span>
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <p className="font-hanzi text-base font-semibold text-slate-900 leading-snug">
                            {turn.hanzi}
                          </p>
                          {!hidePinyin && (
                            <p className="font-mono text-xs text-teal-700">{turn.pinyin}</p>
                          )}
                          {!hideIndo && (
                            <p className="text-xs sm:text-sm text-slate-600">{turn.indo}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHanzi(turn.hanzi, ttsRate)}
                          aria-label={`Dengar dialog ${idx + 1}`}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Alur PLTU */}
      {activeTab === 'alur' && (
        <section className="space-y-6">
          {/* 30-second intro */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-teal-950 text-white p-6 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-semibold uppercase tracking-wider text-teal-300">
                  Bab 3.2 · Hafalan Wajib
                </p>
                <h2 className="text-xl font-extrabold font-display mt-1">
                  Penjelasan 30 Detik Cara Kerja PLTU
                </h2>
              </div>
              <button
                type="button"
                onClick={() => speakHanzi(PLTU_30S_INTRO.hanzi)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-bold transition-colors shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Dengar
              </button>
            </div>
            <p className="text-base sm:text-lg leading-relaxed font-hanzi text-white/95">
              {PLTU_30S_INTRO.hanzi}
            </p>
            {!hidePinyin && (
              <p className="text-xs sm:text-sm text-teal-200/90 leading-relaxed">
                {PLTU_30S_INTRO.pinyin}
              </p>
            )}
            {!hideIndo && (
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed border-t border-white/15 pt-3">
                {PLTU_30S_INTRO.indo}
              </p>
            )}
          </div>

          {/* Main Flows */}
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 font-display">
              Alur Utama PLTU & Departemen
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {MAIN_PLTU_FLOWS.map((flow) => (
                <div
                  key={flow.label}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-slate-900">{flow.label}</h3>
                    <button
                      type="button"
                      onClick={() => speakHanzi(flow.hanzi.replace(/→/g, '，'))}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Dengar
                    </button>
                  </div>
                  <p className="text-base font-semibold text-slate-900 font-hanzi leading-relaxed">
                    {flow.hanzi}
                  </p>
                  {!hidePinyin && (
                    <p className="text-xs text-teal-700 leading-relaxed">{flow.pinyin}</p>
                  )}
                  {!hideIndo && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{flow.indo}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Subsystem Flows */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 font-display">
                  Alur 62 Subsistem ({filteredSubsystemFlows.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Klik judul subsistem untuk langsung membuka teks dan lembar latihan 6 tahapnya.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={flowQuery}
                  onChange={(e) => setFlowQuery(e.target.value)}
                  placeholder="Filter kode / nama sistem..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredSubsystemFlows.map((sub) => {
                const theme = getChapterTheme(sub.chapter);
                return (
                  <div
                    key={sub.id}
                    className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenText(sub.id)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md ${theme.badgeBg} ${theme.text}`}
                          >
                            {sub.id.toUpperCase()}
                          </span>
                          <span className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                            {sub.title}
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenText(sub.id)}
                        className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        Latih <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-slate-800 font-hanzi leading-relaxed">
                      {sub.flows.map((s) => s.hanzi).join(' → ')}
                    </p>
                    {!hidePinyin && (
                      <p className="text-[11px] text-teal-700 leading-relaxed">
                        {sub.flows.map((s) => s.pinyin).join(' → ')}
                      </p>
                    )}
                    {!hideIndo && (
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {sub.flows.map((s) => s.indo).join(' → ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: Angka & Satuan */}
      {activeTab === 'angka' && (
        <section className="space-y-6">
          {/* Rule Box 二 vs 两 */}
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-amber-900">
                Aturan Emas: 二 (èr) vs 两 (liǎng)
              </h3>
              <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                Pakai <strong>两 (liǎng)</strong> untuk jumlah di depan satuan dan kata bantu bilangan: 两台, 两个, 两百, 两千, 两万.
                Pakai <strong>二 (èr)</strong> untuk urutan, nomor unit, desimal, dan angka berurutan: 二号机, 二点五, 第二.
                Di radio/telepon, angka 1 sering dibaca <strong>yāo (幺)</strong> agar tidak tertukar dengan 7 (qī).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Number Examples */}
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Cara Membaca Angka, Desimal & Persen</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {NUMBER_EXAMPLES.map((n) => (
                  <div key={n.num} className="px-5 py-3 flex items-center justify-between gap-3">
                    <span className="font-mono font-bold text-sm text-indigo-700 w-20 tabular-nums shrink-0">
                      {n.num}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-bold text-slate-900 font-hanzi">{n.hanzi}</div>
                      {!hidePinyin && <div className="text-xs text-teal-700">{n.pinyin}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(n.hanzi)}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Parameter Examples */}
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Cara Membaca Parameter Operasi Lengkap</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {PARAMETER_EXAMPLES.map((p) => (
                  <div key={p.value} className="px-5 py-3 flex items-center justify-between gap-3">
                    <span className="font-mono font-bold text-sm text-teal-700 w-24 tabular-nums shrink-0">
                      {p.value}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-bold text-slate-900 font-hanzi">{p.hanzi}</div>
                      {!hidePinyin && <div className="text-xs text-teal-700">{p.pinyin}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(p.hanzi)}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Units */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 font-display">
              Satuan Teknis Penting (PLTU & Lab)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PLTU_UNITS.map((u) => (
                <div
                  key={u.hanzi}
                  className="rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-2 shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="text-base font-bold text-slate-900 font-hanzi">{u.hanzi}</div>
                    {!hidePinyin && <div className="text-xs text-teal-700">{u.pinyin}</div>}
                    {!hideIndo && <div className="text-xs text-slate-600 mt-0.5">{u.indo}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakHanzi(u.hanzi.split('/')[0].trim())}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Change Words & Time Expressions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Kata Perubahan Angka</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {CHANGE_WORDS.map((c) => (
                  <div key={c.hanzi} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900 font-hanzi">{c.hanzi}</div>
                      {!hidePinyin && <div className="text-xs text-teal-700">{c.pinyin}</div>}
                    </div>
                    {!hideIndo && <span className="text-xs font-medium text-slate-600 text-right">{c.indo}</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Waktu & Tanggal</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {TIME_EXPRESSIONS.map((t) => (
                  <div key={t.hanzi} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900 font-hanzi">{t.hanzi}</div>
                      {!hidePinyin && <div className="text-xs text-teal-700">{t.pinyin}</div>}
                    </div>
                    {!hideIndo && <span className="text-xs font-medium text-slate-600 text-right">{t.indo}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Tata Bahasa & Lampiran B/C */}
      {activeTab === 'tatabahasa' && (
        <section className="space-y-6">
          {/* LOTO & Emergency */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-2xl bg-white border border-rose-200 p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 text-rose-700">
                <ShieldAlert className="w-5 h-5" />
                <h2 className="text-sm font-extrabold uppercase tracking-wide">
                  Urutan Wajib LOTO (Bab 8.3)
                </h2>
              </div>
              <div className="space-y-2.5">
                {LOTO_STEPS.map((s) => (
                  <div
                    key={s.step}
                    className="flex items-center gap-3 rounded-xl bg-rose-50/70 border border-rose-100 px-3.5 py-2.5"
                  >
                    <span className="w-6 h-6 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center justify-center shrink-0 font-mono">
                      {s.step}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-bold text-slate-900 font-hanzi">{s.hanzi}</div>
                      {!hidePinyin && <div className="text-xs text-rose-700">{s.pinyin}</div>}
                      {!hideIndo && <div className="text-xs text-slate-600">{s.indo}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(s.hanzi)}
                      className="w-8 h-8 rounded-lg bg-white text-slate-500 hover:text-rose-700 flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 text-slate-900">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h2 className="text-sm font-extrabold uppercase tracking-wide">
                  Frasa Darurat Wajib (Bab 10.5)
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {EMERGENCY_PHRASES.map((e) => (
                  <div
                    key={e.hanzi}
                    className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 font-hanzi">{e.hanzi}</div>
                      {!hidePinyin && <div className="text-[11px] text-teal-700">{e.pinyin}</div>}
                      {!hideIndo && <div className="text-xs text-slate-600">{e.indo}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(e.hanzi)}
                      className="w-8 h-8 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Core Grammar */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Tata Bahasa Inti Laporan Teknis (Bab 2.8)
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {CORE_GRAMMAR.map((g) => (
                <div
                  key={g.pattern}
                  className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
                >
                  <div className="md:col-span-3">
                    <div className="text-sm font-bold text-slate-900 font-hanzi">{g.pattern}</div>
                    {!hidePinyin && <div className="text-xs text-teal-700">{g.pinyin}</div>}
                  </div>
                  <div className="md:col-span-3 text-xs font-semibold text-slate-600">
                    {g.meaning}
                  </div>
                  <div className="md:col-span-6 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 font-hanzi">
                        {g.exampleZh}
                      </div>
                      {!hidePinyin && (
                        <div className="text-[11px] text-teal-700">{g.examplePy}</div>
                      )}
                      {!hideIndo && (
                        <div className="text-xs text-slate-600">{g.exampleId}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(g.exampleZh)}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lampiran C */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Lampiran C: 13 Ringkasan Pola Kalimat Paling Berguna
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {LAMPIRAN_C.map((c) => (
                <div key={c.func} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wide sm:w-48 shrink-0">
                    {c.func}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 font-hanzi flex-1">
                    {c.pattern}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Lampiran B */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Lampiran B: 12 Kesalahan Umum Pembelajar Indonesia
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {LAMPIRAN_B.map((b) => (
                <div key={b.wrong} className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <div className="md:col-span-4 text-sm text-rose-700 line-through font-hanzi">
                    {b.wrong}
                  </div>
                  <div className="md:col-span-4">
                    <div className="text-sm font-bold text-emerald-700 font-hanzi">{b.correct}</div>
                    {!hidePinyin && <div className="text-[11px] text-teal-700">{b.correctPinyin}</div>}
                  </div>
                  <div className="md:col-span-4 text-xs text-slate-600">{b.note}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Translation Traps */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Jebakan Terjemahan di Pabrik (Bab 13.4)
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {TRANSLATION_TRAPS.map((t) => (
                <div key={t.hanzi} className="px-5 py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <div className="sm:col-span-3">
                    <span className="text-base font-bold text-slate-900 font-hanzi">{t.hanzi}</span>
                    {!hidePinyin && <span className="ml-2 text-xs text-teal-700">{t.pinyin}</span>}
                  </div>
                  <div className="sm:col-span-3 text-xs text-rose-600">
                    Salah: <span className="font-semibold">{t.wrong}</span>
                  </div>
                  <div className="sm:col-span-6 text-xs sm:text-sm font-semibold text-slate-800">
                    Benar: {t.correct}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bab 1: Minimal Pairs & Circumlocution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Pasangan Minimal Bunyi Sulit (Bab 1)</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {MINIMAL_PAIRS.map((mp) => (
                  <div key={mp.group} className="px-5 py-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-hanzi text-sm font-bold text-teal-800">{mp.group}</span>
                      <span className="text-[11px] text-slate-500">{mp.focus}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {mp.items.map((it) => (
                        <span key={it} className="text-xs px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                          {it}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Strategi Saat Lupa Kata (Bab 1)</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {CIRCUMLOCUTION_EXAMPLES.map((ex, i) => (
                  <div key={i} className="px-5 py-3.5 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="font-hanzi text-sm font-bold text-slate-900">{ex.hanzi}</p>
                      {!hidePinyin && <p className="text-xs text-teal-700">{ex.pinyin}</p>}
                      {!hideIndo && <p className="text-xs text-slate-600">{ex.indo}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(ex.hanzi, ttsRate)}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bab 2.1–2.7: Pola Kalimat Rapat Terstruktur */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Panduan Kalimat Rapat Terstruktur (Bab 2.1–2.7)
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {MEETING_PHRASE_SECTIONS.map((sec) => (
                <div key={sec.code} className="p-5 space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-teal-800">
                      {sec.code} · {sec.title}
                    </h3>
                    {sec.subtitle && <p className="text-xs text-slate-500 mt-0.5">{sec.subtitle}</p>}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {sec.phrases.map((ph, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-0.5">
                          {ph.label && (
                            <span className="text-[10px] font-bold uppercase text-teal-700 block">
                              {ph.label}
                            </span>
                          )}
                          <p className="font-hanzi text-sm font-bold text-slate-900">{ph.hanzi}</p>
                          {!hidePinyin && <p className="text-[11px] text-teal-700">{ph.pinyin}</p>}
                          {!hideIndo && <p className="text-xs text-slate-600">{ph.indo}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHanzi(ph.hanzi.replace(/\.\.\.|……/g, ''), ttsRate)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bab 10.1 & 10.7: Etika Manajer & Situasi Rapat Lain */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Sapaan &amp; Etika dengan Manajer (Bab 10.1)</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {MANAGER_ETIQUETTE.map((item) => (
                  <div key={item.hanzi} className="px-5 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-hanzi text-sm font-bold text-slate-900">{item.hanzi}</span>
                      {!hidePinyin && <span className="ml-2 text-[11px] text-teal-700">{item.pinyin}</span>}
                      {!hideIndo && <p className="text-xs text-slate-600">{item.indo}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(item.hanzi.replace(/\.\.\.|……/g, ''), ttsRate)}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="m-4 rounded-xl bg-teal-50 border border-teal-200 p-3.5 space-y-1">
                <p className="text-xs font-bold text-teal-900">{POLITE_SPEAKING_TIP.title}</p>
                <p className="text-xs text-teal-800">{POLITE_SPEAKING_TIP.body}</p>
                <p className="font-hanzi text-sm font-semibold text-slate-900 pt-1">{POLITE_SPEAKING_TIP.exampleZh}</p>
                {!hidePinyin && <p className="text-[11px] text-teal-700">{POLITE_SPEAKING_TIP.examplePy}</p>}
                {!hideIndo && <p className="text-xs text-slate-600">{POLITE_SPEAKING_TIP.exampleId}</p>}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Situasi Rapat Lain (Bab 10.7 A–D)</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {EXTRA_MEETING_SITUATIONS.map((sit) => (
                  <div key={sit.code} className="p-4 space-y-2">
                    <h3 className="text-xs font-extrabold uppercase text-teal-700">
                      {sit.code}. {sit.title}
                    </h3>
                    {sit.items.map((it, i) => (
                      <div key={i} className="flex items-start justify-between gap-2 bg-slate-50 rounded-xl p-2.5">
                        <div className="space-y-0.5">
                          <p className="font-hanzi text-sm font-bold text-slate-900">{it.hanzi}</p>
                          {!hidePinyin && <p className="text-[11px] text-teal-700">{it.pinyin}</p>}
                          {!hideIndo && <p className="text-xs text-slate-600">{it.indo}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHanzi(it.hanzi, ttsRate)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-teal-50 hover:text-teal-700 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bab 11.3: Satuan Lab & Bab 12.1: 9 Langkah Pengadaan */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Satuan Analisis Laboratorium (Bab 11.3)</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {LAB_UNITS.map((lu) => (
                  <div key={lu.unit} className="px-5 py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-hanzi text-sm font-bold text-slate-900">{lu.hanzi}</span>
                      {!hidePinyin && <span className="ml-2 text-[11px] text-teal-700">{lu.pinyin}</span>}
                      <p className="text-xs text-slate-500">{lu.usage}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg shrink-0">
                      {lu.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">9 Langkah &amp; Dokumen Pengadaan (Bab 12.1)</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {PROCUREMENT_STEPS.map((ps) => (
                  <div key={ps.step} className="px-5 py-2.5 flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-teal-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {ps.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        {ps.stage} · <span className="font-hanzi text-sm text-teal-800">{ps.hanzi}</span>
                        {!hidePinyin && <span className="ml-1.5 font-normal text-teal-700">{ps.pinyin}</span>}
                      </p>
                      <p className="text-[11px] text-slate-500">{ps.doc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bab 13.4: Teknik Interpreter */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Teknik Interpreter &amp; Perbedaan Struktur (Bab 13.4)
              </h2>
            </div>
            <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-2">
                <h3 className="text-xs font-extrabold uppercase text-slate-500">Perbedaan Mandarin vs Indonesia</h3>
                <div className="space-y-2">
                  {STRUCTURE_DIFFS.map((sd, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                      <span className="font-semibold text-slate-800">ZH: {sd.zh}</span>
                      <span className="text-teal-800">ID: {sd.id}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase text-slate-500">Simbol Catatan Cepat</h3>
                  <div className="flex flex-wrap gap-2">
                    {INTERPRETER_SYMBOLS.map((sym) => (
                      <span key={sym.symbol} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-900">
                        <strong className="font-mono text-base">{sym.symbol}</strong>
                        {sym.meaning}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xs font-extrabold uppercase text-slate-500">6 Langkah Saat Menerjemahkan</h3>
                  <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside">
                    {INTERPRETER_STEPS.map((st, i) => (
                      <li key={i} className="leading-relaxed">{st}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Bab 13.5A: Interactive Substitution Drill */}
          {(() => {
            const u = SUBSTITUTION_DRILL.slots.unit[drillUnitIdx];
            const p = SUBSTITUTION_DRILL.slots.part[drillPartIdx];
            const iss = SUBSTITUTION_DRILL.slots.issue[drillIssueIdx];
            const tm = SUBSTITUTION_DRILL.slots.team[drillTeamIdx];
            const builtZh = `${u.zh}的${p.zh}${iss.zh}，已经通知${tm.zh}处理。`;
            const builtPy = `${u.py} de ${p.py} ${iss.py}, yǐjīng tōngzhī ${tm.py} chǔlǐ.`;
            const builtId = `${p.id} pada ${u.id} ${iss.id}, sudah diberi tahu ke ${tm.id} untuk ditangani.`;

            return (
              <div className="rounded-3xl bg-gradient-to-br from-teal-900 to-slate-900 text-white p-6 space-y-5 shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-teal-300">
                      Bab 13.5A · Latihan Substitusi Interaktif
                    </p>
                    <h2 className="text-lg font-extrabold font-display mt-0.5">
                      Susun Kalimat Laporan Masalah Sendiri
                    </h2>
                    <p className="text-xs text-teal-100/80 mt-0.5">{SUBSTITUTION_DRILL.intro}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakHanzi(builtZh, ttsRate)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white text-teal-900 hover:bg-teal-50 px-4 py-2 text-xs font-bold cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    Dengar Kalimat
                  </button>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-1">
                  <p className="font-hanzi text-xl sm:text-2xl font-bold leading-relaxed">{builtZh}</p>
                  {!hidePinyin && <p className="font-mono text-xs text-teal-200">{builtPy}</p>}
                  {!hideIndo && <p className="text-xs sm:text-sm text-slate-200 pt-0.5">{builtId}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(
                    [
                      { label: '1. Unit / Area', items: SUBSTITUTION_DRILL.slots.unit, active: drillUnitIdx, set: setDrillUnitIdx },
                      { label: '2. Bagian / Parameter', items: SUBSTITUTION_DRILL.slots.part, active: drillPartIdx, set: setDrillPartIdx },
                      { label: '3. Masalah', items: SUBSTITUTION_DRILL.slots.issue, active: drillIssueIdx, set: setDrillIssueIdx },
                      { label: '4. Tim Terkait', items: SUBSTITUTION_DRILL.slots.team, active: drillTeamIdx, set: setDrillTeamIdx },
                    ] as const
                  ).map((slot) => (
                    <div key={slot.label} className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                        {slot.label}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {slot.items.map((opt, idx) => (
                          <button
                            key={opt.zh}
                            type="button"
                            onClick={() => slot.set(idx)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              slot.active === idx
                                ? 'bg-teal-400 text-slate-950'
                                : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* TAB: Cek Konsep & Kunci Jawaban per Bab */}
      {activeTab === 'konsep' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                Cek Konsep, Pertanyaan Review &amp; Tugas Bicara
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Uji pemahaman tiap bab dengan kunci jawaban yang bisa dibuka atau ditutup.
              </p>
            </div>
            <select
              value={konsepChapter}
              onChange={(e) =>
                setKonsepChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Filter bab cek konsep"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="all">Semua Bab ({konsepChapters.length})</option>
              {konsepChapters.map((c) => (
                <option key={c.number} value={c.number}>
                  {c.code}: {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {filteredKonsepChapters.map((ch) => {
              const theme = getChapterTheme(ch.number);
              return (
                <div key={ch.number} className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2.5">
                    <span className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md ${theme.badgeBg} ${theme.text}`}>
                      {ch.code}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">{ch.title}</h3>
                    <span className="font-hanzi text-xs text-slate-500 ml-auto">{ch.titleZh}</span>
                  </div>

                  <div className="p-5 space-y-5">
                    {ch.noteBox && (
                      <div className={`rounded-xl border p-3.5 text-xs leading-relaxed ${theme.softBg} ${theme.softBorder}`}>
                        <p className={`font-bold ${theme.text}`}>{ch.noteBox.title}</p>
                        <p className="text-slate-700 mt-1">{ch.noteBox.body}</p>
                      </div>
                    )}

                    {ch.conceptChecks.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Cek Konsep
                        </h4>
                        {ch.conceptChecks.map((cc) => {
                          const key = `cc-${ch.number}-${cc.id}`;
                          const open = Boolean(revealedAnswers[key]);
                          return (
                            <div key={cc.id} className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-xs sm:text-sm font-semibold text-slate-800">{cc.question}</p>
                                <button
                                  type="button"
                                  onClick={() => toggleAnswer(key)}
                                  className="text-xs font-bold text-teal-700 bg-white border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-teal-50 shrink-0 cursor-pointer"
                                >
                                  {open ? 'Tutup Kunci' : 'Kunci Jawaban'}
                                </button>
                              </div>
                              {open && (
                                <p className="text-xs sm:text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                                  {cc.answer}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {ch.reviewQuestions.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Pertanyaan Review
                        </h4>
                        {ch.reviewQuestions.map((rq, idx) => {
                          const key = `rq-${ch.number}-${idx}`;
                          const open = Boolean(revealedAnswers[key]);
                          return (
                            <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-xs sm:text-sm font-semibold text-slate-800">{rq.q}</p>
                                <button
                                  type="button"
                                  onClick={() => toggleAnswer(key)}
                                  className="text-xs font-bold text-teal-700 bg-white border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-teal-50 shrink-0 cursor-pointer"
                                >
                                  {open ? 'Tutup Kunci' : 'Lihat Kunci'}
                                </button>
                              </div>
                              {open && (
                                <p className="text-xs sm:text-sm text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 font-medium">
                                  {rq.a}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {ch.refresher && ch.refresher.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                          Penyegar Cepat (Refresher)
                        </h4>
                        {ch.refresher.map((rf, idx) => {
                          const key = `rf-${ch.number}-${idx}`;
                          const open = Boolean(revealedAnswers[key]);
                          return (
                            <div key={idx} className="rounded-xl bg-amber-50/60 border border-amber-200 p-3.5 space-y-2">
                              <div className="flex items-start justify-between gap-3">
                                <p className="text-xs sm:text-sm font-semibold text-amber-950">{rf.q}</p>
                                <button
                                  type="button"
                                  onClick={() => toggleAnswer(key)}
                                  className="text-xs font-bold text-amber-800 bg-white border border-amber-300 px-2.5 py-1 rounded-lg hover:bg-amber-100 shrink-0 cursor-pointer"
                                >
                                  {open ? 'Tutup' : 'Jawaban'}
                                </button>
                              </div>
                              {open && (
                                <p className="text-xs sm:text-sm text-amber-900 font-medium pt-1 border-t border-amber-200">
                                  {rf.a}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {ch.speakingTasks.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                          Tugas Bicara
                        </h4>
                        <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-700">
                          {ch.speakingTasks.map((task, idx) => (
                            <li key={idx}>{task}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 5: Glosarium (Compact Color-Coded Hanzi Block Grid) */}
      {activeTab === 'glosarium' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3 shadow-xs">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={vocabQuery}
                  onChange={(e) => setVocabQuery(e.target.value)}
                  placeholder={`Cari dari ${ALL_PLTU_VOCAB.length} kosakata teknis (Hanzi, pinyin, arti)...`}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
              </div>
              <select
                value={vocabChapter}
                onChange={(e) =>
                  setVocabChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                aria-label="Filter bab"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              >
                <option value="all">Semua Bab (1–13)</option>
                {vocabChapters.map((c) => (
                  <option key={c.number} value={c.number}>
                    {c.code}: {c.title}
                  </option>
                ))}
              </select>
              <select
                value={vocabRatingFilter}
                onChange={(e) =>
                  setVocabRatingFilter(e.target.value as ReadingSrsRating | 'all' | 'unrated')
                }
                aria-label="Filter status SRS"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              >
                <option value="all">Semua Status</option>
                <option value="unrated">Belum Dinilai (Putih)</option>
                <option value="again">Ulangi (Merah)</option>
                <option value="hard">Sulit (Kuning)</option>
                <option value="good">Lancar (Hijau)</option>
                <option value="easy">Sangat Mudah (Biru)</option>
              </select>
            </div>

            {/* Interactive Color Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setVocabRatingFilter('all')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                    vocabRatingFilter === 'all'
                      ? 'bg-slate-800 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Semua
                  <span className="font-mono tabular-nums opacity-80">
                    {vocabLegendCounts.all}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVocabRatingFilter(vocabRatingFilter === 'unrated' ? 'all' : 'unrated')
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                    vocabRatingFilter === 'unrated'
                      ? 'bg-slate-600 text-white border-slate-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-slate-400" />
                  Belum Dinilai
                  <span className="font-mono tabular-nums opacity-80">
                    {vocabLegendCounts.unrated}
                  </span>
                </button>
                {SRS_ORDER.map((r) => {
                  const meta = VOCAB_RATING_COLORS[r];
                  const active = vocabRatingFilter === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setVocabRatingFilter(active ? 'all' : r)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        active ? meta.chipActive : meta.chipIdle
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          active ? 'bg-white/90' : meta.dotClass
                        }`}
                      />
                      {meta.shortLabel}
                      <span className="font-mono tabular-nums opacity-80">
                        {vocabLegendCounts[r]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {weakFilteredVocab.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartFilteredFlashcards(
                        `Latih Merah/Kuning (${weakFilteredVocab.length} kata)`,
                        weakFilteredVocab
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Latih Merah/Kuning ({weakFilteredVocab.length})
                  </button>
                )}
                {filteredVocab.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onStartFilteredQuiz(
                        `Kuis Glosarium (${Math.min(20, filteredVocab.length)} soal)`,
                        filteredVocab
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    <Dumbbell className="w-3.5 h-3.5" />
                    Kuis dari Filter Ini
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Hanzi-Only Color Block Grid */}
          {filteredVocab.length > 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-5">
              {vocabChapter === 'all' ? (
                vocabGroupedByChapter.map(([chNum, items]) => {
                  const chInfo = PLTU_CHAPTERS.find((c) => c.number === chNum);
                  return (
                    <div key={chNum} className="space-y-2.5">
                      <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                        <span className="text-[11px] font-bold font-mono text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                          B{chNum}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          {chInfo ? chInfo.title : `Bab ${chNum}`}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 ml-auto tabular-nums">
                          {items.length}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {items.map((v) => {
                          const srs = progress.vocabSrs[v.hanzi];
                          const rating = srs?.rating;
                          const isSelected = selectedVocabHanzi === v.hanzi;
                          const colorClass = rating
                            ? VOCAB_RATING_COLORS[rating].tileClass
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40';
                          return (
                            <button
                              key={v.hanzi}
                              type="button"
                              onClick={() => openVocabDetail(v.hanzi)}
                              className={`px-3 py-2 rounded-xl border text-base sm:text-lg font-hanzi font-semibold leading-none transition-all cursor-pointer select-none ${colorClass} ${
                                isSelected ? 'ring-2 ring-teal-600 ring-offset-1 scale-[1.03]' : ''
                              }`}
                            >
                              {v.hanzi}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-wrap gap-2">
                  {filteredVocab.map((v) => {
                    const srs = progress.vocabSrs[v.hanzi];
                    const rating = srs?.rating;
                    const isSelected = selectedVocabHanzi === v.hanzi;
                    const colorClass = rating
                      ? VOCAB_RATING_COLORS[rating].tileClass
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-teal-400 hover:bg-teal-50/40';
                    return (
                      <button
                        key={v.hanzi}
                        type="button"
                        onClick={() => openVocabDetail(v.hanzi)}
                        className={`px-3 py-2 rounded-xl border text-base sm:text-lg font-hanzi font-semibold leading-none transition-all cursor-pointer select-none ${colorClass} ${
                          isSelected ? 'ring-2 ring-teal-600 ring-offset-1 scale-[1.03]' : ''
                        }`}
                      >
                        {v.hanzi}
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Total ditampilkan:{' '}
                  <strong className="text-slate-800 font-mono tabular-nums">
                    {filteredVocab.length}
                  </strong>{' '}
                  Hanzi
                </span>
                <span>Klik blok untuk detail · pintasan modal: ←/→ pindah, 1–4 ubah warna, Esc tutup</span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              Tidak ditemukan istilah teknis untuk filter ini.
            </div>
          )}

          {/* Click-to-Inspect Hanzi Detail Modal */}
          {selectedVocab && (() => {
            const srs = progress.vocabSrs[selectedVocab.hanzi];
            const rating = srs?.rating;
            const theme = getChapterTheme(selectedVocab.chapter);
            const dueInfo = formatVocabDueLabel(srs, todayIso);
            const showPinyin = !hidePinyin || vocabRevealPinyin;
            const showIndo = !hideIndo || vocabRevealIndo;
            const hasPrev = selectedVocabIndex > 0;
            const hasNext =
              selectedVocabIndex >= 0 && selectedVocabIndex < filteredVocab.length - 1;
            const headerTone = rating
              ? VOCAB_RATING_COLORS[rating].tileClass
              : 'bg-slate-50 border-slate-200 text-slate-900';

            return (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
                onClick={() => setSelectedVocabHanzi(null)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Detail kosakata ${selectedVocab.hanzi}`}
                  className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Top Bar */}
                  <div className={`px-5 py-4 border-b flex items-center justify-between gap-2 ${headerTone}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md ${theme.badgeBg} ${theme.text}`}
                      >
                        B{selectedVocab.chapter}
                      </span>
                      <span className="text-xs font-semibold truncate opacity-85">
                        {selectedVocab.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedVocabHanzi(null)}
                      aria-label="Tutup detail kosakata"
                      className="w-8 h-8 rounded-lg bg-white/80 hover:bg-white text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-6 space-y-5">
                    <div className="text-center space-y-3">
                      <div className="text-4xl font-bold font-hanzi text-slate-900 tracking-wide">
                        {selectedVocab.hanzi}
                      </div>

                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => speakHanzi(selectedVocab.hanzi.split('/')[0].trim())}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Dengar Audio
                        </button>
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded-xl">
                          {rating
                            ? `${VOCAB_RATING_COLORS[rating].label} · ${dueInfo.label}`
                            : 'Belum Dinilai'}
                        </span>
                      </div>
                    </div>

                    {/* Pinyin & Arti */}
                    <div className="space-y-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Pinyin
                        </span>
                        {showPinyin ? (
                          <span className="text-sm font-semibold text-teal-700 text-right">
                            {selectedVocab.pinyin}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setVocabRevealPinyin(true)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Tampilkan
                          </button>
                        )}
                      </div>
                      <div className="h-px bg-slate-200/80" />
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-0.5 shrink-0">
                          Arti
                        </span>
                        {showIndo ? (
                          <span className="text-sm font-medium text-slate-800 text-right">
                            {selectedVocab.indo}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setVocabRevealIndo(true)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:underline cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Tampilkan
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 4-Color Status Selector */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-600 text-center">
                        Ubah Status Penguasaan
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {SRS_ORDER.map((r) => {
                          const active = rating === r;
                          const colorMeta = VOCAB_RATING_COLORS[r];
                          return (
                            <button
                              key={r}
                              type="button"
                              onClick={() => onRateVocab(selectedVocab.hanzi, r)}
                              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                active ? colorMeta.chipActive : colorMeta.chipIdle
                              }`}
                            >
                              <span
                                className={`w-2.5 h-2.5 rounded-full ${
                                  active ? 'bg-white/90' : colorMeta.dotClass
                                }`}
                              />
                              {RATING_META[r].label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Prev / Next Navigation */}
                    {selectedVocabIndex >= 0 && (
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={!hasPrev}
                          onClick={() => openVocabDetail(filteredVocab[selectedVocabIndex - 1].hanzi)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-teal-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Sebelumnya
                        </button>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {selectedVocabIndex + 1} / {filteredVocab.length}
                        </span>
                        <button
                          type="button"
                          disabled={!hasNext}
                          onClick={() => openVocabDetail(filteredVocab[selectedVocabIndex + 1].hanzi)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-teal-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Berikutnya
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* TAB 6: Rubrik & 12 Minggu */}
      {activeTab === 'rubrik' && (
        <section className="space-y-6">
          {/* Daily Routine 40 min */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 font-display">
              Rutinitas Harian 40 Menit (Bab 13.1)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DAILY_ROUTINE_40.map((r) => (
                <div
                  key={r.activity}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-1.5"
                >
                  <span className="text-xs font-mono font-bold text-teal-700">{r.minutes}</span>
                  <h3 className="text-sm font-bold text-slate-900">{r.activity}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{r.how}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 12-Week Plan */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 font-display">
                  Jadwal Latihan 12 Minggu (Bab 13.2)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Centang setiap minggu yang sudah Anda tuntaskan.
                </p>
              </div>
              <span className="text-xs font-bold font-mono text-teal-700 bg-teal-50 px-3 py-1 rounded-lg tabular-nums">
                {progress.completedDays.length}/12 minggu
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {WEEKLY_PLAN_12.map((row) => {
                const done = progress.completedDays.includes(row.week);
                return (
                  <button
                    key={row.week}
                    type="button"
                    onClick={() => onToggleWeekComplete(row.week)}
                    className={`w-full text-left px-5 py-3.5 flex items-center gap-4 transition-colors cursor-pointer ${
                      done ? 'bg-emerald-50/40' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500 w-16 shrink-0">
                      Minggu {row.week}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-bold ${done ? 'text-emerald-800' : 'text-slate-900'}`}>
                        {row.focus}
                      </div>
                      <div className="text-xs text-slate-600">{row.target}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rubric Self-Evaluation */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Rubrik Penilaian Diri (Skor 1–5 setiap 2 Minggu)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik kotak skor untuk menaikkan nilai (1 → 5 → kosong). Disimpan otomatis ke progres Anda.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/60">
                    <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Aspek</th>
                    <th className="py-3 px-3 text-xs font-bold text-slate-600 uppercase">Pertanyaan</th>
                    {RUBRIC_WEEKS.map((w) => (
                      <th key={w} className="py-3 px-2 text-center text-xs font-bold font-mono text-slate-600">
                        M{w}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {RUBRIC_ASPECTS.map((aspect) => (
                    <tr key={aspect.id}>
                      <td className="py-3 px-4 text-sm font-bold text-slate-900 whitespace-nowrap">
                        {aspect.label}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 max-w-xs">
                        {aspect.question}
                      </td>
                      {RUBRIC_WEEKS.map((w) => {
                        const score = getRubricScore(progress, w, aspect.id);
                        const nextScore = score === null ? 1 : score >= 5 ? null : score + 1;
                        return (
                          <td key={w} className="py-2.5 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => onSetRubricScore(w, aspect.id, nextScore)}
                              aria-label={`${aspect.label} minggu ${w}, skor ${score ?? 'kosong'}`}
                              className={`w-10 h-10 rounded-xl border text-sm font-extrabold tabular-nums transition-all cursor-pointer ${
                                score === null
                                  ? 'bg-slate-50 border-dashed border-slate-300 text-slate-400 hover:border-teal-400 hover:text-teal-600'
                                  : score >= 4
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                  : score === 3
                                  ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
                                  : 'bg-amber-500 border-amber-500 text-white shadow-xs'
                              }`}
                            >
                              {score ?? '–'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Q&A Drills & Roleplay Scenarios */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-slate-900">
                <MessageSquare className="w-4 h-4 text-teal-700" />
                <h2 className="text-sm font-extrabold uppercase tracking-wide">
                  Q&A Drill Cepat (Jawab dalam 5 Detik)
                </h2>
              </div>
              <div className="space-y-2">
                {QA_DRILLS.map((qa) => (
                  <div
                    key={qa.hanzi}
                    className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 font-hanzi">{qa.hanzi}</div>
                      {!hidePinyin && <div className="text-xs text-teal-700">{qa.pinyin}</div>}
                      {!hideIndo && <div className="text-xs text-slate-600">{qa.indo}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakHanzi(qa.hanzi)}
                      className="w-8 h-8 rounded-lg bg-white text-slate-500 hover:text-teal-700 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
                10 Skenario Role-Play Rapat & Lapangan
              </h2>
              <ol className="space-y-2">
                {ROLEPLAY_SCENARIOS.map((sc, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5"
                  >
                    <span className="font-mono font-bold text-teal-700 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{sc}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
