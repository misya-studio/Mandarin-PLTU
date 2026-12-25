import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  BookText,
  Dumbbell,
  Eye,
  EyeOff,
} from 'lucide-react';
import { auth } from './firebase';
import {
  fetchCloudProgress,
  saveCloudProgress,
  syncUserPrivateProfile,
} from './utils/cloudSync';
import {
  APD_VOCAB,
  EMERGENCY_PHRASES,
  LAMPIRAN_A,
  MANAGER_WORDS,
} from './data/pltuReference';
import { ALL_PLTU_TEXTS } from './data/pltuTexts';
import { ALL_PLTU_VOCAB } from './data/pltuVocabIndex';
import {
  AppView,
  HDayKey,
  MistakeItem,
  PltuVocabItem,
  QuizCategory,
  QuizQuestion,
  ReadingProgressItem,
  ReadingSrsRating,
  StudyStageKey,
  UserProgress,
} from './types/curriculum';
import {
  buildChapterQuiz,
  buildCustomVocabQuiz,
  buildGrammarQuiz,
  buildLampiranAQuiz,
  buildManagerQuiz,
  buildMistakesQuiz,
  buildNumbersQuiz,
  buildSafetyQuiz,
  buildSystemsQuiz,
  buildTonesQuiz,
  buildTrapsQuiz,
  buildVocabSrsQuiz,
  QuizBuildOptions,
} from './utils/quizBuilder';
import {
  applyXpAndStreak,
  getChapterMasteredItemTokens,
  loadProgress,
  recordQuizResult,
  resetProgressStorage,
  saveProgress,
  setRubricScore,
  toggleHDay,
  toggleStageDone,
  toggleWeekComplete,
} from './utils/storage';
import {
  applyReadingSrsRating,
  applyVocabSrsRating,
  isReadingDue,
  isVocabDue,
} from './utils/readingSrs';
import { getTodayIso, shuffle } from './utils/tone';
import { FlashcardDeck, FlashcardItem } from './components/FlashcardDeck';
import { GmailLoginMenu, SyncState } from './components/GmailLoginMenu';
import { LessonPlayer } from './components/LessonPlayer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProgressView } from './components/ProgressView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { FlashcardDeckKey, QuizHubView } from './components/QuizHubView';
import { ReadingPracticeView } from './components/ReadingPracticeView';
import { ReferenceLibraryView } from './components/ReferenceLibraryView';
import { Report60Modal } from './components/Report60Modal';

function progressWeight(p: UserProgress): number {
  const qmRubricCount = Object.keys(p.flashcardStrength).filter(
    (k) => k.startsWith('qm:') || k.startsWith('rubric:')
  ).length;
  return (
    p.xp * 10 +
    p.completedPathNodes.length +
    p.completedDays.length +
    Object.keys(p.readingProgress).length +
    Object.keys(p.vocabSrs).length +
    p.quizHistory.length +
    p.masteredVocab.length +
    qmRubricCount
  );
}

interface ActiveSession {
  sessionKey: string;
  title: string;
  subtitle?: string;
  category: QuizCategory;
  questions: QuizQuestion[];
  xpPerCorrect: number;
  bonusXp: number;
  chapterNumber?: number;
  quizOptions?: QuizBuildOptions;
  customVocab?: PltuVocabItem[];
}

interface ActiveFlashcards {
  title: string;
  cards: FlashcardItem[];
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof BookText }[] = [
  { id: 'bacaan', label: 'Teks', icon: BookText },
  { id: 'kuis', label: 'Latihan', icon: Dumbbell },
  { id: 'pustaka', label: 'Pustaka', icon: BookOpen },
  { id: 'progres', label: 'Progres', icon: BarChart3 },
];

export default function App() {
  const [view, setView] = useState<AppView>('bacaan');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [activeFlashcards, setActiveFlashcards] = useState<ActiveFlashcards | null>(null);
  const [showReport60, setShowReport60] = useState(false);
  const [selectedTextId, setSelectedTextId] = useState<string | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const hydratedUidRef = useRef<string | null>(null);
  const skipNextUploadRef = useRef(false);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
    saveProgress(progress);
  }, [progress]);

  // Firebase Auth & initial cloud sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        hydratedUidRef.current = null;
        setSyncState('idle');
        setLastSyncedAt(null);
        return;
      }

      if (hydratedUidRef.current === nextUser.uid) return;
      setSyncState('syncing');
      try {
        await syncUserPrivateProfile(nextUser);
        const cloud = await fetchCloudProgress(nextUser.uid);
        const local = progressRef.current;
        if (cloud && progressWeight(cloud) >= progressWeight(local)) {
          skipNextUploadRef.current = true;
          setProgress(cloud);
        } else {
          await saveCloudProgress(nextUser.uid, local);
        }
        hydratedUidRef.current = nextUser.uid;
        setSyncState('synced');
        setLastSyncedAt(new Date());
      } catch {
        setSyncState('error');
      }
    });
    return unsubscribe;
  }, []);

  // Debounced cloud write when signed in
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || hydratedUidRef.current !== uid) return;
    if (skipNextUploadRef.current) {
      skipNextUploadRef.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      setSyncState('syncing');
      try {
        await saveCloudProgress(uid, progressRef.current);
        setSyncState('synced');
        setLastSyncedAt(new Date());
      } catch {
        setSyncState('error');
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [progress, authReady, uid]);

  const handleManualSync = async () => {
    if (!user) return;
    setSyncState('syncing');
    try {
      await saveCloudProgress(user.uid, progressRef.current);
      setSyncState('synced');
      setLastSyncedAt(new Date());
    } catch {
      setSyncState('error');
    }
  };

  const todayIso = getTodayIso();

  const dueVocabHanzi = useMemo(
    () =>
      Object.entries(progress.vocabSrs)
        .filter(([, item]) => isVocabDue(item, todayIso))
        .map(([hanzi]) => hanzi),
    [progress.vocabSrs, todayIso]
  );

  const readingDueCount = useMemo(
    () =>
      ALL_PLTU_TEXTS.filter((t) =>
        isReadingDue(progress.readingProgress[t.id], todayIso)
      ).length,
    [progress.readingProgress, todayIso]
  );

  const handleToggleHidePinyin = () => {
    setProgress((prev) => ({ ...prev, hidePinyin: !prev.hidePinyin }));
  };

  const handleToggleHideIndo = () => {
    setProgress((prev) => ({ ...prev, hideIndo: !prev.hideIndo }));
  };

  const handleToggleHDay = (textId: string, day: HDayKey) => {
    setProgress((prev) => toggleHDay(prev, textId, day).updated);
  };

  const handleToggleStageDone = (textId: string, stage: StudyStageKey) => {
    setProgress((prev) => toggleStageDone(prev, textId, stage).updated);
  };

  const handleRateReading = (
    textId: string,
    rating: ReadingSrsRating,
    score: number,
    peekCount: number,
    meta?: { hidePinyin?: boolean; pinyinPeekCount?: number }
  ) => {
    setProgress((prev) => {
      const existing: ReadingProgressItem = prev.readingProgress[textId] ?? {
        read: true,
        noPinyin: false,
        review1d: false,
        review1w: false,
        review1m: false,
      };
      const { updated: updatedItem, xpEarned } = applyReadingSrsRating(
        existing,
        rating,
        score,
        peekCount,
        todayIso,
        meta
      );
      const withXp = applyXpAndStreak(prev, xpEarned, todayIso);
      return {
        ...withXp,
        readingProgress: {
          ...withXp.readingProgress,
          [textId]: updatedItem,
        },
      };
    });
  };

  const handleRateVocab = (hanzi: string, rating: ReadingSrsRating) => {
    setProgress((prev) => {
      const existing = prev.vocabSrs[hanzi];
      const { updated, xpEarned } = applyVocabSrsRating(existing, rating, todayIso);
      const masteredSet = new Set(prev.masteredVocab);
      if (rating === 'easy' || rating === 'good') {
        masteredSet.add(hanzi);
      } else if (rating === 'again') {
        masteredSet.delete(hanzi);
      }
      const withXp = applyXpAndStreak(prev, xpEarned, todayIso);
      return {
        ...withXp,
        masteredVocab: Array.from(masteredSet).slice(0, 2500),
        vocabSrs: {
          ...withXp.vocabSrs,
          [hanzi]: updated,
        },
      };
    });
  };

  const handleToggleWeekComplete = (week: number) => {
    setProgress((prev) => toggleWeekComplete(prev, week));
  };

  const handleSetRubricScore = (
    week: number,
    aspectId: string,
    score: number | null
  ) => {
    setProgress((prev) => setRubricScore(prev, week, aspectId, score));
  };

  const handleOpenText = (textId: string) => {
    setSelectedTextId(textId);
    setView('bacaan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDueReading = () => {
    const dueText = ALL_PLTU_TEXTS.find((t) =>
      isReadingDue(progress.readingProgress[t.id], todayIso)
    );
    setSelectedTextId(dueText?.id);
    setView('bacaan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = (
    category: QuizCategory,
    title: string,
    opts?: QuizBuildOptions
  ) => {
    const limit = typeof opts?.limit === 'number' ? opts.limit : 10;
    let questions: QuizQuestion[] = [];
    switch (category) {
      case 'tones':
        questions = buildTonesQuiz(limit, opts);
        break;
      case 'grammar':
        questions = buildGrammarQuiz(limit, opts);
        break;
      case 'numbers':
        questions = buildNumbersQuiz(limit, opts);
        break;
      case 'systems':
        questions = buildSystemsQuiz(limit, opts);
        break;
      case 'safety':
        questions = buildSafetyQuiz(limit, opts);
        break;
      case 'traps':
        questions = buildTrapsQuiz(limit, opts);
        break;
      case 'manager':
        questions = buildManagerQuiz(limit, opts);
        break;
      case 'lampiranA':
        questions = buildLampiranAQuiz(limit, opts);
        break;
      case 'vocab-srs':
        questions = buildVocabSrsQuiz(dueVocabHanzi, limit, opts);
        break;
      case 'mistakes':
        questions = buildMistakesQuiz(progress.mistakes, limit);
        break;
      default:
        questions = buildSystemsQuiz(limit, opts);
    }

    if (questions.length === 0) return;
    setActiveSession({
      sessionKey: `${category}-${Date.now()}`,
      title,
      category,
      questions,
      xpPerCorrect: 5,
      bonusXp: 15,
      quizOptions: opts,
    });
  };

  const handleStartChapterQuiz = (chapterNumber: number, opts?: QuizBuildOptions) => {
    const mergedOpts: QuizBuildOptions = {
      limit: opts?.limit ?? 10,
      mode: opts?.mode ?? 'zh2id',
      prioritizeUnmastered: opts?.prioritizeUnmastered ?? true,
      masteredTokens: opts?.masteredTokens ?? getChapterMasteredItemTokens(progress, chapterNumber),
    };
    const questions = buildChapterQuiz(chapterNumber, mergedOpts.limit ?? 10, mergedOpts);
    if (questions.length === 0) return;
    setActiveSession({
      sessionKey: `chapter-${chapterNumber}-${Date.now()}`,
      title: `Kuis Bab ${chapterNumber}`,
      category: 'chapter',
      questions,
      xpPerCorrect: 5,
      bonusXp: 15,
      chapterNumber,
      quizOptions: mergedOpts,
    });
  };

  const handleStartFilteredQuiz = (title: string, vocabList: PltuVocabItem[]) => {
    if (vocabList.length === 0) return;
    const questions = buildCustomVocabQuiz(vocabList, {
      limit: Math.min(20, Math.max(1, vocabList.length)),
      mode: 'zh2id',
    });
    if (questions.length === 0) return;
    setActiveSession({
      sessionKey: `custom-${Date.now()}`,
      title,
      category: 'vocab-srs',
      questions,
      xpPerCorrect: 5,
      bonusXp: 15,
      customVocab: vocabList,
    });
  };

  const handleStartFilteredFlashcards = (title: string, vocabList: PltuVocabItem[]) => {
    if (vocabList.length === 0) return;
    const cards: FlashcardItem[] = vocabList.map((v) => ({
      id: `gloss:${v.hanzi}`,
      vocabKey: v.hanzi,
      front: v.hanzi,
      pinyin: v.pinyin,
      meaning: v.indo,
      detail: `${v.category ?? 'Glosarium'}${v.chapter ? ` · Bab ${v.chapter}` : ''}`,
    }));
    setActiveFlashcards({ title, cards });
  };

  const handleQuizComplete = (result: {
    category: QuizCategory;
    title: string;
    correct: number;
    total: number;
    xpEarned: number;
    mistakes: Omit<MistakeItem, 'addedAt'>[];
    correctMetaKeys: string[];
    clearedMistakeIds: string[];
    correctMasteryKeys: string[];
  }) => {
    setProgress((prev) =>
      recordQuizResult(
        prev,
        {
          category: result.category,
          title: result.title,
          correct: result.correct,
          total: result.total,
          xpEarned: result.xpEarned,
        },
        result.mistakes,
        result.correctMetaKeys,
        result.clearedMistakeIds,
        todayIso,
        result.correctMasteryKeys
      )
    );
  };

  const handleStartFlashcards = (deckKey: FlashcardDeckKey) => {
    if (deckKey === 'core') {
      const cards: FlashcardItem[] = shuffle(ALL_PLTU_VOCAB)
        .slice(0, 40)
        .map((v) => ({
          id: `core:${v.hanzi}`,
          front: v.hanzi,
          pinyin: v.pinyin,
          meaning: v.indo,
          detail: `${v.category} · Bab ${v.chapter}`,
        }));
      setActiveFlashcards({ title: 'Kartu Kilat: Istilah Inti PLTU', cards });
      return;
    }
    if (deckKey === 'lampiranA') {
      const cards: FlashcardItem[] = LAMPIRAN_A.map((a) => ({
        id: `lampa:${a.id}`,
        front: a.hanzi,
        pinyin: a.pinyin,
        meaning: a.indo,
        detail: `Lampiran A · ${a.id}`,
      }));
      setActiveFlashcards({ title: 'Lampiran A: 30 Kalimat Rapat Harian', cards });
      return;
    }
    if (deckKey === 'manager') {
      const cards: FlashcardItem[] = MANAGER_WORDS.map((m) => ({
        id: `mgr:${m.hanzi}`,
        front: m.hanzi,
        pinyin: m.pinyin,
        meaning: m.indo,
        detail: 'Bab 13.3 · Kosakata Bahasa Manajer',
      }));
      setActiveFlashcards({ title: 'Kartu Kilat: Bahasa Manajer', cards });
      return;
    }
    const cards: FlashcardItem[] = [
      ...EMERGENCY_PHRASES.map((e) => ({
        id: `emer:${e.hanzi}`,
        front: e.hanzi,
        pinyin: e.pinyin,
        meaning: e.indo,
        detail: 'Bab 10.5 · Frasa Darurat',
      })),
      ...APD_VOCAB.map((a) => ({
        id: `apd:${a.hanzi}`,
        front: a.hanzi,
        pinyin: a.pinyin,
        meaning: a.indo,
        detail: 'Bab 10.5 · APD & K3',
      })),
    ];
    setActiveFlashcards({ title: 'Kartu Kilat: APD & Frasa Darurat', cards });
  };

  const handleRateFlashcard = (cardId: string, strength: 'strong' | 'review') => {
    setProgress((prev) => ({
      ...prev,
      flashcardStrength: {
        ...prev.flashcardStrength,
        [cardId]: strength,
      },
    }));
  };

  const handleSaveReport60 = (meaning: number, sound: number, total: number) => {
    setProgress((prev) => {
      const actualTotal = Math.min(10, Math.max(0, total || meaning + sound));
      const isBetter = !prev.bestDecodeScore || actualTotal > prev.bestDecodeScore.total;
      const withXp = applyXpAndStreak(prev, 25, todayIso);
      return {
        ...withXp,
        bestDecodeScore: isBetter
          ? { meaning, sound, total: actualTotal }
          : prev.bestDecodeScore,
      };
    });
  };

  const handleResetProgress = () => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
  };

  const handleImportProgress = (imported: UserProgress) => {
    setProgress(imported);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setView('bacaan')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-700 text-white font-hanzi font-bold text-lg flex items-center justify-center shadow-xs">
              电
            </div>
            <div className="text-left leading-tight">
              <div className="text-sm sm:text-base font-extrabold text-slate-900 font-display tracking-tight flex items-center gap-1.5">
                <span className="font-hanzi">电厂汉语</span>
                <span className="hidden sm:inline text-slate-300 font-normal">·</span>
                <span className="hidden sm:inline text-xs font-bold text-teal-700">Mandarin PLTU</span>
              </div>
              <div className="text-[10px] font-medium text-slate-500 hidden sm:block">
                95 Teks Laporan · 62 Subsistem
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleHidePinyin}
              title={progress.hidePinyin ? 'Tampilkan Pinyin' : 'Tutup Pinyin'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                progress.hidePinyin
                  ? 'bg-teal-50 border-teal-300 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {progress.hidePinyin ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {progress.hidePinyin ? 'Pinyin Tutup' : 'Tutup Pinyin'}
              </span>
            </button>
            <PWAInstallButton />
            <GmailLoginMenu
              user={user}
              authReady={authReady}
              syncState={syncState}
              lastSyncedAt={lastSyncedAt}
              onManualSync={handleManualSync}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-10">
        {view === 'bacaan' && (
          <ReadingPracticeView
            progress={progress}
            selectedTextId={selectedTextId}
            onSelectText={setSelectedTextId}
            onToggleHidePinyin={handleToggleHidePinyin}
            onToggleHideIndo={handleToggleHideIndo}
            onToggleHDay={handleToggleHDay}
            onToggleStageDone={handleToggleStageDone}
            onRateReading={handleRateReading}
            onRateVocab={handleRateVocab}
          />
        )}

        {view === 'kuis' && (
          <QuizHubView
            progress={progress}
            vocabDueCount={dueVocabHanzi.length}
            readingDueCount={readingDueCount}
            onStartQuiz={handleStartQuiz}
            onStartChapterQuiz={handleStartChapterQuiz}
            onStartFlashcards={handleStartFlashcards}
            onOpenReport60={() => setShowReport60(true)}
            onOpenDueReading={handleOpenDueReading}
          />
        )}

        {view === 'pustaka' && (
          <ReferenceLibraryView
            progress={progress}
            hidePinyin={progress.hidePinyin}
            hideIndo={progress.hideIndo}
            onToggleHidePinyin={handleToggleHidePinyin}
            onToggleHideIndo={handleToggleHideIndo}
            onRateVocab={handleRateVocab}
            onToggleWeekComplete={handleToggleWeekComplete}
            onSetRubricScore={handleSetRubricScore}
            onOpenText={handleOpenText}
            onStartFilteredQuiz={handleStartFilteredQuiz}
            onStartFilteredFlashcards={handleStartFilteredFlashcards}
          />
        )}

        {view === 'progres' && (
          <ProgressView
            progress={progress}
            onOpenText={handleOpenText}
            onStartChapterQuiz={handleStartChapterQuiz}
            onOpenReport60={() => setShowReport60(true)}
            onResetProgress={handleResetProgress}
            onImportProgress={handleImportProgress}
          />
        )}
      </main>

      {/* Footer (desktop) */}
      <footer className="hidden md:block border-t border-slate-200/80 bg-white/60 py-5">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium">
            电厂汉语 · Bahasa Mandarin untuk Power Plant (PLTU)
          </span>
          <span>95 Teks Laporan · 62 Subsistem · Siklus 6 Tahap &amp; SRS Otomatis</span>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-colors cursor-pointer ${
                active ? 'text-teal-700 bg-teal-50/70' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {activeSession && (
        <LessonPlayer
          key={activeSession.sessionKey}
          title={activeSession.title}
          subtitle={activeSession.subtitle}
          category={activeSession.category}
          questions={activeSession.questions}
          xpPerCorrect={activeSession.xpPerCorrect}
          bonusXp={activeSession.bonusXp}
          hidePinyin={progress.hidePinyin}
          onToggleHidePinyin={handleToggleHidePinyin}
          onClose={() => setActiveSession(null)}
          onRetry={() => {
            if (activeSession.chapterNumber !== undefined) {
              handleStartChapterQuiz(activeSession.chapterNumber, activeSession.quizOptions);
            } else if (activeSession.customVocab) {
              handleStartFilteredQuiz(activeSession.title, activeSession.customVocab);
            } else {
              handleStartQuiz(
                activeSession.category,
                activeSession.title,
                activeSession.quizOptions
              );
            }
          }}
          onComplete={handleQuizComplete}
        />
      )}

      {activeFlashcards && (
        <FlashcardDeck
          title={activeFlashcards.title}
          cards={activeFlashcards.cards}
          hidePinyin={progress.hidePinyin}
          onClose={() => setActiveFlashcards(null)}
          onRateCard={handleRateFlashcard}
          onRateSrs={handleRateVocab}
        />
      )}

      {showReport60 && (
        <Report60Modal
          bestScore={progress.bestDecodeScore}
          onClose={() => setShowReport60(false)}
          onSaveScore={handleSaveReport60}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
