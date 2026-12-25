import { PLTU_CHAPTERS } from '../data/pltuChapters';
import {
  APD_VOCAB,
  CONFUSED_PAIRS,
  EMERGENCY_PHRASES,
  LAMPIRAN_A,
  LAMPIRAN_B,
  LAMPIRAN_C,
  MANAGER_WORDS,
  NUMBER_EXAMPLES,
  PARAMETER_EXAMPLES,
  PLTU_UNITS,
  TONE_SANDHI_ITEMS,
  TRANSLATION_TRAPS,
} from '../data/pltuReference';
import { getTextsByChapter } from '../data/pltuTexts';
import { ALL_PLTU_VOCAB } from '../data/pltuVocabIndex';
import { MistakeItem, PltuVocabItem, QuizCategory, QuizMode, QuizQuestion } from '../types/curriculum';

export interface QuizBuildOptions {
  limit?: number | 'all';
  prioritizeUnmastered?: boolean;
  masteredTokens?: Set<string>;
  mode?: QuizMode;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeChoices(correct: string, pool: string[], count = 4): string[] {
  const uniqueDistractors = Array.from(new Set(pool.filter((p) => p && p !== correct)));
  const picked = shuffle(uniqueDistractors).slice(0, Math.max(0, count - 1));
  return shuffle([correct, ...picked]);
}

function makeId(prefix: string, idx: number): string {
  return `${prefix}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

function applyPrioritizeAndLimit(
  questions: QuizQuestion[],
  opts?: QuizBuildOptions,
  defaultLimit = 10
): QuizQuestion[] {
  const mastered = opts?.masteredTokens;
  const prioritize = Boolean(opts?.prioritizeUnmastered && mastered && mastered.size > 0);
  const limit = opts?.limit ?? defaultLimit;

  let ordered: QuizQuestion[];
  if (prioritize && mastered) {
    const unmastered: QuizQuestion[] = [];
    const done: QuizQuestion[] = [];
    for (const q of shuffle(questions)) {
      const token = q.masteryKey ? q.masteryKey.split(':').slice(1).join(':') : '';
      if (token && mastered.has(token)) {
        done.push(q);
      } else {
        unmastered.push(q);
      }
    }
    if (limit === 'all') {
      ordered = unmastered.length > 0 ? unmastered : done;
    } else {
      ordered = [...unmastered, ...done];
    }
  } else {
    ordered = shuffle(questions);
  }

  if (limit === 'all') {
    return ordered.slice(0, 60);
  }
  return ordered.slice(0, Math.max(1, limit));
}

function applyQuestionMode(
  q: QuizQuestion,
  mode: QuizMode,
  hanziPool: string[],
  indoPool: string[]
): QuizQuestion {
  if (mode === 'zh2id' || !q.hanzi) {
    return { ...q, quizMode: 'zh2id', audioText: q.hanzi };
  }
  if (mode === 'listen') {
    return {
      ...q,
      quizMode: 'listen',
      audioText: q.hanzi,
      prompt: 'Dengarkan audio Mandarin berikut, lalu pilih arti yang tepat:',
    };
  }
  // id2zh
  const correctHanzi = q.hanzi;
  const indoMeaning = q.correctAnswer;
  const safePool = hanziPool.length >= 4 ? hanziPool : indoPool;
  return {
    ...q,
    quizMode: 'id2zh',
    audioText: correctHanzi,
    prompt: 'Pilih bentuk Mandarin (Hanzi) yang tepat untuk arti berikut:',
    subPrompt: indoMeaning,
    hanzi: undefined,
    hanziPinyin: undefined,
    choices: makeChoices(correctHanzi, safePool),
    correctAnswer: correctHanzi,
  };
}

/** Quiz Nada, Pasangan Mirip & Perubahan Nada (Bab 1) */
export function buildTonesQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const allMeanings = ALL_PLTU_VOCAB.map((v) => v.indo);

  CONFUSED_PAIRS.forEach((pair, idx) => {
    questions.push({
      id: makeId('tone-pair', idx),
      category: 'tones',
      prompt: `Apa arti istilah "${pair.aZh}" (${pair.aPy})?`,
      subPrompt: `Jangan tertukar dengan ${pair.bZh} (${pair.bPy})`,
      hanzi: pair.aZh,
      hanziPinyin: pair.aPy,
      audioText: pair.aZh,
      choices: makeChoices(pair.aId, [pair.bId, ...allMeanings]),
      correctAnswer: pair.aId,
      explanation: `${pair.aZh} (${pair.aPy}) = ${pair.aId}, sedangkan ${pair.bZh} (${pair.bPy}) = ${pair.bId}. ${pair.note}.`,
      masteryKey: `1:p${idx}`,
    });
  });

  TONE_SANDHI_ITEMS.forEach((item, idx) => {
    const distractors = [
      item.rawPy,
      item.spokenPy.replace(/ú/g, 'ù').replace(/í/g, 'ì'),
      item.spokenPy.replace(/á/g, 'ǎ'),
      'bù dào',
      'yī hào',
      'guǎn lǐ',
    ];
    const cleanPool = distractors.filter((d) => d !== item.spokenPy);
    questions.push({
      id: makeId('sandhi', idx),
      category: 'tones',
      prompt: `Bagaimana pelafalan nada yang benar (tone sandhi) untuk "${item.hanzi}"?`,
      subPrompt: `Arti: ${item.indo}`,
      hanzi: item.hanzi,
      audioText: item.hanzi,
      choices: makeChoices(item.spokenPy, cleanPool),
      correctAnswer: item.spokenPy,
      explanation: `${item.hanzi} (${item.indo}) diucapkan "${item.spokenPy}". Aturan: ${item.rule}.`,
      masteryKey: `1:t${idx}`,
    });
  });

  return applyPrioritizeAndLimit(questions, opts, limit);
}

export interface ChapterQuizPoolStats {
  total: number;
  breakdown: string;
  primaryCount: number;
  secondaryCount: number;
  primaryLabel: string;
  secondaryLabel: string;
}

function getChapterVocabList(chapterNumber: number) {
  return ALL_PLTU_VOCAB.filter((v) => v.chapter === chapterNumber);
}

function getChapterSentenceList(chapterNumber: number) {
  const texts = getTextsByChapter(chapterNumber);
  return texts.flatMap((t) =>
    t.sentences.map((s, sIdx) => ({ textCode: t.code, sIdx, ...s }))
  );
}

/** Deterministic pool stats for per-chapter quick quizzes (Bab 1–14) */
export function getChapterQuizPoolStats(chapterNumber: number): ChapterQuizPoolStats {
  if (chapterNumber === 1) {
    return {
      total: CONFUSED_PAIRS.length + TONE_SANDHI_ITEMS.length,
      breakdown: `${CONFUSED_PAIRS.length} pasangan nada · ${TONE_SANDHI_ITEMS.length} tone sandhi`,
      primaryCount: CONFUSED_PAIRS.length,
      secondaryCount: TONE_SANDHI_ITEMS.length,
      primaryLabel: 'pasangan nada',
      secondaryLabel: 'tone sandhi',
    };
  }
  if (chapterNumber === 2) {
    return {
      total: LAMPIRAN_C.length + LAMPIRAN_B.length,
      breakdown: `${LAMPIRAN_C.length} pola · ${LAMPIRAN_B.length} koreksi`,
      primaryCount: LAMPIRAN_C.length,
      secondaryCount: LAMPIRAN_B.length,
      primaryLabel: 'pola',
      secondaryLabel: 'koreksi',
    };
  }
  if (chapterNumber === 3) {
    const angkaCount = NUMBER_EXAMPLES.length + PARAMETER_EXAMPLES.length;
    return {
      total: PLTU_UNITS.length + angkaCount,
      breakdown: `${PLTU_UNITS.length} satuan · ${NUMBER_EXAMPLES.length} angka · ${PARAMETER_EXAMPLES.length} parameter`,
      primaryCount: PLTU_UNITS.length,
      secondaryCount: angkaCount,
      primaryLabel: 'satuan',
      secondaryLabel: 'angka & parameter',
    };
  }
  if (chapterNumber === 13) {
    return {
      total: MANAGER_WORDS.length + TRANSLATION_TRAPS.length,
      breakdown: `${MANAGER_WORDS.length} kata manajer · ${TRANSLATION_TRAPS.length} jebakan terjemahan`,
      primaryCount: MANAGER_WORDS.length,
      secondaryCount: TRANSLATION_TRAPS.length,
      primaryLabel: 'kata manajer',
      secondaryLabel: 'jebakan terjemahan',
    };
  }
  const vocabCount = getChapterVocabList(chapterNumber).length;
  const sentenceCount = getChapterSentenceList(chapterNumber).length;
  return {
    total: vocabCount + sentenceCount,
    breakdown:
      vocabCount > 0
        ? `${vocabCount} kata · ${sentenceCount} kalimat`
        : `${sentenceCount} kalimat Teks Master`,
    primaryCount: vocabCount,
    secondaryCount: sentenceCount,
    primaryLabel: 'kata',
    secondaryLabel: 'kalimat',
  };
}

/** Deterministic item tokens matching masteryKey assigned by quiz builders */
export function getChapterQuizMasteryTokens(chapterNumber: number): string[] {
  if (chapterNumber === 1) {
    return [
      ...CONFUSED_PAIRS.map((_, idx) => `p${idx}`),
      ...TONE_SANDHI_ITEMS.map((_, idx) => `t${idx}`),
    ];
  }
  if (chapterNumber === 2) {
    return [
      ...LAMPIRAN_C.map((_, idx) => `c${idx}`),
      ...LAMPIRAN_B.map((_, idx) => `b${idx}`),
    ];
  }
  if (chapterNumber === 3) {
    return [
      ...PLTU_UNITS.map((_, idx) => `u${idx}`),
      ...NUMBER_EXAMPLES.map((_, idx) => `n${idx}`),
      ...PARAMETER_EXAMPLES.map((_, idx) => `p${idx}`),
    ];
  }
  if (chapterNumber === 13) {
    return [
      ...MANAGER_WORDS.map((_, idx) => `m${idx}`),
      ...TRANSLATION_TRAPS.map((_, idx) => `x${idx}`),
    ];
  }
  const vocabTokens = getChapterVocabList(chapterNumber).map((_, idx) => `v${idx}`);
  const sentenceTokens = getChapterSentenceList(chapterNumber).map(
    (s) => `s${s.textCode}_${s.sIdx}`
  );
  return [...vocabTokens, ...sentenceTokens];
}

/** Quiz Pola Kalimat Rapat & Tata Bahasa Laporan (Bab 2 & Lampiran C) */
export function buildGrammarQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const funcPool = LAMPIRAN_C.map((c) => c.func);
  const questions: QuizQuestion[] = LAMPIRAN_C.map((item, idx) => ({
    id: makeId('gram', idx),
    category: 'grammar',
    prompt: 'Pola kalimat laporan berikut digunakan untuk menyatakan apa?',
    hanzi: item.pattern,
    audioText: item.pattern.replace(/\.\.\.|……/g, ' '),
    choices: makeChoices(item.func, funcPool),
    correctAnswer: item.func,
    explanation: `Pola "${item.pattern}" dipakai untuk: ${item.func}.`,
    masteryKey: `2:c${idx}`,
  }));

  const correctPool = LAMPIRAN_B.map((b) => b.correct);
  LAMPIRAN_B.forEach((b, idx) => {
    questions.push({
      id: makeId('mist-b', idx),
      category: 'grammar',
      prompt: `Kalimat berikut keliru: "${b.wrong}". Mana perbaikan yang benar?`,
      subPrompt: 'Lampiran B — Kesalahan Umum Pembelajar Indonesia',
      choices: makeChoices(b.correct, [b.wrong, ...correctPool]),
      correctAnswer: b.correct,
      explanation: `${b.correct} (${b.correctPinyin}). Catatan: ${b.note}.`,
      masteryKey: `2:b${idx}`,
    });
  });

  return applyPrioritizeAndLimit(questions, opts, limit);
}

/** Quiz Angka, Parameter & Satuan Teknis (Bab 3) */
export function buildNumbersQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const unitMeanings = PLTU_UNITS.map((u) => u.indo);

  PLTU_UNITS.forEach((u, idx) => {
    questions.push({
      id: makeId('unit', idx),
      category: 'numbers',
      prompt: 'Apa satuan teknis dari istilah Mandarin ini?',
      hanzi: u.hanzi,
      hanziPinyin: u.pinyin,
      audioText: u.hanzi,
      choices: makeChoices(u.indo, unitMeanings),
      correctAnswer: u.indo,
      explanation: `${u.hanzi} (${u.pinyin}) berarti ${u.indo}.`,
      masteryKey: `3:u${idx}`,
    });
  });

  const numValues = NUMBER_EXAMPLES.map((n) => n.num);
  NUMBER_EXAMPLES.forEach((n, idx) => {
    questions.push({
      id: makeId('num', idx),
      category: 'numbers',
      prompt: 'Berapa nilai angka dari bacaan Mandarin berikut?',
      hanzi: n.hanzi,
      hanziPinyin: n.pinyin,
      audioText: n.hanzi,
      choices: makeChoices(n.num, numValues),
      correctAnswer: n.num,
      explanation: `${n.hanzi} (${n.pinyin}) = ${n.num}. Ingat: jumlah di depan satuan memakai 两, nomor unit/desimal memakai 二.`,
      masteryKey: `3:n${idx}`,
    });
  });

  const paramValues = PARAMETER_EXAMPLES.map((p) => p.value);
  PARAMETER_EXAMPLES.forEach((p, idx) => {
    questions.push({
      id: makeId('param', idx),
      category: 'numbers',
      prompt: 'Parameter operasi manakah yang dimaksud?',
      hanzi: p.hanzi,
      hanziPinyin: p.pinyin,
      audioText: p.hanzi,
      choices: makeChoices(p.value, paramValues),
      correctAnswer: p.value,
      explanation: `${p.value} dibaca ${p.hanzi} (${p.pinyin}).`,
      masteryKey: `3:p${idx}`,
    });
  });

  const mode = opts?.mode ?? 'zh2id';
  const built = applyPrioritizeAndLimit(questions, opts, limit);
  if (mode === 'listen') {
    return built.map((q) => applyQuestionMode(q, 'listen', [], []));
  }
  return built;
}

/** Quiz Sistem PLTU lintas Bab 4–9, 11, 12 */
export function buildSystemsQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const chapterIndexMap = new Map<number, Map<string, number>>();
  for (let ch = 4; ch <= 12; ch++) {
    if (ch === 10) continue;
    const map = new Map<string, number>();
    getChapterVocabList(ch).forEach((v, idx) => map.set(v.hanzi, idx));
    chapterIndexMap.set(ch, map);
  }

  const poolVocab = ALL_PLTU_VOCAB.filter(
    (v) => v.chapter >= 4 && v.chapter <= 12 && v.chapter !== 10
  );
  const meanings = poolVocab.map((v) => v.indo);
  const hanziPool = poolVocab.map((v) => v.hanzi);
  const questions: QuizQuestion[] = poolVocab.map((v, idx) => {
    const localIdx = chapterIndexMap.get(v.chapter)?.get(v.hanzi);
    return {
      id: makeId('sys', idx),
      category: 'systems',
      prompt: `Apa arti istilah teknis Bab ${v.chapter} berikut?`,
      subPrompt: v.category,
      hanzi: v.hanzi,
      hanziPinyin: v.pinyin,
      audioText: v.hanzi,
      choices: makeChoices(v.indo, meanings),
      correctAnswer: v.indo,
      explanation: `${v.hanzi} (${v.pinyin}) = ${v.indo} (${v.category}).`,
      masteryKey: localIdx !== undefined ? `${v.chapter}:v${localIdx}` : undefined,
    };
  });

  const mode = opts?.mode ?? 'zh2id';
  return applyPrioritizeAndLimit(questions, opts, limit).map((q) =>
    applyQuestionMode(q, mode, hanziPool, meanings)
  );
}

/** Quiz K3, APD, LOTO & Frasa Darurat (Bab 8.3 & Bab 10) */
export function buildSafetyQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const apdPool = APD_VOCAB.map((a) => a.indo);
  const emerPool = EMERGENCY_PHRASES.map((e) => e.indo);
  const ch10VocabMap = new Map<string, number>();
  getChapterVocabList(10).forEach((v, idx) => ch10VocabMap.set(v.hanzi, idx));

  EMERGENCY_PHRASES.forEach((e, idx) => {
    const localIdx = ch10VocabMap.get(e.hanzi);
    questions.push({
      id: makeId('emer', idx),
      category: 'safety',
      prompt: 'Apa arti seruan / frasa darurat ini?',
      subPrompt: 'Bab 10 — Situasi Darurat',
      hanzi: e.hanzi,
      hanziPinyin: e.pinyin,
      audioText: e.hanzi,
      choices: makeChoices(e.indo, emerPool),
      correctAnswer: e.indo,
      explanation: `${e.hanzi} (${e.pinyin}) = "${e.indo}". Ucapkan pendek, keras, dan tegas saat darurat.`,
      masteryKey: localIdx !== undefined ? `10:v${localIdx}` : `10:e${idx}`,
    });
  });

  APD_VOCAB.forEach((a, idx) => {
    const localIdx = ch10VocabMap.get(a.hanzi);
    questions.push({
      id: makeId('apd', idx),
      category: 'safety',
      prompt: 'Apa arti istilah K3 / APD berikut?',
      subPrompt: 'Bab 10 — Keselamatan Kerja',
      hanzi: a.hanzi,
      hanziPinyin: a.pinyin,
      audioText: a.hanzi,
      choices: makeChoices(a.indo, apdPool),
      correctAnswer: a.indo,
      explanation: `${a.hanzi} (${a.pinyin}) = ${a.indo}.`,
      masteryKey: localIdx !== undefined ? `10:v${localIdx}` : `10:a${idx}`,
    });
  });

  const mode = opts?.mode ?? 'zh2id';
  const allHanzi = [...EMERGENCY_PHRASES.map((e) => e.hanzi), ...APD_VOCAB.map((a) => a.hanzi)];
  const allIndo = [...emerPool, ...apdPool];
  return applyPrioritizeAndLimit(questions, opts, limit).map((q) =>
    applyQuestionMode(q, mode, allHanzi, allIndo)
  );
}

/** Quiz Jebakan Terjemahan (Bab 13) */
export function buildTrapsQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const allCorrect = TRANSLATION_TRAPS.map((t) => t.correct);
  const questions: QuizQuestion[] = TRANSLATION_TRAPS.map((t, idx) => ({
    id: makeId('trap', idx),
    category: 'traps',
    prompt: `Hati-hati jebakan terjemahan! Apa makna yang benar dari "${t.hanzi}" di pabrik?`,
    subPrompt: `Bukan sekadar ${t.wrong}`,
    hanzi: t.hanzi,
    hanziPinyin: t.pinyin,
    audioText: t.hanzi,
    choices: makeChoices(t.correct, [t.wrong, ...allCorrect]),
    correctAnswer: t.correct,
    explanation: `Di lingkungan PLTU, ${t.hanzi} (${t.pinyin}) berarti "${t.correct}", bukan ${t.wrong}.`,
    masteryKey: `13:x${idx}`,
  }));
  return applyPrioritizeAndLimit(questions, opts, limit);
}

/** Quiz Bahasa Manajer (Bab 13.3) */
export function buildManagerQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const pool = MANAGER_WORDS.map((m) => m.indo);
  const hanziPool = MANAGER_WORDS.map((m) => m.hanzi);
  const questions: QuizQuestion[] = MANAGER_WORDS.map((m, idx) => ({
    id: makeId('mgr', idx),
    category: 'manager',
    prompt: 'Apa maksud tersirat arahan manajer berikut?',
    subPrompt: 'Bab 13.3 — Kosakata Bahasa Manajer',
    hanzi: m.hanzi,
    hanziPinyin: m.pinyin,
    audioText: m.hanzi,
    choices: makeChoices(m.indo, pool),
    correctAnswer: m.indo,
    explanation: `${m.hanzi} (${m.pinyin}) = ${m.indo}.`,
    masteryKey: `13:m${idx}`,
  }));
  const mode = opts?.mode ?? 'zh2id';
  return applyPrioritizeAndLimit(questions, opts, limit).map((q) =>
    applyQuestionMode(q, mode, hanziPool, pool)
  );
}

/** Quiz Lampiran A — 30 Kalimat Paling Sering di Rapat Harian */
export function buildLampiranAQuiz(limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const pool = LAMPIRAN_A.map((l) => l.indo);
  const hanziPool = LAMPIRAN_A.map((l) => l.hanzi);
  const questions: QuizQuestion[] = LAMPIRAN_A.map((l, idx) => ({
    id: makeId('lampa', idx),
    category: 'lampiranA',
    prompt: 'Apa arti kalimat rapat harian berikut?',
    subPrompt: `Lampiran A · ${l.id}`,
    hanzi: l.hanzi,
    hanziPinyin: l.pinyin,
    audioText: l.hanzi,
    choices: makeChoices(l.indo, pool),
    correctAnswer: l.indo,
    explanation: `${l.id}: ${l.hanzi} (${l.pinyin}) = "${l.indo}".`,
    masteryKey: `2:la${idx}`,
  }));
  const mode = opts?.mode ?? 'zh2id';
  return applyPrioritizeAndLimit(questions, opts, limit).map((q) =>
    applyQuestionMode(q, mode, hanziPool, pool)
  );
}

/** Quiz Kosakata per Bab tertentu (mendukung Bab 1–14, mode, limit, & prioritas belum dikuasai) */
export function buildChapterQuiz(
  chapterNumber: number,
  limit: number | 'all' = 10,
  opts?: QuizBuildOptions
): QuizQuestion[] {
  const mergedOpts: QuizBuildOptions = {
    ...opts,
    limit: opts?.limit ?? limit,
  };
  const numericLimit = typeof limit === 'number' ? limit : 60;
  const chapter = PLTU_CHAPTERS.find((c) => c.number === chapterNumber);
  const mode = mergedOpts.mode ?? 'zh2id';

  if (chapterNumber === 1) {
    return buildTonesQuiz(numericLimit, mergedOpts).map((q) => ({
      ...q,
      category: 'chapter',
      metaKey: 'ch-1',
    }));
  }
  if (chapterNumber === 2) {
    return buildGrammarQuiz(numericLimit, mergedOpts).map((q) => ({
      ...q,
      category: 'chapter',
      metaKey: 'ch-2',
    }));
  }
  if (chapterNumber === 3) {
    return buildNumbersQuiz(numericLimit, mergedOpts).map((q) => ({
      ...q,
      category: 'chapter',
      metaKey: 'ch-3',
    }));
  }
  if (chapterNumber === 13) {
    const mgrQs = buildManagerQuiz(MANAGER_WORDS.length, { ...mergedOpts, limit: 'all', mode: 'zh2id' });
    const trapQs = buildTrapsQuiz(TRANSLATION_TRAPS.length, { ...mergedOpts, limit: 'all', mode: 'zh2id' });
    const combined = [...mgrQs, ...trapQs].map((q) => ({
      ...q,
      category: 'chapter' as QuizCategory,
      metaKey: 'ch-13',
    }));
    const hanziPool = [...MANAGER_WORDS.map((m) => m.hanzi), ...TRANSLATION_TRAPS.map((t) => t.hanzi)];
    const indoPool = [...MANAGER_WORDS.map((m) => m.indo), ...TRANSLATION_TRAPS.map((t) => t.correct)];
    return applyPrioritizeAndLimit(combined, mergedOpts, numericLimit).map((q) =>
      mode === 'id2zh' && q.masteryKey?.startsWith('13:x')
        ? q
        : applyQuestionMode(q, mode, hanziPool, indoPool)
    );
  }

  const chapterVocab = getChapterVocabList(chapterNumber).map((v, idx) => ({ v, idx }));
  const allMeanings = ALL_PLTU_VOCAB.map((v) => v.indo);
  const vocabHanziPool = chapterVocab.length >= 4
    ? chapterVocab.map(({ v }) => v.hanzi)
    : ALL_PLTU_VOCAB.map((v) => v.hanzi);

  const sentencePool = getChapterSentenceList(chapterNumber);
  const indoPool = sentencePool.map((s) => s.indo);
  const sentenceHanziPool = sentencePool.map((s) => s.hanzi);

  const vocabQuestions: QuizQuestion[] = chapterVocab.map(({ v, idx }, qIdx) => {
    const base: QuizQuestion = {
      id: makeId(`ch${chapterNumber}-v`, qIdx),
      category: 'chapter',
      prompt: `Apa arti istilah dari ${chapter ? chapter.code : `Bab ${chapterNumber}`} ini?`,
      subPrompt: v.category,
      hanzi: v.hanzi,
      hanziPinyin: v.pinyin,
      audioText: v.hanzi,
      choices: makeChoices(v.indo, allMeanings),
      correctAnswer: v.indo,
      explanation: `${v.hanzi} (${v.pinyin}) = ${v.indo}.`,
      metaKey: `ch-${chapterNumber}`,
      masteryKey: `${chapterNumber}:v${idx}`,
    };
    return applyQuestionMode(base, mode, vocabHanziPool, allMeanings);
  });

  const sentenceQuestions: QuizQuestion[] = sentencePool.map((s, qIdx) => {
    const base: QuizQuestion = {
      id: makeId(`ch${chapterNumber}-s`, qIdx),
      category: 'chapter',
      prompt: `Pilih terjemahan paling tepat untuk kalimat dari Teks ${s.textCode}:`,
      hanzi: s.hanzi,
      hanziPinyin: s.pinyin,
      audioText: s.hanzi,
      choices: makeChoices(s.indo, [...indoPool, ...LAMPIRAN_A.map((a) => a.indo)]),
      correctAnswer: s.indo,
      explanation: `${s.hanzi} (${s.pinyin}) = "${s.indo}".`,
      metaKey: `ch-${chapterNumber}`,
      masteryKey: `${chapterNumber}:s${s.textCode}_${s.sIdx}`,
    };
    return applyQuestionMode(
      base,
      mode,
      sentenceHanziPool.length >= 4 ? sentenceHanziPool : [...sentenceHanziPool, ...LAMPIRAN_A.map((a) => a.hanzi)],
      indoPool
    );
  });

  const allQuestions = [...vocabQuestions, ...sentenceQuestions];
  return applyPrioritizeAndLimit(allQuestions, mergedOpts, numericLimit);
}

/** Custom quiz launched directly from filtered Glosarium vocab items */
export function buildCustomVocabQuiz(
  vocabList: PltuVocabItem[],
  opts?: QuizBuildOptions
): QuizQuestion[] {
  const mode = opts?.mode ?? 'zh2id';
  const allMeanings = ALL_PLTU_VOCAB.map((v) => v.indo);
  const hanziPool = vocabList.length >= 4
    ? vocabList.map((v) => v.hanzi)
    : ALL_PLTU_VOCAB.map((v) => v.hanzi);

  const chapterIndexMap = new Map<number, Map<string, number>>();
  const getLocalIdx = (ch: number | undefined, hanzi: string) => {
    if (!ch || ch < 1 || ch > 14) return undefined;
    let map = chapterIndexMap.get(ch);
    if (!map) {
      map = new Map<string, number>();
      getChapterVocabList(ch).forEach((v, idx) => map!.set(v.hanzi, idx));
      chapterIndexMap.set(ch, map);
    }
    return map.get(hanzi);
  };

  const questions: QuizQuestion[] = vocabList.map((v, idx) => {
    const localIdx = getLocalIdx(v.chapter, v.hanzi);
    const base: QuizQuestion = {
      id: makeId('cust', idx),
      category: 'vocab-srs',
      prompt: 'Apa arti istilah teknis dari filter Glosarium ini?',
      subPrompt: v.category || (v.chapter ? `Bab ${v.chapter}` : 'Glosarium'),
      hanzi: v.hanzi,
      hanziPinyin: v.pinyin,
      audioText: v.hanzi,
      choices: makeChoices(v.indo, allMeanings),
      correctAnswer: v.indo,
      explanation: `${v.hanzi} (${v.pinyin}) = ${v.indo}.`,
      masteryKey: localIdx !== undefined && v.chapter ? `${v.chapter}:v${localIdx}` : undefined,
    };
    return applyQuestionMode(base, mode, hanziPool, allMeanings);
  });

  return applyPrioritizeAndLimit(questions, opts, Math.min(20, Math.max(1, vocabList.length)));
}

/** Review SRS untuk kata teknis yang sudah dinilai */
export function buildVocabSrsQuiz(hanziList: string[], limit = 10, opts?: QuizBuildOptions): QuizQuestion[] {
  const mode = opts?.mode ?? 'zh2id';
  const meaningPool = ALL_PLTU_VOCAB.map((v) => v.indo);
  const matched = ALL_PLTU_VOCAB.filter((v) => hanziList.includes(v.hanzi));
  const source = matched.length > 0 ? matched : shuffle(ALL_PLTU_VOCAB).slice(0, limit);
  const hanziPool = source.length >= 4 ? source.map((v) => v.hanzi) : ALL_PLTU_VOCAB.map((v) => v.hanzi);

  const questions: QuizQuestion[] = source.map((v, idx) => {
    const base: QuizQuestion = {
      id: makeId('srs', idx),
      category: 'vocab-srs',
      prompt: 'Apa arti kosakata teknis PLTU yang sedang jatuh tempo review ini?',
      subPrompt: v.category,
      hanzi: v.hanzi,
      hanziPinyin: v.pinyin,
      audioText: v.hanzi,
      choices: makeChoices(v.indo, meaningPool),
      correctAnswer: v.indo,
      explanation: `${v.hanzi} (${v.pinyin}) = ${v.indo}.`,
    };
    return applyQuestionMode(base, mode, hanziPool, meaningPool);
  });
  return applyPrioritizeAndLimit(questions, opts, limit);
}

/** Bank Kesalahan — ulangi soal yang pernah salah */
export function buildMistakesQuiz(mistakes: MistakeItem[], limit = 10): QuizQuestion[] {
  return shuffle(mistakes)
    .slice(0, limit)
    .map((m) => ({
      id: m.id,
      category: 'mistakes' as QuizCategory,
      prompt: m.prompt,
      subPrompt: 'Ulangi dari Bank Kesalahan',
      hanzi: m.hanzi,
      hanziPinyin: m.hanziPinyin,
      audioText: m.hanzi,
      masteryKey: m.masteryKey,
      tone: m.tone,
      choices: shuffle(m.choices),
      correctAnswer: m.correctAnswer,
      explanation: m.explanation,
    }));
}
