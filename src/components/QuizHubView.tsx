import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  AudioLines,
  BookMarked,
  BookText,
  Briefcase,
  Calculator,
  Clock,
  Cog,
  FileWarning,
  Layers,
  MessageSquareQuote,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { PLTU_CHAPTERS } from '../data/pltuChapters';
import {
  APD_VOCAB,
  EMERGENCY_PHRASES,
  LAMPIRAN_A,
  MANAGER_WORDS,
} from '../data/pltuReference';
import { ALL_PLTU_VOCAB } from '../data/pltuVocabIndex';
import { QuizCategory, QuizMode, UserProgress } from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import {
  getChapterQuizMasteryTokens,
  getChapterQuizPoolStats,
  QuizBuildOptions,
} from '../utils/quizBuilder';
import { getChapterMasteredItemTokens } from '../utils/storage';

export type FlashcardDeckKey = 'core' | 'lampiranA' | 'manager' | 'safety';

interface QuizHubViewProps {
  progress: UserProgress;
  vocabDueCount: number;
  readingDueCount: number;
  onStartQuiz: (category: QuizCategory, title: string, opts?: QuizBuildOptions) => void;
  onStartChapterQuiz: (chapterNumber: number, opts?: QuizBuildOptions) => void;
  onStartFlashcards: (deckKey: FlashcardDeckKey) => void;
  onOpenReport60: () => void;
  onOpenDueReading: () => void;
}

interface QuizCardDef {
  category: QuizCategory;
  title: string;
  zhLabel: string;
  description: string;
  meta: string;
  icon: typeof AudioLines;
  accentBg: string;
  accentText: string;
  borderTint: string;
}

const QUIZ_CARDS: QuizCardDef[] = [
  {
    category: 'tones',
    title: 'Nada & Perubahan Nada',
    zhLabel: '声调与变调',
    description: 'Latih pasangan mudah tertukar (锅炉 vs 过滤) serta aturan 不, 一, dan dua nada 3.',
    meta: 'Bab 1 · 10 soal',
    icon: AudioLines,
    accentBg: 'bg-teal-50',
    accentText: 'text-teal-700',
    borderTint: 'border-teal-200/80 hover:border-teal-400',
  },
  {
    category: 'grammar',
    title: 'Pola Kalimat Rapat',
    zhLabel: '会议句型',
    description: 'Uji fungsi 13 pola inti laporan (Lampiran C) dan koreksi kesalahan umum (Lampiran B).',
    meta: 'Bab 2 · 10 soal',
    icon: MessageSquareQuote,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    borderTint: 'border-sky-200/80 hover:border-sky-400',
  },
  {
    category: 'numbers',
    title: 'Angka, Satuan & 二 vs 两',
    zhLabel: '数字与单位',
    description: 'Kuasai tekanan, suhu, daya, desimal, persen, dan pembacaan parameter operasi PLTU.',
    meta: 'Bab 3 · 10 soal',
    icon: Calculator,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    borderTint: 'border-indigo-200/80 hover:border-indigo-400',
  },
  {
    category: 'systems',
    title: 'Sistem Utama PLTU',
    zhLabel: '电厂核心系统',
    description: 'Kosakata teknis lintas Coal Handling, WTP, Boiler CFB, Turbin, Listrik, Alat Berat, Lab & Keuangan.',
    meta: 'Bab 4–12 · 10 soal',
    icon: Cog,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    borderTint: 'border-amber-200/80 hover:border-amber-400',
  },
  {
    category: 'safety',
    title: 'K3, APD & Frasa Darurat',
    zhLabel: '安全与应急',
    description: 'Kenali peralatan APD, bahaya lapangan, serta seruan darurat pendek dan tegas.',
    meta: 'Bab 10 · 10 soal',
    icon: ShieldAlert,
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    borderTint: 'border-rose-200/80 hover:border-rose-400',
  },
  {
    category: 'traps',
    title: 'Jebakan Terjemahan',
    zhLabel: '翻译陷阱',
    description: 'Hindari salah tafsir fatal seperti 机组, 检修, 研究, 差不多, 跳, dan 打闸.',
    meta: 'Bab 13 · 10 soal',
    icon: FileWarning,
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-700',
    borderTint: 'border-orange-200/80 hover:border-orange-400',
  },
  {
    category: 'manager',
    title: 'Bahasa Manajer',
    zhLabel: '管理层用语',
    description: 'Pahami maksud tersirat arahan atasan: 抓紧, 尽快, 落实, 对接, 梳理, 研究一下.',
    meta: 'Bab 13.3 · 10 soal',
    icon: Briefcase,
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    borderTint: 'border-violet-200/80 hover:border-violet-400',
  },
  {
    category: 'lampiranA',
    title: '30 Kalimat Rapat Harian',
    zhLabel: '常用句三十条',
    description: 'Latih respons spontan dari kartu saku Lampiran A yang paling sering dipakai saat rapat.',
    meta: 'Lampiran A · 10 soal',
    icon: BookMarked,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    borderTint: 'border-emerald-200/80 hover:border-emerald-400',
  },
];

export function QuizHubView({
  progress,
  vocabDueCount,
  readingDueCount,
  onStartQuiz,
  onStartChapterQuiz,
  onStartFlashcards,
  onOpenReport60,
  onOpenDueReading,
}: QuizHubViewProps) {
  const [quizLimit, setQuizLimit] = useState<number | 'all'>(10);
  const [quizMode, setQuizMode] = useState<QuizMode>('zh2id');
  const [prioritizeUnmastered, setPrioritizeUnmastered] = useState(true);

  const buildOpts = (chapterNumber?: number): QuizBuildOptions => ({
    limit: quizLimit,
    mode: quizMode,
    prioritizeUnmastered,
    masteredTokens:
      chapterNumber !== undefined
        ? getChapterMasteredItemTokens(progress, chapterNumber)
        : undefined,
  });

  const bestReport = progress.bestDecodeScore;
  const mistakeCount = progress.mistakes.length;
  const ratedVocabCount = Object.keys(progress.vocabSrs).length;

  const flashcardDecks: {
    key: FlashcardDeckKey;
    title: string;
    zh: string;
    count: number;
    desc: string;
  }[] = [
    {
      key: 'core',
      title: 'Istilah Inti PLTU',
      zh: '核心术语',
      count: Math.min(40, ALL_PLTU_VOCAB.length),
      desc: '40 istilah teknis acak dari seluruh bab untuk pemanasan cepat.',
    },
    {
      key: 'lampiranA',
      title: 'Lampiran A: Kartu Saku',
      zh: '常用句三十条',
      count: LAMPIRAN_A.length,
      desc: '30 kalimat wajib sebelum masuk rapat harian bersama manajer.',
    },
    {
      key: 'manager',
      title: 'Bahasa Manajer',
      zh: '管理层用语',
      count: MANAGER_WORDS.length,
      desc: 'Arahan tersirat dan etika kerja yang sering diucapkan atasan.',
    },
    {
      key: 'safety',
      title: 'APD & Frasa Darurat',
      zh: '安全与急救',
      count: APD_VOCAB.length + EMERGENCY_PHRASES.length,
      desc: 'Kosakata K3 lapangan dan instruksi cepat saat kondisi darurat.',
    },
  ];

  const practiceChapters = PLTU_CHAPTERS.filter((c) => c.number >= 1 && c.number <= 14);

  return (
    <div className="space-y-8 pb-10">
      {/* Header Banner */}
      <section className="rounded-3xl bg-white border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-teal-700 font-mono">
              Pusat Latihan & Evaluasi · 电厂汉语
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              Latih refleks bahasa Mandarin teknis untuk rapat & lapangan
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Pilih kuis tematik, ulangi kosakata SRS yang jatuh tempo, gunakan kartu kilat sebelum shift, atau uji kelancaran laporan 60 detik dengan stopwatch.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums font-display">
                {vocabDueCount}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">Kata Jatuh Tempo</div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums font-display">
                {readingDueCount}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">Teks Jatuh Tempo</div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold text-rose-600 tabular-nums font-display">
                {mistakeCount}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">Bank Salah</div>
            </div>
          </div>
        </div>
      </section>

      {/* SRS Due Review Queues & Report 60s CTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Report 60s Master CTA */}
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#0E7490] text-white p-6 sm:p-7 shadow-md flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-100 font-mono">
                <Clock className="w-4 h-4" />
                Ujian Praktik · Bab 10.3 & Bab 14
              </span>
              {bestReport && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold tabular-nums">
                  <Trophy className="w-3.5 h-3.5 text-amber-300" />
                  Terbaik: {bestReport.total}/10
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight">
              Laporan 60 Detik & Ujian Teks Master
            </h2>
            <p className="text-sm text-teal-50/90 leading-relaxed max-w-xl">
              Susun 7 bagian laporan rapat harian (Pembuka → Operasi → Masalah → Perawatan → Bantuan → Rencana → Penutup) atau latih Teks Master 14.1–14.3 dengan stopwatch dan audio pelafalan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenReport60}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-white text-teal-800 font-bold text-sm px-5 py-3 shadow-sm hover:bg-teal-50 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Buka Simulator Laporan 60s
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="text-xs text-teal-100/90">
              Target waktu: 60–90 detik (14.3: 90–120 detik)
            </span>
          </div>
        </div>

        {/* Review Queues */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-teal-700" />
                <h3 className="text-sm font-bold text-slate-900">Antrean Review Kosakata SRS</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {vocabDueCount > 0
                  ? `${vocabDueCount} istilah teknis siap diulang hari ini.`
                  : ratedVocabCount > 0
                  ? 'Semua kosakata sudah aman! Bisa tetap latihan acak.'
                  : 'Belum ada kata yang dinilai SRS. Mulai kuis pemanasan.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartQuiz('vocab-srs', 'Review Kosakata Teknis (SRS)', buildOpts())}
              className="btn-tactile shrink-0 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2.5 transition-colors cursor-pointer"
            >
              Mulai
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <BookText className="w-4 h-4 text-sky-700" />
                <h3 className="text-sm font-bold text-slate-900">Antrean Teks Jatuh Tempo</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {readingDueCount > 0
                  ? `${readingDueCount} teks laporan perlu diulang sesuai jadwal SRS.`
                  : 'Tidak ada teks yang jatuh tempo saat ini.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDueReading}
              className="btn-tactile shrink-0 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 transition-colors cursor-pointer"
            >
              Buka Teks
            </button>
          </div>

          {mistakeCount > 0 && (
            <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-bold text-rose-900">
                    Bank Kesalahan ({mistakeCount} soal)
                  </h3>
                </div>
                <p className="text-xs text-rose-700 leading-relaxed">
                  Ulangi soal yang pernah salah sampai keluar dari daftar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartQuiz('mistakes', 'Latihan Bank Kesalahan')}
                className="btn-tactile shrink-0 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 transition-colors cursor-pointer"
              >
                Perbaiki
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Thematic PLTU Quizzes */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-display tracking-tight">
              Kuis Tematik PLTU
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Setiap kuis berisi 10 soal pilihan ganda dengan audio pelafalan dan penjelasan.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUIZ_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.category}
                type="button"
                onClick={() => onStartQuiz(card.category, card.title, buildOpts())}
                className={`group text-left rounded-2xl bg-white border ${card.borderTint} p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4 cursor-pointer`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-10 h-10 rounded-xl ${card.accentBg} ${card.accentText} flex items-center justify-center`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-400 font-hanzi">
                      {card.zhLabel}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 font-mono">
                    {card.meta}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                    Mulai <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Flashcard Decks */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-teal-700" />
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-display tracking-tight">
            Kartu Kilat (Flashcard) Siap Rapat
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {flashcardDecks.map((deck) => (
            <button
              key={deck.key}
              type="button"
              onClick={() => onStartFlashcards(deck.key)}
              className="group text-left rounded-2xl bg-white border border-slate-200 hover:border-teal-400 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teal-700 font-mono tabular-nums">
                    {deck.count} kartu
                  </span>
                  <span className="text-xs text-slate-400 font-hanzi">{deck.zh}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                  {deck.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{deck.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 group-hover:text-teal-700 pt-1">
                Buka Deck <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Per-Chapter Quick Quizzes */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-display tracking-tight">
              Kuis Cepat per Bab Sistem (Bab 1–14)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Fokuskan latihan pada bab yang relevan. Status &ldquo;Selesai&rdquo; tercapai saat penguasaan minimal 80%.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-2xs">
            <select
              value={String(quizLimit)}
              onChange={(e) =>
                setQuizLimit(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Jumlah soal per sesi"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-teal-500"
            >
              <option value="10">10 soal</option>
              <option value="20">20 soal</option>
              <option value="all">Semua belum dikuasai</option>
            </select>
            <select
              value={quizMode}
              onChange={(e) => setQuizMode(e.target.value as QuizMode)}
              aria-label="Mode soal"
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-teal-500"
            >
              <option value="zh2id">Mode: ZH → ID</option>
              <option value="id2zh">Mode: ID → ZH</option>
              <option value="listen">Mode: Audio</option>
            </select>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={prioritizeUnmastered}
                onChange={(e) => setPrioritizeUnmastered(e.target.checked)}
                className="accent-teal-600 rounded"
              />
              Prioritaskan belum dikuasai
            </label>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {practiceChapters.map((ch) => {
            const theme = getChapterTheme(ch.number);
            const stats = getChapterQuizPoolStats(ch.number);
            const validTokens = getChapterQuizMasteryTokens(ch.number);
            const masteredSet = getChapterMasteredItemTokens(progress, ch.number);
            const masteredCount = validTokens.filter((t) => masteredSet.has(t)).length;
            const masteredPct =
              stats.total > 0 ? Math.round((masteredCount / stats.total) * 100) : 0;
            const doneTag =
              stats.total > 0 && masteredCount >= Math.ceil(stats.total * 0.8);
            return (
              <button
                key={ch.number}
                type="button"
                onClick={() => onStartChapterQuiz(ch.number, buildOpts(ch.number))}
                className="text-left rounded-2xl bg-white border border-slate-200 hover:border-slate-300 p-4 shadow-xs hover:shadow-sm transition-all flex flex-col gap-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl ${theme.badgeBg} ${theme.text} font-extrabold text-xs flex items-center justify-center shrink-0 font-mono`}
                    >
                      B{ch.number}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {ch.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5 font-hanzi">
                        {ch.titleZh}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold shrink-0 px-2.5 py-1 rounded-lg ${
                      doneTag
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {doneTag ? 'Selesai' : 'Uji'}
                  </span>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-600 font-medium truncate">
                      <strong className="text-slate-800 font-mono tabular-nums">
                        {stats.total} item
                      </strong>{' '}
                      <span className="text-slate-400">·</span> {stats.breakdown}
                    </span>
                    <span className="font-mono font-bold text-teal-700 tabular-nums shrink-0">
                      {masteredCount}/{stats.total}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${theme.progressBar}`}
                      style={{ width: `${masteredPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
