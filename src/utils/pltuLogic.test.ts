import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PLTU_CHAPTERS } from '../data/pltuChapters';
import { LAMPIRAN_A, LAMPIRAN_B, LAMPIRAN_C } from '../data/pltuReference';
import {
  ALL_PLTU_TEXTS,
  CORE_PLTU_TEXTS,
  SUBSYSTEM_PLTU_TEXTS,
} from '../data/pltuTexts';
import { ALL_PLTU_VOCAB } from '../data/pltuVocabIndex';
import {
  buildClozeSegments,
  checkClozeAnswer,
  formatClozeMasked,
  getSentenceCues,
} from './cloze';
import {
  buildChapterQuiz,
  buildGrammarQuiz,
  buildLampiranAQuiz,
  buildManagerQuiz,
  buildNumbersQuiz,
  buildSafetyQuiz,
  buildSystemsQuiz,
  buildTonesQuiz,
  buildTrapsQuiz,
  getChapterQuizMasteryTokens,
  getChapterQuizPoolStats,
} from './quizBuilder';
import { applyReadingSrsRating, previewSrsInterval } from './readingSrs';
import {
  DEFAULT_PROGRESS,
  getChapterMasteredItemTokens,
  getLessonScore,
  getLessonStars,
  getRubricScore,
  recordLessonScore,
  recordMasteredQuizItems,
  setRubricScore,
  toggleConceptCheck,
  toggleHDay,
  toggleStageDone,
  toggleWeekComplete,
} from './storage';

describe('PLTU curriculum integrity', () => {
  it('contains exactly 95 texts (33 core/master + 62 subsystems)', () => {
    assert.equal(ALL_PLTU_TEXTS.length, 95);
    assert.equal(CORE_PLTU_TEXTS.length, 33);
    assert.equal(SUBSYSTEM_PLTU_TEXTS.length, 62);

    const ids = new Set(ALL_PLTU_TEXTS.map((t) => t.id));
    assert.equal(ids.size, 95, 'all text IDs must be unique');
  });

  it('has all 15 chapter entries (Panduan Metode + Bab 1..14) and valid references', () => {
    assert.equal(PLTU_CHAPTERS.length, 15);
    const idSet = new Set(ALL_PLTU_TEXTS.map((t) => t.id));
    for (const ch of PLTU_CHAPTERS) {
      for (const tid of ch.textIds) {
        assert.ok(idSet.has(tid), `chapter ${ch.number} references missing text ${tid}`);
      }
    }
  });

  it('has Lampiran A (30), Lampiran B (12), Lampiran C (13)', () => {
    assert.equal(LAMPIRAN_A.length, 30);
    assert.equal(LAMPIRAN_B.length, 12);
    assert.equal(LAMPIRAN_C.length, 13);
  });

  it('ensures every keyword in every sentence is a sequential literal substring of hanzi', () => {
    const missing: string[] = [];
    for (const t of ALL_PLTU_TEXTS) {
      for (let sIdx = 0; sIdx < t.sentences.length; sIdx++) {
        const s = t.sentences[sIdx];
        assert.ok(s.hanzi.length > 0 && s.pinyin.length > 0 && s.indo.length > 0);
        let cursor = 0;
        for (const kw of s.keywords) {
          const found = s.hanzi.indexOf(kw, cursor);
          if (found === -1) {
            missing.push(`${t.id}[${sIdx}]: "${kw}" not in "${s.hanzi}" after idx ${cursor}`);
          } else {
            cursor = found + kw.length;
          }
        }
      }
    }
    assert.deepEqual(missing, []);
  });

  it('builds a deduplicated vocabulary index', () => {
    assert.ok(ALL_PLTU_VOCAB.length >= 250);
    const seen = new Set(ALL_PLTU_VOCAB.map((v) => v.hanzi));
    assert.equal(seen.size, ALL_PLTU_VOCAB.length);
  });
});

describe('cloze helper logic', () => {
  it('segments and masks keywords accurately', () => {
    const s = {
      hanzi: '目前两台机组都运行正常。',
      pinyin: 'Mùqián liǎng tái jīzǔ dōu yùnxíng zhèngcháng.',
      indo: 'Saat ini kedua unit beroperasi normal.',
      keywords: ['两台机组', '运行正常'],
    };
    const segs = buildClozeSegments(s.hanzi, s.keywords);
    assert.equal(segs.filter((seg) => seg.isBlank).length, 2);
    assert.equal(segs.map((seg) => seg.text).join(''), s.hanzi);
    assert.equal(formatClozeMasked(s.hanzi, s.keywords), '目前＿＿＿＿都＿＿＿＿。');
    assert.equal(getSentenceCues(s), '两台机组 · 运行正常');
  });

  it('normalizes answers loosely for cloze check', () => {
    assert.equal(checkClozeAnswer('两台机组', '两台机组'), true);
    assert.equal(checkClozeAnswer(' 两台机组。 ', '两台机组'), true);
    assert.equal(checkClozeAnswer('一台机组', '两台机组'), false);
  });
});

describe('storage tracker and rubric logic', () => {
  it('toggles H1-H30 checkpoints and awards XP once per check-on', () => {
    const r1 = toggleHDay(DEFAULT_PROGRESS, '2.1', 'H1', '2026-05-01');
    assert.equal(r1.checked, true);
    assert.equal(r1.updated.xp, 5);
    assert.equal(r1.updated.readingProgress['2.1']?.hDays?.H1, true);
    assert.equal(r1.updated.readingProgress['2.1']?.read, true);

    const r2 = toggleHDay(r1.updated, '2.1', 'H1', '2026-05-01');
    assert.equal(r2.checked, false);
    assert.equal(r2.updated.xp, 5);
    assert.equal(r2.updated.readingProgress['2.1']?.hDays?.H1, false);
  });

  it('toggles 6-stage learning cycle checkboxes', () => {
    const r = toggleStageDone(DEFAULT_PROGRESS, '4A', 'cloze', '2026-05-01');
    assert.equal(r.checked, true);
    assert.equal(r.updated.readingProgress['4A']?.stageDone?.cloze, true);
  });

  it('stores and clears rubric self-assessment scores inside flashcardStrength', () => {
    const p1 = setRubricScore(DEFAULT_PROGRESS, 2, 'nada', 4);
    assert.equal(getRubricScore(p1, 2, 'nada'), 4);
    const p2 = setRubricScore(p1, 2, 'nada', 9);
    assert.equal(getRubricScore(p2, 2, 'nada'), 5);
    const p3 = setRubricScore(p2, 2, 'nada', null);
    assert.equal(getRubricScore(p3, 2, 'nada'), null);
  });

  it('toggles concept checks and 12-week completion', () => {
    const c1 = toggleConceptCheck(DEFAULT_PROGRESS, 'M.1');
    assert.deepEqual(c1.masteredRadicals, ['M.1']);
    const c2 = toggleConceptCheck(c1, 'M.1');
    assert.deepEqual(c2.masteredRadicals, []);

    const w1 = toggleWeekComplete(DEFAULT_PROGRESS, 3);
    assert.deepEqual(w1.completedDays, [3]);
    const w2 = toggleWeekComplete(w1, 1);
    assert.deepEqual(w2.completedDays, [1, 3]);
  });
});

describe('quizBuilder integrity', () => {
  it('generates valid unique-choice questions across all PLTU categories', () => {
    const sets = [
      buildTonesQuiz(8),
      buildGrammarQuiz(8),
      buildNumbersQuiz(8),
      buildSystemsQuiz(8),
      buildSafetyQuiz(8),
      buildTrapsQuiz(8),
      buildManagerQuiz(8),
      buildLampiranAQuiz(8),
      buildChapterQuiz(6, 8),
    ];
    for (const qs of sets) {
      assert.ok(qs.length >= 6, 'expected at least 6 quiz questions');
      for (const q of qs) {
        assert.ok(q.choices.includes(q.correctAnswer), `answer missing in choices for ${q.id}`);
        assert.equal(new Set(q.choices).size, q.choices.length, `duplicate choices in ${q.id}`);
      }
    }
  });

  it('produces valid pool stats and matching masteryKey tokens for Bab 2-12', () => {
    for (let ch = 2; ch <= 12; ch++) {
      const stats = getChapterQuizPoolStats(ch);
      const validTokens = new Set(getChapterQuizMasteryTokens(ch));
      assert.ok(stats.total > 0, `expected non-empty pool for Bab ${ch}`);
      assert.equal(validTokens.size, stats.total, `token count must match total for Bab ${ch}`);
      assert.ok(stats.breakdown.length > 0, `expected breakdown label for Bab ${ch}`);

      const qs = buildChapterQuiz(ch, 10);
      for (const q of qs) {
        assert.ok(q.masteryKey, `missing masteryKey on ${q.id} (Bab ${ch})`);
        const [chStr, token] = q.masteryKey.split(':');
        assert.equal(Number(chStr), ch);
        assert.ok(validTokens.has(token), `token ${token} not in pool for Bab ${ch}`);
      }
    }
  });

  it('persists and deduplicates mastered quiz item tokens per chapter', () => {
    const p1 = recordMasteredQuizItems(DEFAULT_PROGRESS, ['2:c0', '2:b1', '2:c0', '3:u0']);
    const ch2 = getChapterMasteredItemTokens(p1, 2);
    const ch3 = getChapterMasteredItemTokens(p1, 3);
    assert.deepEqual([...ch2].sort(), ['b1', 'c0']);
    assert.deepEqual([...ch3].sort(), ['u0']);

    const p2 = recordMasteredQuizItems(p1, ['2:c1', '2:c0']);
    assert.deepEqual([...getChapterMasteredItemTokens(p2, 2)].sort(), ['b1', 'c0', 'c1']);
  });
});

describe('SRS interval logic', () => {
  it('scales intervals across again/hard/good/easy', () => {
    const again = previewSrsInterval(undefined, 'again');
    const hard = previewSrsInterval(undefined, 'hard');
    const good = previewSrsInterval(undefined, 'good');
    const easy = previewSrsInterval(undefined, 'easy');
    assert.equal(again.intervalDays, 0);
    assert.ok(hard.intervalDays >= 1);
    assert.ok(good.intervalDays >= 1);
    assert.ok(easy.intervalDays > good.intervalDays);

    const applied = applyReadingSrsRating(undefined, 'good', 85, 0, '2026-05-01');
    assert.equal(applied.updated.nextReviewDate, '2026-05-02');
    assert.equal(applied.xpEarned, 15);
  });
});

describe('lesson score storage helpers', () => {
  it('stores best score, computes stars, and auto-completes chapter when all sub-lessons pass', () => {
    assert.equal(getLessonStars(40), 0);
    assert.equal(getLessonStars(60), 1);
    assert.equal(getLessonStars(80), 2);
    assert.equal(getLessonStars(95), 3);

    const p1 = recordLessonScore(DEFAULT_PROGRESS, '1.1', 3, 5, ['1.1', '1.2'], 1);
    assert.deepEqual(getLessonScore(p1, '1.1'), {
      bestPct: 60,
      bestCorrect: 3,
      total: 5,
      lastPct: 60,
      passed: true,
      stars: 1,
    });
    assert.equal(p1.completedPathNodes.includes('bab-1'), false);

    // Lower retry should keep bestPct=60 while updating lastPct=20
    const p2 = recordLessonScore(p1, '1.1', 1, 5, ['1.1', '1.2'], 1);
    assert.equal(getLessonScore(p2, '1.1')?.bestPct, 60);
    assert.equal(getLessonScore(p2, '1.1')?.lastPct, 20);

    // Passing 1.2 completes bab-1 automatically
    const p3 = recordLessonScore(p2, '1.2', 5, 5, ['1.1', '1.2'], 1);
    assert.equal(getLessonScore(p3, '1.2')?.stars, 3);
    assert.equal(p3.completedPathNodes.includes('bab-1'), true);
  });
});
