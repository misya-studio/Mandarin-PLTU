import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Volume2,
  X,
} from 'lucide-react';
import { ReadingSrsRating, ToneNumber } from '../types/curriculum';
import { VOCAB_RATING_COLORS } from '../utils/readingSrs';
import {
  getHanziColorClass,
  getTtsRate,
  setTtsRate,
  shuffle,
  speakHanzi,
  TONE_META,
  TTS_RATES,
} from '../utils/tone';

export interface FlashcardItem {
  id: string;
  front: string;
  pinyin?: string;
  tone?: ToneNumber;
  meaning: string;
  detail?: string;
  /** Optional vocab hanzi key for syncing with 4-color Glosarium vocabSrs */
  vocabKey?: string;
}

interface FlashcardDeckProps {
  title: string;
  cards: FlashcardItem[];
  hidePinyin: boolean;
  onClose: () => void;
  onRateCard: (cardId: string, strength: 'strong' | 'review') => void;
  onRateSrs?: (hanzi: string, rating: ReadingSrsRating) => void;
}

const SRS_BUTTONS: { rating: ReadingSrsRating; keyNum: string; label: string }[] = [
  { rating: 'again', keyNum: '1', label: 'Ulangi' },
  { rating: 'hard', keyNum: '2', label: 'Sulit' },
  { rating: 'good', keyNum: '3', label: 'Lancar' },
  { rating: 'easy', keyNum: '4', label: 'Sangat Mudah' },
];

function getCardHanziSize(text: string, flipped: boolean): string {
  const len = Array.from(text).length;
  if (flipped) {
    if (len <= 4) return 'text-4xl sm:text-5xl';
    if (len <= 10) return 'text-2xl sm:text-3xl';
    return 'text-xl sm:text-2xl';
  }
  if (len <= 3) return 'text-6xl sm:text-7xl';
  if (len <= 6) return 'text-4xl sm:text-5xl';
  if (len <= 12) return 'text-3xl sm:text-4xl';
  return 'text-2xl sm:text-3xl';
}

export function FlashcardDeck({
  title,
  cards,
  hidePinyin,
  onClose,
  onRateCard,
  onRateSrs,
}: FlashcardDeckProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState<'zh2id' | 'id2zh'>('zh2id');
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [ttsRate, setTtsRateState] = useState<number>(() => getTtsRate());
  const [counts, setCounts] = useState<Record<ReadingSrsRating, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [done, setDone] = useState(false);

  const deckCards = useMemo(() => {
    void shuffleSeed;
    return isShuffled ? shuffle(cards) : cards;
  }, [cards, isShuffled, shuffleSeed]);

  const current = deckCards[index];

  const handleToggleShuffle = () => {
    setIsShuffled((prev) => !prev);
    setShuffleSeed((s) => s + 1);
    setIndex(0);
    setFlipped(false);
  };

  const handleRate = (rating: ReadingSrsRating) => {
    if (!current) return;
    if (onRateSrs) {
      onRateSrs(current.vocabKey ?? current.front, rating);
    }
    onRateCard(current.id, rating === 'good' || rating === 'easy' ? 'strong' : 'review');
    setCounts((prev) => ({ ...prev, [rating]: prev[rating] + 1 }));

    if (index + 1 >= deckCards.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setFlipped(false);
    }
  };

  const handleChangeRate = (nextRate: number) => {
    setTtsRateState(setTtsRate(nextRate));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) {
        if (e.key === 'Escape') onClose();
        return;
      }
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
        return;
      }
      if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(0, i - 1));
        setFlipped(false);
        return;
      }
      if (e.key === 'ArrowRight') {
        setIndex((i) => Math.min(deckCards.length - 1, i + 1));
        setFlipped(false);
        return;
      }
      if (flipped) {
        if (e.key === '1') handleRate('again');
        else if (e.key === '2') handleRate('hard');
        else if (e.key === '3') handleRate('good');
        else if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#F3F7FA] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-3.5">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#0F766E]">Flashcard Interaktif · 4 Warna SRS</p>
            <h1 className="text-base font-bold text-[#0F172A] truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDirection((d) => (d === 'zh2id' ? 'id2zh' : 'zh2id'));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[11px] font-bold text-[#334155] cursor-pointer"
              title="Ubah arah kartu"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#0F766E]" />
              {direction === 'zh2id' ? 'ZH → ID' : 'ID → ZH'}
            </button>
            <button
              type="button"
              onClick={handleToggleShuffle}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                isShuffled
                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                  : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
              }`}
              title="Acak atau urutkan kartu"
            >
              <Shuffle className="w-3.5 h-3.5" />
              {isShuffled ? 'Acak' : 'Urut'}
            </button>
            <select
              value={ttsRate}
              onChange={(e) => handleChangeRate(Number(e.target.value))}
              aria-label="Kecepatan suara"
              className="px-2 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[11px] font-mono font-bold text-[#334155] outline-none"
            >
              {TTS_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            <span className="text-xs font-mono text-[#64748B] tabular-nums">
              {done ? deckCards.length : index + 1} / {deckCards.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup flashcard"
              className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        {done ? (
          <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-5 animate-enter">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-center text-[#0F766E]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#0F172A]">Semua kartu selesai ditinjau</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
                <p className="text-xs text-rose-700 font-semibold">Ulangi</p>
                <p className="text-xl font-bold text-rose-900 tabular-nums">{counts.again}</p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-700 font-semibold">Sulit</p>
                <p className="text-xl font-bold text-amber-900 tabular-nums">{counts.hard}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <p className="text-xs text-emerald-700 font-semibold">Lancar</p>
                <p className="text-xl font-bold text-emerald-900 tabular-nums">{counts.good}</p>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-xl p-3">
                <p className="text-xs text-sky-700 font-semibold">Sangat Mudah</p>
                <p className="text-xl font-bold text-sky-900 tabular-nums">{counts.easy}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile w-full py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-xl hover:bg-[#115E59]"
            >
              Selesai
            </button>
          </div>
        ) : (
          <div className="w-full max-w-lg space-y-5 animate-enter">
            <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0D9488] to-[#0284C7] transition-all duration-200"
                style={{ width: `${Math.round(((index + 1) / deckCards.length) * 100)}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full min-h-[280px] bg-white border border-[#E2E8F0] hover:border-[#0F766E] rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#0F766E] cursor-pointer"
            >
              {!flipped ? (
                direction === 'zh2id' ? (
                  <div className="space-y-4">
                    <span
                      className={`font-hanzi font-semibold block leading-snug ${getCardHanziSize(
                        current.front,
                        false
                      )} ${getHanziColorClass(current.tone, hidePinyin)}`}
                    >
                      {current.front}
                    </span>
                    {!hidePinyin && current.pinyin && (
                      <span className="font-mono text-sm font-medium text-[#0F766E] block">
                        {current.pinyin}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                      <RotateCw className="w-3.5 h-3.5" />
                      Ketuk atau tekan Spasi untuk melihat arti
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                      {current.meaning}
                    </p>
                    {current.detail && (
                      <p className="text-xs text-[#64748B]">{current.detail}</p>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                      <RotateCw className="w-3.5 h-3.5" />
                      Ketuk atau tekan Spasi untuk melihat Hanzi
                    </span>
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  <span
                    className={`font-hanzi font-semibold block leading-snug ${getCardHanziSize(
                      current.front,
                      true
                    )} ${
                      current.tone !== undefined
                        ? TONE_META[current.tone].textClass
                        : 'text-[#881337]'
                    }`}
                  >
                    {current.front}
                  </span>
                  {current.pinyin && (
                    <p className="font-mono text-lg font-semibold text-[#0F766E]">
                      {current.pinyin}
                      {current.tone !== undefined && (
                        <span className="ml-2 text-xs font-sans font-medium text-[#64748B]">
                          · {TONE_META[current.tone].label}
                        </span>
                      )}
                    </p>
                  )}
                  <p className="text-base sm:text-lg font-semibold text-[#0F172A]">
                    {current.meaning}
                  </p>
                  {current.detail && (
                    <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
                      {current.detail}
                    </p>
                  )}
                </div>
              )}
            </button>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => {
                  setIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={() => speakHanzi(current.front, ttsRate)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Dengar Audio
              </button>

              <button
                type="button"
                disabled={index + 1 >= deckCards.length}
                onClick={() => {
                  setIndex((i) => Math.min(deckCards.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SRS_BUTTONS.map(({ rating, keyNum, label }) => {
                  const meta = VOCAB_RATING_COLORS[rating];
                  return (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => handleRate(rating)}
                      className={`btn-tactile py-2.5 px-2.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${meta.chipIdle}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                      <span>
                        {label} ({keyNum})
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-center text-[#64748B]">
                Pintasan: Spasi balik kartu · ←/→ pindah · 1–4 nilai SRS (tersinkron ke warna Glosarium)
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
