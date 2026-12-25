import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Star,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { MistakeItem, QuizCategory, QuizQuestion } from '../types/curriculum';
import { getLessonStars, LESSON_PASS_THRESHOLD } from '../utils/storage';
import {
  getHanziColorClass,
  getTtsRate,
  setTtsRate,
  speakHanzi,
  TONE_META,
  TTS_RATES,
} from '../utils/tone';

interface LessonPlayerProps {
  title: string;
  subtitle?: string;
  category: QuizCategory;
  questions: QuizQuestion[];
  xpPerCorrect: number;
  bonusXp?: number;
  passThreshold?: number;
  hidePinyin: boolean;
  onToggleHidePinyin: () => void;
  onClose: () => void;
  onRetry?: () => void;
  onNextLesson?: () => void;
  nextLessonLabel?: string;
  onComplete: (result: {
    category: QuizCategory;
    title: string;
    correct: number;
    total: number;
    xpEarned: number;
    mistakes: Omit<MistakeItem, 'addedAt'>[];
    correctMetaKeys: string[];
    correctMasteryKeys: string[];
    clearedMistakeIds: string[];
  }) => void;
}

function getHanziDisplaySize(text: string): string {
  const len = Array.from(text).length;
  if (len <= 3) return 'text-5xl sm:text-6xl';
  if (len <= 8) return 'text-3xl sm:text-4xl';
  if (len <= 18) return 'text-2xl sm:text-3xl';
  return 'text-xl sm:text-2xl';
}

export function LessonPlayer({
  title,
  subtitle,
  category,
  questions,
  xpPerCorrect,
  bonusXp = 15,
  passThreshold = LESSON_PASS_THRESHOLD,
  hidePinyin,
  onToggleHidePinyin,
  onClose,
  onRetry,
  onNextLesson,
  nextLessonLabel,
  onComplete,
}: LessonPlayerProps) {
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<Omit<MistakeItem, 'addedAt'>[]>([]);
  const [correctMetaKeys, setCorrectMetaKeys] = useState<string[]>([]);
  const [correctMasteryKeys, setCorrectMasteryKeys] = useState<string[]>([]);
  const [clearedMistakeIds, setClearedMistakeIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [audioHint, setAudioHint] = useState(false);
  const [peekPinyin, setPeekPinyin] = useState(false);
  const [ttsRate, setTtsRateState] = useState<number>(() => getTtsRate());

  const handleChangeRate = (nextRate: number) => {
    setTtsRateState(setTtsRate(nextRate));
  };

  const gradableQuestions = questions.filter((q) => !q.isConceptCard);
  const current = questions[index];
  const progressPct = Math.round(
    ((finished ? questions.length : index) / Math.max(1, questions.length)) * 100
  );

  const isCorrect =
    current && !current.isConceptCard && selectedChoice === current.correctAnswer;

  const handlePlayAudio = (text?: string) => {
    if (!text) return;
    const cleanText = text.replace(/[→·\s…]+/g, ' ').trim();
    const ok = speakHanzi(cleanText, ttsRate);
    if (!ok) {
      setAudioHint(true);
      setTimeout(() => setAudioHint(false), 2200);
    }
  };

  useEffect(() => {
    setPeekPinyin(false);
    if (!finished && current && !current.isConceptCard && current.quizMode === 'listen') {
      const target = current.audioText || current.hanzi;
      if (target) {
        const timer = window.setTimeout(() => {
          const cleanText = target.replace(/[→·\s…]+/g, ' ').trim();
          speakHanzi(cleanText, ttsRate);
        }, 180);
        return () => window.clearTimeout(timer);
      }
    }
  }, [index, finished, current, ttsRate]);

  const handleCheck = (choiceArg?: string) => {
    if (!current || current.isConceptCard || isSubmitted) return;
    const chosen = choiceArg ?? selectedChoice;
    if (!chosen) return;
    setSelectedChoice(chosen);
    setIsSubmitted(true);

    if (chosen === current.correctAnswer) {
      setCorrectCount((c) => c + 1);
      if (current.metaKey) {
        setCorrectMetaKeys((prev) => [...prev, current.metaKey!]);
      }
      if (current.masteryKey) {
        setCorrectMasteryKeys((prev) => [...prev, current.masteryKey!]);
      }
      if (category === 'mistakes') {
        setClearedMistakeIds((prev) => [...prev, current.id]);
      }
    } else {
      setMistakes((prev) => [
        ...prev,
        {
          id: current.id,
          category: current.category,
          prompt: current.prompt,
          hanzi: current.hanzi ?? current.audioText,
          hanziPinyin: current.hanziPinyin,
          masteryKey: current.masteryKey,
          tone: current.tone,
          correctAnswer: current.correctAnswer,
          choices: current.choices,
          explanation: current.explanation,
        },
      ]);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const totalGradable = gradableQuestions.length;
      const finalCorrect = correctCount;
      const xpEarned = finalCorrect * xpPerCorrect + bonusXp;
      setFinished(true);
      onComplete({
        category,
        title,
        correct: finalCorrect,
        total: totalGradable,
        xpEarned,
        mistakes,
        correctMetaKeys,
        correctMasteryKeys,
        clearedMistakeIds,
      });
    } else {
      setIndex((i) => i + 1);
      setSelectedChoice(null);
      setIsSubmitted(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || !current) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (current.isConceptCard) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNext();
        }
        return;
      }
      if (['1', '2', '3', '4'].includes(e.key) && !isSubmitted) {
        const idx = Number(e.key) - 1;
        if (current.choices[idx]) {
          handleCheck(current.choices[idx]);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (isSubmitted) {
          handleNext();
        } else if (selectedChoice) {
          handleCheck();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!current) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F3F7FA] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-md text-center space-y-4">
          <p className="text-base font-semibold text-[#0F172A]">Tidak ada soal tersedia.</p>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-xl"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#F3F7FA] flex flex-col">
      {/* Focused Header */}
      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Keluar dari sesi"
            className="p-2 -ml-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="min-w-0 flex items-center gap-2">
                <span className="text-xs font-bold text-[#0F766E] truncate">{title}</span>
                {subtitle && (
                  <span className="hidden sm:inline text-xs text-[#64748B] truncate">
                    · {subtitle}
                  </span>
                )}
              </div>
              <span className="text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                {finished ? questions.length : index + 1} / {questions.length}
              </span>
            </div>
            <div className="h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0D9488] to-[#0284C7] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <select
            value={ttsRate}
            onChange={(e) => handleChangeRate(Number(e.target.value))}
            aria-label="Kecepatan suara"
            className="hidden sm:block px-2 py-1.5 text-[11px] font-mono font-bold text-[#334155] bg-white border border-[#CBD5E1] rounded-lg focus:border-[#0F766E] outline-none shrink-0"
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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              hidePinyin
                ? 'bg-[#881337] text-white border-[#881337]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            {hidePinyin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{hidePinyin ? 'Pinyin Tertutup' : 'Tutup Pinyin'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {finished ? (
            (() => {
              const totalGradable = gradableQuestions.length;
              const pct =
                totalGradable > 0 ? Math.round((correctCount / totalGradable) * 100) : 100;
              const passed = pct >= passThreshold;
              const stars = getLessonStars(pct);
              return (
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 text-center space-y-6 animate-enter">
                  <div className="flex flex-col items-center gap-3">
                    <div
                      className={`w-14 h-14 mx-auto rounded-full border flex items-center justify-center ${
                        passed
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                          : 'bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]'
                      }`}
                    >
                      {passed ? (
                        <CheckCircle2 className="w-7 h-7" />
                      ) : (
                        <RotateCcw className="w-6 h-6" />
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-1.5" aria-label={`${stars} dari 3 bintang`}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-6 h-6 transition-transform ${
                            n <= stars
                              ? 'text-[#F59E0B] fill-[#F59E0B]'
                              : 'text-[#CBD5E1]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        passed ? 'text-[#059669]' : 'text-[#B45309]'
                      }`}
                    >
                      {passed ? 'Sub-Bab Lulus' : `Belum Lulus · Target minimal ${passThreshold}%`}
                    </p>
                    <h2 className="text-2xl font-bold text-[#0F172A]">{title}</h2>
                    {subtitle && <p className="text-xs font-medium text-[#64748B]">{subtitle}</p>}
                    <p className="text-sm text-[#475569] pt-0.5">
                      {passed
                        ? 'Skor, bintang, dan XP Anda telah disimpan otomatis.'
                        : 'Ulangi sekali lagi untuk menaikkan skor dan mengunci pemahaman.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-1">
                    <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl p-4">
                      <p className="text-xs font-medium text-[#0369A1]">Skor</p>
                      <p className="mt-1 text-xl font-bold text-[#0C4A6E] tabular-nums">{pct}%</p>
                    </div>
                    <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4">
                      <p className="text-xs font-medium text-[#047857]">Benar</p>
                      <p className="mt-1 text-xl font-bold text-[#065F46] tabular-nums">
                        {correctCount} / {totalGradable}
                      </p>
                    </div>
                    <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4">
                      <p className="text-xs font-medium text-[#B45309]">XP Didapat</p>
                      <p className="mt-1 text-xl font-bold text-[#92400E] tabular-nums">
                        +{correctCount * xpPerCorrect + bonusXp}
                      </p>
                    </div>
                  </div>

                  {mistakes.length > 0 && (
                    <p className="text-xs text-[#64748B]">
                      {mistakes.length} soal yang terlewat telah ditambahkan ke Bank Kesalahan untuk diulang nanti.
                    </p>
                  )}

                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                    {onRetry && (
                      <button
                        type="button"
                        onClick={onRetry}
                        className="btn-tactile inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#F8FAFC]"
                      >
                        <RotateCcw className="w-4 h-4 text-[#0F766E]" />
                        Ulangi
                      </button>
                    )}
                    {onNextLesson && nextLessonLabel && (
                      <button
                        type="button"
                        onClick={onNextLesson}
                        className="btn-tactile inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-xl hover:bg-[#115E59]"
                      >
                        {nextLessonLabel}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className={`btn-tactile px-5 py-2.5 text-sm font-semibold rounded-xl ${
                        onNextLesson && nextLessonLabel
                          ? 'text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0]'
                          : 'text-white bg-[#0F766E] hover:bg-[#115E59]'
                      }`}
                    >
                      Kembali
                    </button>
                  </div>
                </div>
              );
            })()
          ) : current.isConceptCard ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6 animate-enter">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  {current.stepLabel ?? 'Materi Inti'}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">{current.prompt}</h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {current.conceptNote}
                </p>
              </div>

              {current.conceptExamples && current.conceptExamples.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {current.conceptExamples.map((ex, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-hanzi text-xl font-semibold text-[#881337]">
                            {ex.char}
                          </span>
                          {ex.pinyin && !hidePinyin && (
                            <span className="font-mono text-xs font-medium text-[#0F766E]">
                              {ex.pinyin}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#475569]">{ex.label}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlayAudio(ex.char)}
                        aria-label={`Dengar ${ex.char}`}
                        className="p-2 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-white border border-transparent hover:border-[#CBD5E1] transition-colors shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-tactile px-6 py-2.5 text-sm font-semibold text-white bg-[#0F766E] rounded-xl hover:bg-[#115E59]"
                >
                  Mengerti, Lanjut
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-enter">
              <div className="space-y-2">
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    current.stepKind === 'cek' ? 'text-[#B45309]' : 'text-[#0369A1]'
                  }`}
                >
                  {current.stepLabel ?? (current.stepKind === 'cek' ? 'Cek Konsep' : 'Latihan')}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                  {current.prompt}
                </h2>
                {current.subPrompt && (
                  <p className="text-sm text-[#64748B]">{current.subPrompt}</p>
                )}
              </div>

              {(current.hanzi || current.audioText) && (
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 text-center">
                  {current.quizMode === 'listen' && !isSubmitted ? (
                    <div className="py-3 space-y-2">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-center text-[#0F766E]">
                        <Volume2 className="w-8 h-8" />
                      </div>
                      <p className="text-xs font-semibold text-[#475569]">
                        Mode Audio — dengarkan lalu pilih jawaban yang benar
                      </p>
                    </div>
                  ) : current.hanzi ? (
                    <div
                      className={`font-hanzi font-semibold tracking-wide leading-snug select-none ${getHanziDisplaySize(
                        current.hanzi
                      )} ${
                        isSubmitted && current.tone !== undefined
                          ? TONE_META[current.tone].textClass
                          : getHanziColorClass(current.tone, true)
                      }`}
                    >
                      {current.hanzi}
                    </div>
                  ) : null}

                  {current.hanziPinyin && (!hidePinyin || isSubmitted || peekPinyin) && (
                    <p className="font-mono text-sm font-semibold text-[#0F766E]">
                      {current.hanziPinyin}
                      {current.tone !== undefined
                        ? ` · ${TONE_META[current.tone].label}`
                        : ''}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handlePlayAudio(current.audioText || current.hanzi)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {current.quizMode === 'listen' ? 'Putar Ulang Audio' : 'Dengar Audio'}
                    </button>
                    {current.hanziPinyin && hidePinyin && !isSubmitted && (
                      <button
                        type="button"
                        onClick={() => setPeekPinyin((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {peekPinyin ? 'Tutup Intipan' : 'Intip Pinyin'}
                      </button>
                    )}
                    {audioHint && (
                      <span className="text-xs text-[#64748B]">
                        Audio tidak tersedia di browser ini
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Answer Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {current.choices.map((choice, idx) => {
                  const isSelected = selectedChoice === choice;
                  const isAnswer = choice === current.correctAnswer;
                  const isHanziChoice = /[\u4e00-\u9fff]/.test(choice) && !/[a-zA-Z]{3,}/.test(choice);

                  let btnClass =
                    'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#0F766E] hover:bg-[#F0FDFA]/40';
                  if (isSubmitted) {
                    if (isAnswer) {
                      btnClass = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                    } else if (isSelected && !isAnswer) {
                      btnClass = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    } else {
                      btnClass = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]';
                    }
                  } else if (isSelected) {
                    btnClass = 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]';
                  }

                  return (
                    <button
                      key={`${choice}-${idx}`}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleCheck(choice)}
                      className={`group flex items-center gap-3 p-4 rounded-xl border text-left transition-all min-h-[58px] ${btnClass}`}
                    >
                      <span className="w-6 h-6 rounded-md border border-current/20 flex items-center justify-center text-xs font-mono shrink-0 opacity-70 tabular-nums">
                        {idx + 1}
                      </span>
                      <span
                        className={
                          isHanziChoice
                            ? 'font-hanzi text-base sm:text-lg font-medium leading-snug'
                            : 'text-sm sm:text-base font-medium leading-snug'
                        }
                      >
                        {choice}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#64748B] text-center">
                Tip: tekan tombol angka 1–4 untuk memilih cepat dan Enter untuk melanjutkan.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Feedback Bar */}
      {!finished && !current.isConceptCard && isSubmitted && (
        <footer
          className={`border-t px-4 sm:px-8 py-4 sm:py-5 animate-enter ${
            isCorrect
              ? 'bg-[#ECFDF5] border-[#A7F3D0]'
              : 'bg-[#FEF2F2] border-[#FECACA]'
          }`}
        >
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p
                  className={`text-sm font-bold ${
                    isCorrect ? 'text-[#065F46]' : 'text-[#991B1B]'
                  }`}
                >
                  {isCorrect ? 'Benar!' : `Kurang tepat · Jawaban: ${current.correctAnswer}`}
                </p>
                <p
                  className={`text-xs sm:text-sm ${
                    isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {current.explanation}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className={`btn-tactile px-6 py-2.5 text-sm font-semibold text-white rounded-xl whitespace-nowrap shrink-0 ${
                isCorrect
                  ? 'bg-[#059669] hover:bg-[#047857]'
                  : 'bg-[#DC2626] hover:bg-[#B91C1C]'
              }`}
            >
              {index + 1 >= questions.length ? 'Lihat Hasil' : 'Lanjut'}
            </button>
          </div>
        </footer>
      )}

      {!finished && !current.isConceptCard && !isSubmitted && (
        <footer className="bg-white border-t border-[#E2E8F0] px-4 sm:px-8 py-3.5">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleCheck('__skip__')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Lewati & lihat penjelasan
            </button>
            <span className="text-xs text-[#64748B]">Pilih satu jawaban di atas</span>
          </div>
        </footer>
      )}
    </div>
  );
}
