import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignLeft,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  History,
  MessageSquare,
  Mic,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Search,
  Square,
  Volume2,
  Workflow,
} from 'lucide-react';
import { PLTU_CHAPTERS, STUDY_STAGES } from '../data/pltuChapters';
import { PLTU_DIALOGS } from '../data/pltuReference';
import { ALL_PLTU_TEXTS, getTextById } from '../data/pltuTexts';
import {
  H_DAY_KEYS,
  HDayKey,
  PltuText,
  ReadingSrsRating,
  StudyStageKey,
  UserProgress,
} from '../types/curriculum';
import { getChapterTheme } from '../utils/chapterTheme';
import { buildClozeSegments, checkClozeAnswer, getSentenceCues } from '../utils/cloze';
import {
  formatDueLabel,
  formatIntervalShort,
  isReadingDue,
  previewSrsInterval,
  RATING_META,
  VOCAB_RATING_COLORS,
} from '../utils/readingSrs';
import {
  loadLastTextId,
  loadVariationNote,
  saveLastTextId,
  saveVariationNote,
} from '../utils/storage';
import {
  getTodayIso,
  getTtsRate,
  setTtsRate,
  speakHanzi,
  stopSpeech,
  TTS_RATES,
} from '../utils/tone';
import { AudioRecorder } from './AudioRecorder';

interface ReadingPracticeViewProps {
  progress: UserProgress;
  selectedTextId?: string;
  onSelectText: (textId: string | undefined) => void;
  onToggleHidePinyin: () => void;
  onToggleHideIndo: () => void;
  onToggleHDay: (textId: string, day: HDayKey) => void;
  onToggleStageDone: (textId: string, stage: StudyStageKey) => void;
  onRateReading: (
    textId: string,
    rating: ReadingSrsRating,
    score: number,
    peekCount: number,
    meta?: { hidePinyin?: boolean; pinyinPeekCount?: number }
  ) => void;
  onRateVocab: (hanzi: string, rating: ReadingSrsRating) => void;
}

type KindFilter = 'all' | 'core' | 'subsystem' | 'master' | 'due';
type SrsFilter = 'all' | 'unread' | 'review' | 'mastered';

type ReaderTabKey = StudyStageKey | 'full' | 'dialog';

const STAGE_TABS: { key: ReaderTabKey; label: string }[] = [
  { key: 'full', label: 'Teks Lengkap' },
  { key: 'pahami', label: '1. Pahami' },
  { key: 'shadowing', label: '2. Shadowing' },
  { key: 'cloze', label: '3. Cloze' },
  { key: 'keywords', label: '4. Kata Kunci' },
  { key: 'id2zh', label: '5. ID → ZH' },
  { key: 'record', label: '6. Rekam & Variasi' },
  { key: 'dialog', label: 'Dialog Bab' },
];

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ReadingPracticeView({
  progress,
  selectedTextId,
  onSelectText,
  onToggleHidePinyin,
  onToggleHideIndo,
  onToggleHDay,
  onToggleStageDone,
  onRateReading,
  onRateVocab,
}: ReadingPracticeViewProps) {
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [srsFilter, setSrsFilter] = useState<SrsFilter>('all');
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({ 2: true, 3: true, 4: true });
  const [activeStage, setActiveStage] = useState<ReaderTabKey>('pahami');
  const [revealedBlanks, setRevealedBlanks] = useState<Record<string, boolean>>({});
  const [clozeInputs, setClozeInputs] = useState<Record<string, string>>({});
  const [revealedKeywords, setRevealedKeywords] = useState<Record<number, boolean>>({});
  const [revealedId2Zh, setRevealedId2Zh] = useState<Record<number, boolean>>({});
  const [peekCount, setPeekCount] = useState(0);
  const [playingAll, setPlayingAll] = useState(false);
  const [loopSentenceIdx, setLoopSentenceIdx] = useState<number | null>(null);
  const [ttsRate, setTtsRateState] = useState<number>(() => getTtsRate());
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [variationNote, setVariationNote] = useState('');
  const [ratedFlash, setRatedFlash] = useState<ReadingSrsRating | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [lastTextId, setLastTextId] = useState<string | null>(() => loadLastTextId());
  const playCancelledRef = useRef(false);
  const loopIdxRef = useRef<number | null>(null);

  const todayIso = getTodayIso();
  const activeText: PltuText | undefined = selectedTextId ? getTextById(selectedTextId) : undefined;

  const handleChangeRate = (nextRate: number) => {
    setTtsRateState(setTtsRate(nextRate));
  };

  useEffect(() => {
    setRevealedBlanks({});
    setClozeInputs({});
    setRevealedKeywords({});
    setRevealedId2Zh({});
    setPeekCount(0);
    setPlayingAll(false);
    setLoopSentenceIdx(null);
    loopIdxRef.current = null;
    playCancelledRef.current = true;
    setTimerSec(0);
    setTimerRunning(false);
    setVariationNote(selectedTextId ? loadVariationNote(selectedTextId) : '');
    setRatedFlash(null);
    setCopiedField(null);
    setActiveStage('pahami');
    if (selectedTextId) {
      saveLastTextId(selectedTextId);
      setLastTextId(selectedTextId);
    }
    stopSpeech();
  }, [selectedTextId]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      loopIdxRef.current = null;
      playCancelledRef.current = true;
      stopSpeech();
    };
  }, []);

  const filteredTexts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_PLTU_TEXTS.filter((t) => {
      const rp = progress.readingProgress[t.id];
      if (kindFilter === 'due' && !isReadingDue(rp, todayIso)) {
        return false;
      }
      if (
        (kindFilter === 'core' || kindFilter === 'subsystem' || kindFilter === 'master') &&
        t.kind !== kindFilter
      ) {
        return false;
      }
      if (srsFilter === 'unread' && rp?.read) return false;
      if (srsFilter === 'review') {
        const needsReview =
          isReadingDue(rp, todayIso) ||
          rp?.lastRating === 'again' ||
          rp?.lastRating === 'hard';
        if (!needsReview) return false;
      }
      if (srsFilter === 'mastered') {
        const isMastered =
          (rp?.lastRating === 'good' || rp?.lastRating === 'easy') &&
          !isReadingDue(rp, todayIso);
        if (!isMastered) return false;
      }
      if (!q) return true;
      return (
        t.code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.situation.toLowerCase().includes(q) ||
        (t.subtitleZh ?? '').toLowerCase().includes(q) ||
        t.sentences.some(
          (s) => s.hanzi.includes(q) || s.indo.toLowerCase().includes(q) || s.pinyin.toLowerCase().includes(q)
        )
      );
    });
  }, [search, kindFilter, srsFilter, progress.readingProgress, todayIso]);

  const groupedByChapter = useMemo(() => {
    const map = new Map<number, PltuText[]>();
    for (const t of filteredTexts) {
      const list = map.get(t.chapter) ?? [];
      list.push(t);
      map.set(t.chapter, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredTexts]);

  const dueCount = useMemo(
    () => ALL_PLTU_TEXTS.filter((t) => isReadingDue(progress.readingProgress[t.id], todayIso)).length,
    [progress.readingProgress, todayIso]
  );

  const totalTrained = useMemo(
    () => ALL_PLTU_TEXTS.filter((t) => progress.readingProgress[t.id]?.read).length,
    [progress.readingProgress]
  );

  const handleStopAll = () => {
    playCancelledRef.current = true;
    loopIdxRef.current = null;
    setLoopSentenceIdx(null);
    setPlayingAll(false);
    stopSpeech();
  };

  const handleToggleLoopSentence = (idx: number, hanzi: string) => {
    if (loopSentenceIdx === idx) {
      loopIdxRef.current = null;
      setLoopSentenceIdx(null);
      stopSpeech();
      return;
    }
    playCancelledRef.current = true;
    setPlayingAll(false);
    loopIdxRef.current = idx;
    setLoopSentenceIdx(idx);

    const playLoop = () => {
      if (loopIdxRef.current !== idx) return;
      speakHanzi(hanzi, ttsRate, () => {
        if (loopIdxRef.current !== idx) return;
        window.setTimeout(playLoop, 450);
      });
    };
    playLoop();
  };

  const handlePlayAll = (text: PltuText) => {
    if (playingAll) {
      handleStopAll();
      return;
    }
    loopIdxRef.current = null;
    setLoopSentenceIdx(null);
    playCancelledRef.current = false;
    setPlayingAll(true);
    let idx = 0;

    const speakNext = () => {
      if (playCancelledRef.current || idx >= text.sentences.length) {
        setPlayingAll(false);
        return;
      }
      speakHanzi(text.sentences[idx].hanzi, ttsRate, () => {
        idx += 1;
        window.setTimeout(speakNext, 280);
      });
    };
    speakNext();
  };

  // === Reader View ===
  if (activeText) {
    const theme = getChapterTheme(activeText.chapter);
    const rp = progress.readingProgress[activeText.id];
    const chapter = PLTU_CHAPTERS.find((c) => c.number === activeText.chapter);
    const chapterDialogs = PLTU_DIALOGS.filter((d) => d.chapter === activeText.chapter);
    const hDoneCount = H_DAY_KEYS.filter((d) => rp?.hDays?.[d]).length;
    const stageDoneCount = STUDY_STAGES.filter((s) => rp?.stageDone?.[s.key]).length;
    const currentIndex = ALL_PLTU_TEXTS.findIndex((t) => t.id === activeText.id);
    const prevText = currentIndex > 0 ? ALL_PLTU_TEXTS[currentIndex - 1] : undefined;
    const nextText =
      currentIndex >= 0 && currentIndex < ALL_PLTU_TEXTS.length - 1
        ? ALL_PLTU_TEXTS[currentIndex + 1]
        : undefined;

    const handleRevealAllBlanks = () => {
      const all: Record<string, boolean> = {};
      activeText.sentences.forEach((s, sIdx) => {
        const segs = buildClozeSegments(s.hanzi, s.keywords);
        segs.forEach((seg, segIdx) => {
          if (seg.isBlank) all[`${sIdx}-${segIdx}`] = true;
        });
      });
      setRevealedBlanks(all);
    };

    const handleRate = (rating: ReadingSrsRating) => {
      const baseScore = rating === 'again' ? 35 : rating === 'hard' ? 60 : rating === 'good' ? 80 : 95;
      const bonus = (progress.hidePinyin ? 5 : 0) + (progress.hideIndo ? 5 : 0);
      const penalty = Math.min(20, peekCount * 2);
      const score = Math.max(15, Math.min(100, baseScore + bonus - penalty));
      onRateReading(activeText.id, rating, score, peekCount, {
        hidePinyin: progress.hidePinyin,
        pinyinPeekCount: peekCount,
      });
      setRatedFlash(rating);
    };

    const fullHanzi = activeText.sentences.map((s) => s.hanzi).join('');
    const fullPinyin = activeText.sentences.map((s) => s.pinyin).join(' ');
    const fullIndo = activeText.sentences.map((s) => s.indo).join(' ');
    const fullAll = `${fullHanzi}\n\n${fullPinyin}\n\n${fullIndo}`;

    const handleCopy = async (key: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedField(key);
        window.setTimeout(() => {
          setCopiedField((curr) => (curr === key ? null : curr));
        }, 1600);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    };

    const renderFullTextCard = (standalone: boolean) => (
      <div
        className={`rounded-2xl border ${
          standalone
            ? 'border-[#E2E8F0] bg-[#F8FAFC]'
            : `${theme.softBorder} ${theme.softBg}`
        } p-4 sm:p-5 space-y-4`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
          <div>
            <p className={`text-xs font-bold flex items-center gap-1.5 ${theme.text}`}>
              <AlignLeft className="w-3.5 h-3.5" />
              Teks Lengkap (Awal–Akhir · {activeText.sentences.length} Kalimat)
            </p>
            <p className="text-[11px] text-[#64748B]">
              Baca utuh dalam satu paragraf: Hanzi, Pinyin, dan Bahasa Indonesia.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePlayAll(activeText)}
              className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white"
            >
              {playingAll ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {playingAll ? 'Hentikan' : 'Putar'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy('all', fullAll)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]"
            >
              {copiedField === 'all' ? (
                <Check className="w-3 h-3 text-[#059669]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              {copiedField === 'all' ? 'Tersalin' : 'Salin Semua'}
            </button>
          </div>
        </div>

        {/* Hanzi Utuh */}
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Hanzi
            </span>
            <button
              type="button"
              onClick={() => handleCopy('hanzi', fullHanzi)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F766E]"
            >
              {copiedField === 'hanzi' ? (
                <Check className="w-3 h-3 text-[#059669]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              {copiedField === 'hanzi' ? 'Tersalin' : 'Salin'}
            </button>
          </div>
          <p
            className={`font-hanzi font-semibold text-[#0F172A] ${
              standalone
                ? 'text-xl sm:text-2xl leading-[1.95]'
                : 'text-lg sm:text-xl leading-[1.9]'
            }`}
          >
            {fullHanzi}
          </p>
        </div>

        {/* Pinyin Utuh */}
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
              Pinyin
            </span>
            {progress.hidePinyin ? (
              <button
                type="button"
                onClick={onToggleHidePinyin}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#881337] hover:underline"
              >
                <Eye className="w-3 h-3" />
                Tampilkan Pinyin
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleCopy('pinyin', fullPinyin)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F766E]"
              >
                {copiedField === 'pinyin' ? (
                  <Check className="w-3 h-3 text-[#059669]" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedField === 'pinyin' ? 'Tersalin' : 'Salin'}
              </button>
            )}
          </div>
          {progress.hidePinyin ? (
            <p className="text-xs italic text-[#94A3B8]">
              Pinyin sedang disembunyikan. Klik &quot;Tampilkan Pinyin&quot; untuk membukanya.
            </p>
          ) : (
            <p
              className={`font-mono text-[#0F766E] ${
                standalone ? 'text-sm sm:text-base leading-relaxed' : 'text-xs sm:text-sm leading-relaxed'
              }`}
            >
              {fullPinyin}
            </p>
          )}
        </div>

        {/* Arti Indonesia Utuh */}
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Bahasa Indonesia
            </span>
            {progress.hideIndo ? (
              <button
                type="button"
                onClick={onToggleHideIndo}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] hover:underline"
              >
                <Eye className="w-3 h-3" />
                Tampilkan Arti
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleCopy('indo', fullIndo)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F766E]"
              >
                {copiedField === 'indo' ? (
                  <Check className="w-3 h-3 text-[#059669]" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedField === 'indo' ? 'Tersalin' : 'Salin'}
              </button>
            )}
          </div>
          {progress.hideIndo ? (
            <p className="text-xs italic text-[#94A3B8]">
              Arti bahasa Indonesia sedang disembunyikan. Klik &quot;Tampilkan Arti&quot; untuk membukanya.
            </p>
          ) : (
            <p
              className={`text-[#334155] ${
                standalone ? 'text-sm sm:text-base leading-relaxed' : 'text-xs sm:text-sm leading-relaxed'
              }`}
            >
              {fullIndo}
            </p>
          )}
        </div>
      </div>
    );

    return (
      <div className="space-y-5 animate-enter">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectText(undefined)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#334155] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="w-4 h-4" />
            Daftar 95 Teks
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleHidePinyin}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                progress.hidePinyin
                  ? 'bg-[#881337] text-white border-[#881337]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              {progress.hidePinyin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {progress.hidePinyin ? 'Pinyin Tertutup' : 'Tutup Pinyin'}
            </button>
            <button
              type="button"
              onClick={onToggleHideIndo}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                progress.hideIndo
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              {progress.hideIndo ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {progress.hideIndo ? 'Arti Tertutup' : 'Tutup Arti'}
            </button>
            <select
              value={ttsRate}
              onChange={(e) => handleChangeRate(Number(e.target.value))}
              aria-label="Kecepatan audio"
              className="px-2.5 py-1.5 text-xs font-mono font-bold text-[#334155] bg-white border border-[#CBD5E1] rounded-xl focus:border-[#0F766E] outline-none"
            >
              {TTS_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handlePlayAll(activeText)}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-xl"
            >
              {playingAll ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playingAll ? 'Hentikan' : 'Putar Semua'}
            </button>
          </div>
        </div>

        {/* Text Header Card */}
        <section className={`rounded-2xl border ${theme.softBorder} ${theme.softBg} p-5 sm:p-6 space-y-3`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className={`text-xs font-bold ${theme.text}`}>
                {chapter?.code ?? `Bab ${activeText.chapter}`} · Teks {activeText.code} ·{' '}
                {activeText.kind === 'master'
                  ? 'Teks Master'
                  : activeText.kind === 'subsystem'
                  ? 'Subsistem'
                  : 'Teks Inti'}
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                {activeText.title}
              </h1>
              {activeText.subtitleZh && (
                <p className="font-hanzi text-sm text-[#475569]">
                  {activeText.subtitleZh}
                  {!progress.hidePinyin && activeText.subtitlePy && (
                    <span className="font-mono text-xs text-[#64748B] ml-2">
                      {activeText.subtitlePy}
                    </span>
                  )}
                </p>
              )}
              <p className="text-xs sm:text-sm text-[#334155]">
                <span className="font-semibold">Situasi:</span> {activeText.situation}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
              <div className="bg-white/90 border border-[#E2E8F0] rounded-xl px-3 py-2 text-center">
                <p className="text-[10px] font-sans text-[#64748B]">Siklus</p>
                <p className={`text-sm font-bold ${theme.text}`}>{stageDoneCount}/6</p>
              </div>
              <div className="bg-white/90 border border-[#E2E8F0] rounded-xl px-3 py-2 text-center">
                <p className="text-[10px] font-sans text-[#64748B]">Jadwal SRS</p>
                <p className={`text-xs font-bold ${theme.text}`}>
                  {formatDueLabel(rp, todayIso).label}
                </p>
              </div>
            </div>
          </div>

          {activeText.intro && (
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed bg-white/75 rounded-xl p-3 border border-white">
              {activeText.intro}
            </p>
          )}

          {/* Alur Sistem */}
          {activeText.flow && activeText.flow.length > 0 && (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 space-y-2">
              <p className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Workflow className={`w-4 h-4 ${theme.text}`} />
                Alur Sistem
              </p>
              {activeText.flow.map((fl, fIdx) => (
                <div key={fIdx} className="space-y-0.5 text-xs">
                  {fl.label && <p className="font-semibold text-[#334155]">{fl.label}</p>}
                  <p className="font-hanzi text-sm font-semibold text-[#0F172A] leading-relaxed">
                    {fl.hanzi}
                  </p>
                  {!progress.hidePinyin && (
                    <p className="font-mono text-[11px] text-[#0F766E] leading-relaxed">
                      {fl.pinyin}
                    </p>
                  )}
                  <p className="text-[#475569] leading-relaxed">{fl.indo}</p>
                </div>
              ))}
            </div>
          )}

          {/* Status Ulang Otomatis + Pelacak Sesi */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs font-semibold text-[#334155]">
              SRS Otomatis:{' '}
              <strong className={theme.text}>
                {rp?.lastRating ? `${RATING_META[rp.lastRating].label} · ${formatDueLabel(rp, todayIso).label}` : 'Belum dinilai'}
              </strong>
              {rp?.noPinyin && (
                <span className="ml-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                  <Check className="w-3 h-3" /> Lulus Tanpa Pinyin
                </span>
              )}
            </span>
            <span className="text-[11px] text-[#64748B]">
              Centang manual opsional ({hDoneCount}/6):{' '}
              {H_DAY_KEYS.map((day) => {
                const checked = Boolean(rp?.hDays?.[day]);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => onToggleHDay(activeText.id, day)}
                    aria-pressed={checked}
                    className={`ml-1 inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold transition-colors ${
                      checked
                        ? 'bg-[#0D9488] border-[#0F766E] text-white'
                        : 'bg-white border-[#CBD5E1] text-[#64748B] hover:border-[#0D9488]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </span>
          </div>
        </section>

        {/* 6-Stage Lembar Latihan Tabs */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="overflow-x-auto border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 flex items-center gap-1.5">
            {STAGE_TABS.filter((tab) => tab.key !== 'dialog' || chapterDialogs.length > 0).map(
              (tab) => {
                const isSelected = activeStage === tab.key;
                const done =
                  tab.key !== 'dialog' && tab.key !== 'full' && Boolean(rp?.stageDone?.[tab.key]);
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveStage(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? `${theme.accentBg} text-white shadow-sm`
                        : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.key === 'full' && <AlignLeft className="w-3.5 h-3.5" />}
                    {tab.key === 'dialog' && <MessageSquare className="w-3.5 h-3.5" />}
                    {done && !isSelected && <Check className="w-3.5 h-3.5 text-[#059669]" />}
                    {tab.label}
                  </button>
                );
              }
            )}
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            {/* Stage completion header for 6 stages */}
            {activeStage !== 'dialog' && activeStage !== 'full' && (() => {
              const info = STUDY_STAGES.find((s) => s.key === activeStage);
              if (!info) return null;
              const isStageChecked = Boolean(rp?.stageDone?.[activeStage]);
              return (
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F1F5F9]">
                  <div>
                    <p className="text-xs font-bold text-[#0F766E]">
                      Tahap {info.step} · {info.title} ({info.duration})
                    </p>
                    <p className="text-xs text-[#475569]">{info.action}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleStageDone(activeText.id, activeStage)}
                    className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shrink-0 ${
                      isStageChecked
                        ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {isStageChecked ? 'Tahap Selesai' : 'Tandai Tahap Selesai'}
                  </button>
                </div>
              );
            })()}

            {/* Dedicated Full-Text View */}
            {activeStage === 'full' && renderFullTextCard(true)}

            {/* Stage 1 & 2: Pahami / Shadowing */}
            {(activeStage === 'pahami' || activeStage === 'shadowing') && (
              <div className="space-y-4">
                {activeStage === 'pahami' && renderFullTextCard(false)}
                {activeStage === 'shadowing' && (
                  <p className="text-xs text-[#0369A1] bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl px-4 py-2.5">
                    Tip Shadowing (跟读): Putar audio tiap kalimat, tirukan keras 1–2 detik setelah penutur. Ulangi 5× per kalimat lalu 3× seluruh teks.
                  </p>
                )}
                {activeStage === 'pahami' && (
                  <p className="text-xs font-bold text-[#334155] pt-1">
                    Rincian Per Kalimat
                  </p>
                )}
                <div className="space-y-3">
                {activeText.sentences.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <span
                      className={`w-7 h-7 rounded-lg ${theme.accentBg} text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="font-hanzi text-lg sm:text-xl font-semibold text-[#0F172A] leading-relaxed">
                        {buildClozeSegments(s.hanzi, s.keywords).map((seg, i) =>
                          seg.isBlank ? (
                            <span key={i} className={theme.text}>
                              {seg.text}
                            </span>
                          ) : (
                            <span key={i}>{seg.text}</span>
                          )
                        )}
                      </p>
                      {!progress.hidePinyin && (
                        <p className="font-mono text-xs sm:text-sm text-[#0F766E] leading-relaxed">
                          {s.pinyin}
                        </p>
                      )}
                      {!progress.hideIndo && (
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {s.indo}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakHanzi(s.hanzi, ttsRate)}
                        aria-label={`Dengar kalimat ${idx + 1}`}
                        className="p-2 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] hover:text-[#0F766E] hover:border-[#0F766E]"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleLoopSentence(idx, s.hanzi)}
                        aria-label={`Ulangi kalimat ${idx + 1}`}
                        title={loopSentenceIdx === idx ? 'Hentikan ulangan' : 'Ulangi kalimat ini terus'}
                        className={`p-2 rounded-xl border transition-colors ${
                          loopSentenceIdx === idx
                            ? 'bg-[#0D9488] border-[#0F766E] text-white'
                            : 'bg-white border-[#CBD5E1] text-[#64748B] hover:text-[#0F766E]'
                        }`}
                      >
                        <Repeat className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                </div>
              </div>
            )}

            {/* Stage 3: Interactive Cloze */}
            {activeStage === 'cloze' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#475569]">
                    Ketuk kotak kosong untuk membuka jawaban, atau ketik Hanzi di bawah tiap kalimat.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleRevealAllBlanks}
                      className="px-3 py-1.5 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1]"
                    >
                      Buka Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevealedBlanks({});
                        setClozeInputs({});
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-[#475569] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC]"
                    >
                      <RotateCcw className="w-3.5 h-3.5 inline mr-1" />
                      Reset
                    </button>
                  </div>
                </div>

                {activeText.sentences.map((s, sIdx) => {
                  const segs = buildClozeSegments(s.hanzi, s.keywords);
                  const blanks = segs.filter((sg) => sg.isBlank);
                  return (
                    <div
                      key={sIdx}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-6 h-6 rounded-md ${theme.accentBg} text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums`}
                        >
                          {sIdx + 1}
                        </span>
                        <div className="flex-1 font-hanzi text-lg sm:text-xl font-medium text-[#0F172A] leading-loose">
                          {segs.map((seg, segIdx) => {
                            if (!seg.isBlank) return <span key={segIdx}>{seg.text}</span>;
                            const key = `${sIdx}-${segIdx}`;
                            const shown = Boolean(revealedBlanks[key]);
                            return (
                              <button
                                key={segIdx}
                                type="button"
                                onClick={() => {
                                  if (!shown) setPeekCount((c) => c + 1);
                                  setRevealedBlanks((prev) => ({ ...prev, [key]: !prev[key] }));
                                }}
                                className={`inline-flex items-center mx-1 px-2 py-0.5 rounded-lg border text-base sm:text-lg font-semibold transition-colors align-baseline ${
                                  shown
                                    ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                                    : 'bg-white border-dashed border-[#0D9488] text-[#0D9488] hover:bg-[#F0FDFA]'
                                }`}
                              >
                                {shown
                                  ? seg.text
                                  : Array.from(seg.text)
                                      .map(() => '＿')
                                      .join('')}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHanzi(s.hanzi, ttsRate)}
                          aria-label={`Dengar kalimat ${sIdx + 1}`}
                          className="p-2 rounded-lg bg-white border border-[#CBD5E1] text-[#334155] hover:text-[#0F766E] shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {!progress.hideIndo && (
                        <p className="text-xs text-[#64748B] ml-9">{s.indo}</p>
                      )}

                      {blanks.length > 0 && (
                        <div className="ml-9 flex flex-wrap gap-2">
                          {blanks.map((bl, bIdx) => {
                            const inpKey = `${sIdx}-${bIdx}`;
                            const val = clozeInputs[inpKey] ?? '';
                            const isMatch = val.trim() ? checkClozeAnswer(val, bl.text) : false;
                            return (
                              <input
                                key={inpKey}
                                type="text"
                                value={val}
                                onChange={(e) =>
                                  setClozeInputs((prev) => ({ ...prev, [inpKey]: e.target.value }))
                                }
                                placeholder={`Isi #${bIdx + 1}`}
                                className={`w-28 sm:w-36 px-2.5 py-1 text-xs rounded-lg border outline-none transition-colors ${
                                  isMatch
                                    ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46] font-semibold'
                                    : 'bg-white border-[#CBD5E1] text-[#0F172A] focus:border-[#0D9488]'
                                }`}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Stage 4: Kata Kunci */}
            {activeStage === 'keywords' && (
              <div className="space-y-3">
                <p className="text-xs text-[#475569]">
                  Tutup kalimat asli; gunakan blok kata kunci di bawah ini untuk membawakan laporan dengan suara keras.
                </p>
                {activeText.sentences.map((s, idx) => {
                  const shown = Boolean(revealedKeywords[idx]);
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span
                            className={`w-6 h-6 rounded-md ${theme.accentBg} text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums`}
                          >
                            {idx + 1}
                          </span>
                          <p className={`font-hanzi text-lg font-bold ${theme.text}`}>
                            {getSentenceCues(s) || '—'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!shown) setPeekCount((c) => c + 1);
                            setRevealedKeywords((prev) => ({ ...prev, [idx]: !prev[idx] }));
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-[#0F766E] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F0FDFA] shrink-0"
                        >
                          {shown ? 'Tutup Teks' : 'Cek Jawaban'}
                        </button>
                      </div>
                      {shown && (
                        <div className="ml-9 pt-2 border-t border-[#E2E8F0] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-hanzi text-base font-semibold text-[#0F172A]">
                              {s.hanzi}
                            </p>
                            <button
                              type="button"
                              onClick={() => speakHanzi(s.hanzi, ttsRate)}
                              className="p-1.5 rounded-lg text-[#0F766E] hover:bg-white"
                              aria-label="Dengar audio"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          {!progress.hidePinyin && (
                            <p className="font-mono text-xs text-[#0F766E]">{s.pinyin}</p>
                          )}
                          <p className="text-xs text-[#475569]">{s.indo}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Stage 5: Indonesia -> Mandarin */}
            {activeStage === 'id2zh' && (
              <div className="space-y-3">
                <p className="text-xs text-[#475569]">
                  Baca kalimat bahasa Indonesia saja, ucapkan versi Mandarinnya secara spontan, lalu ketuk untuk memverifikasi.
                </p>
                {activeText.sentences.map((s, idx) => {
                  const shown = Boolean(revealedId2Zh[idx]);
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span
                            className={`w-6 h-6 rounded-md ${theme.accentBg} text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums`}
                          >
                            {idx + 1}
                          </span>
                          <p className="text-sm sm:text-base font-semibold text-[#0F172A]">
                            {s.indo}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!shown) setPeekCount((c) => c + 1);
                            setRevealedId2Zh((prev) => ({ ...prev, [idx]: !prev[idx] }));
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-[#0F766E] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F0FDFA] shrink-0"
                        >
                          {shown ? 'Sembunyi' : 'Lihat ZH'}
                        </button>
                      </div>
                      {shown && (
                        <div className="ml-9 pt-2 border-t border-[#E2E8F0] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-hanzi text-lg font-semibold text-[#881337]">
                              {s.hanzi}
                            </p>
                            <button
                              type="button"
                              onClick={() => speakHanzi(s.hanzi, ttsRate)}
                              className="p-1.5 rounded-lg text-[#0F766E] hover:bg-white"
                              aria-label="Dengar audio"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          {!progress.hidePinyin && (
                            <p className="font-mono text-xs text-[#0F766E]">{s.pinyin}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Stage 6: Rekam & Variasi */}
            {activeStage === 'record' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#0F766E] flex items-center gap-1.5">
                      <Mic className="w-4 h-4" />
                      Timer Latihan Bicara
                    </p>
                    <p className="text-xs text-[#334155]">
                      Target Teks 14.1–14.2: 60–90 detik · Teks biasa: 30–60 detik. Ganti angka dan nama alat sesuai kondisi shift Anda!
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-2xl font-bold text-[#0F766E] tabular-nums w-20 text-center">
                      {formatTimer(timerSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold"
                    >
                      {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {timerRunning ? 'Jeda' : 'Mulai'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSec(0);
                      }}
                      className="p-2 rounded-xl bg-white border border-[#CBD5E1] text-[#475569] hover:bg-[#F8FAFC]"
                      aria-label="Reset timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <AudioRecorder label="Rekam Bacaan Mandiri (Offline)" />

                <div className="space-y-1.5">
                  <label htmlFor="variation-note" className="text-xs font-bold text-[#334155] block">
                    Catatan Variasi Pabrik Anda (tersimpan otomatis di perangkat ini)
                  </label>
                  <textarea
                    id="variation-note"
                    value={variationNote}
                    onChange={(e) => {
                      const next = e.target.value;
                      setVariationNote(next);
                      saveVariationNote(activeText.id, next);
                    }}
                    rows={4}
                    placeholder="Contoh: ganti 二号机 menjadi 一号机, 300 MW menjadi 280 MW, atau nama alat yang sedang bermasalah hari ini..."
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* Dialog Bab */}
            {activeStage === 'dialog' && (
              <div className="space-y-4">
                {chapterDialogs.map((dlg) => (
                  <div key={dlg.id} className="space-y-2.5">
                    <h3 className="text-sm font-bold text-[#0F172A]">{dlg.title}</h3>
                    {dlg.turns.map((turn, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <span className="px-2 py-1 rounded-lg bg-[#E2E8F0] text-[#0F172A] font-hanzi text-xs font-bold shrink-0">
                          {turn.speaker}
                        </span>
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <p className="font-hanzi text-base font-semibold text-[#0F172A]">
                            {turn.hanzi}
                          </p>
                          {!progress.hidePinyin && (
                            <p className="font-mono text-xs text-[#0F766E]">{turn.pinyin}</p>
                          )}
                          {!progress.hideIndo && (
                            <p className="text-xs text-[#475569]">{turn.indo}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHanzi(turn.hanzi, ttsRate)}
                          aria-label="Dengar dialog"
                          className="p-2 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-white shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Referensi Kata (4-color SRS) */}
        {activeText.vocab && activeText.vocab.length > 0 && (
          <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Referensi Kata ({activeText.vocab.length})
                </h2>
                <p className="text-xs text-[#64748B]">
                  Cek saat lupa arti di teks, lalu tandai penguasaan dengan 4 warna SRS.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeText.vocab.map((v) => {
                const srs = progress.vocabSrs[v.hanzi];
                const currentRating = srs?.rating;
                return (
                  <div
                    key={v.hanzi}
                    className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                      currentRating
                        ? VOCAB_RATING_COLORS[currentRating].tileClass
                        : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-hanzi text-lg font-bold text-[#0F172A]">{v.hanzi}</p>
                        {!progress.hidePinyin && (
                          <p className="font-mono text-xs text-[#0F766E]">{v.pinyin}</p>
                        )}
                        <p className="text-xs text-[#334155] mt-0.5">{v.indo}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakHanzi(v.hanzi, ttsRate)}
                        aria-label={`Dengar ${v.hanzi}`}
                        className="p-1.5 rounded-lg bg-white/80 border border-[#CBD5E1] text-[#334155] hover:text-[#0F766E] shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['again', 'hard', 'good', 'easy'] as ReadingSrsRating[]).map((rt) => {
                        const meta = VOCAB_RATING_COLORS[rt];
                        const active = currentRating === rt;
                        return (
                          <button
                            key={rt}
                            type="button"
                            onClick={() => onRateVocab(v.hanzi, rt)}
                            className={`px-2 py-1 text-[11px] font-semibold rounded-lg border transition-colors ${
                              active ? meta.chipActive : meta.chipIdle
                            }`}
                          >
                            {meta.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom SRS Rating Bar */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Seberapa lancar Anda membawakan teks ini?</h2>
              <p className="text-xs text-[#64748B]">
                Penilaian ini menjadwalkan pengulangan otomatis di antrean Latihan.
              </p>
            </div>
            {ratedFlash && (
              <span className="text-xs font-semibold text-[#059669]">
                Tersimpan ({RATING_META[ratedFlash].label})
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(['again', 'hard', 'good', 'easy'] as ReadingSrsRating[]).map((rt) => {
              const preview = previewSrsInterval(rp, rt);
              const meta = RATING_META[rt];
              return (
                <button
                  key={rt}
                  type="button"
                  onClick={() => handleRate(rt)}
                  className={`btn-tactile rounded-xl border border-b-2 p-3 text-left transition-colors ${meta.btnClass}`}
                >
                  <p className="text-sm font-bold">{meta.label}</p>
                  <p className="text-[11px] opacity-80">
                    {formatIntervalShort(preview.intervalDays)} · +{preview.xp} XP
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F1F5F9]">
            {prevText ? (
              <button
                type="button"
                onClick={() => onSelectText(prevText.id)}
                className="text-xs font-semibold text-[#475569] hover:text-[#0F766E]"
              >
                ← Teks {prevText.code}: {prevText.title}
              </button>
            ) : (
              <span />
            )}
            {nextText && (
              <button
                type="button"
                onClick={() => onSelectText(nextText.id)}
                className="text-xs font-semibold text-[#0F766E] hover:underline"
              >
                Teks {nextText.code}: {nextText.title} →
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // === Catalog View (95 Texts) ===
  return (
    <div className="space-y-5 animate-enter">
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#0F766E]">95 Teks Laporan Utuh · 62 Subsistem</p>
            <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Latihan Teks &amp; Lembar Kerja 6 Tahap
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {lastTextId && getTextById(lastTextId) && (
              <button
                type="button"
                onClick={() => onSelectText(lastTextId)}
                className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                Lanjutkan Teks {getTextById(lastTextId)!.code}
              </button>
            )}
            <div className="text-xs font-mono text-[#475569] tabular-nums">
              Dilatih: <strong className="text-[#0F766E]">{totalTrained}/95</strong>
              {dueCount > 0 && (
                <span className="ml-3 text-[#BE123C] font-bold">Jatuh tempo: {dueCount}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode (mis. 4A, 6.2, 14.1), judul, atau istilah Hanzi/Indonesia..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:border-[#0D9488] outline-none"
            />
          </div>
          <select
            value={srsFilter}
            onChange={(e) => setSrsFilter(e.target.value as SrsFilter)}
            aria-label="Filter status SRS teks"
            className="px-3 py-2.5 text-xs font-bold rounded-xl border border-[#CBD5E1] bg-white text-[#334155] outline-none focus:border-[#0D9488]"
          >
            <option value="all">Semua Status SRS</option>
            <option value="unread">Belum Dipelajari</option>
            <option value="review">Perlu Ulang</option>
            <option value="mastered">Sudah Kuasai</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'Semua (95)' },
              { id: 'core', label: 'Teks Inti (30)' },
              { id: 'subsystem', label: 'Subsistem (62)' },
              { id: 'master', label: 'Master (3)' },
              { id: 'due', label: `Jatuh Tempo (${dueCount})` },
            ] as { id: KindFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setKindFilter(f.id)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                kindFilter === f.id
                  ? 'bg-[#0D9488] border-[#0F766E] text-white'
                  : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {groupedByChapter.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto text-[#94A3B8]" />
          <p className="text-sm font-semibold text-[#0F172A]">Tidak ada teks yang cocok.</p>
          <p className="text-xs text-[#64748B]">Ubah kata kunci pencarian atau filter di atas.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {groupedByChapter.map(([chapterNum, texts]) => {
            const ch = PLTU_CHAPTERS.find((c) => c.number === chapterNum);
            const theme = getChapterTheme(chapterNum);
            const isOpen = search.trim().length > 0 || kindFilter !== 'all' || Boolean(openGroups[chapterNum]);
            const trainedInGroup = texts.filter((t) => progress.readingProgress[t.id]?.read).length;

            return (
              <section
                key={chapterNum}
                className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({ ...prev, [chapterNum]: !prev[chapterNum] }))
                  }
                  className={`w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors ${
                    isOpen ? theme.softBg : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl ${theme.accentBg} text-white font-bold text-sm flex items-center justify-center shrink-0 tabular-nums`}
                    >
                      {chapterNum}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm sm:text-base font-bold text-[#0F172A] truncate">
                        {ch ? `${ch.code} · ${ch.title}` : `Bab ${chapterNum}`}
                      </h2>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {texts.length} teks · {trainedInGroup} sudah dilatih
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#64748B] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#64748B] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="divide-y divide-[#F1F5F9] border-t border-[#E2E8F0]">
                    {texts.map((t) => {
                      const rp = progress.readingProgress[t.id];
                      const due = formatDueLabel(rp, todayIso);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onSelectText(t.id)}
                          className="w-full px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-[#F8FAFC] transition-colors"
                        >
                          <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <span
                              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold ${theme.badgeBg} ${theme.text} shrink-0 tabular-nums`}
                            >
                              {t.code}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#0F172A] truncate">{t.title}</p>
                              <p className="text-xs text-[#64748B] truncate">{t.situation}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 pl-12 sm:pl-0 text-xs font-mono shrink-0 tabular-nums">
                            {rp?.lastRating && (
                              <span className="text-[11px] font-sans font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                {RATING_META[rp.lastRating].label}
                              </span>
                            )}
                            <span
                              className={
                                due.status === 'due' || due.status === 'overdue'
                                  ? 'text-[#BE123C] font-bold'
                                  : due.status === 'scheduled'
                                  ? 'text-[#047857]'
                                  : 'text-[#94A3B8]'
                              }
                            >
                              {due.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
