import { PltuVocabItem } from '../types/curriculum';
import { PLTU_CHAPTERS } from './pltuChapters';
import { APD_VOCAB, MANAGER_WORDS, PLTU_UNITS } from './pltuReference';
import { ALL_PLTU_TEXTS } from './pltuTexts';

export interface IndexedPltuVocab extends PltuVocabItem {
  chapter: number;
  category: string;
  sourceTextId?: string;
}

function buildVocabIndex(): IndexedPltuVocab[] {
  const map = new Map<string, IndexedPltuVocab>();

  const add = (item: IndexedPltuVocab) => {
    const key = item.hanzi.trim();
    if (!key || map.has(key)) return;
    map.set(key, {
      ...item,
      hanzi: key,
    });
  };

  for (const ch of PLTU_CHAPTERS) {
    if (ch.number === 0) continue;
    for (const term of ch.keyTerms) {
      add({
        hanzi: term.hanzi,
        pinyin: term.pinyin,
        indo: term.indo,
        chapter: ch.number,
        category: `Istilah Bab ${ch.number}`,
      });
    }
  }

  for (const text of ALL_PLTU_TEXTS) {
    if (!text.vocab) continue;
    for (const v of text.vocab) {
      add({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        indo: v.indo,
        chapter: text.chapter,
        sourceTextId: text.id,
        category: `Teks ${text.code}`,
      });
    }
  }

  for (const w of MANAGER_WORDS) {
    add({
      hanzi: w.hanzi,
      pinyin: w.pinyin,
      indo: w.indo,
      chapter: 13,
      category: 'Bahasa Manajer',
    });
  }

  for (const a of APD_VOCAB) {
    add({
      hanzi: a.hanzi,
      pinyin: a.pinyin,
      indo: a.indo,
      chapter: 10,
      category: 'APD & K3',
    });
  }

  for (const u of PLTU_UNITS) {
    add({
      hanzi: u.hanzi,
      pinyin: u.pinyin,
      indo: u.indo,
      chapter: 3,
      category: 'Satuan Teknis',
    });
  }

  return Array.from(map.values());
}

export const ALL_PLTU_VOCAB: IndexedPltuVocab[] = buildVocabIndex();

export function getVocabByChapter(chapter: number): IndexedPltuVocab[] {
  return ALL_PLTU_VOCAB.filter((v) => v.chapter === chapter);
}

export function searchPltuVocab(query: string): IndexedPltuVocab[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_PLTU_VOCAB;
  return ALL_PLTU_VOCAB.filter(
    (v) =>
      v.hanzi.toLowerCase().includes(q) ||
      v.pinyin.toLowerCase().includes(q) ||
      v.indo.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
  );
}
