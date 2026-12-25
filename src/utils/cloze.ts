import { PltuSentence } from '../types/curriculum';

export interface ClozeSegment {
  text: string;
  isBlank: boolean;
  /** Index into sentence.keywords (or blank sequence) */
  blankIndex?: number;
}

/**
 * Splits a Chinese sentence into visible text and masked keyword chunks.
 * Uses left-to-right non-overlapping literal matching matching the PDF's bold colored blocks.
 */
export function buildClozeSegments(hanzi: string, keywords: string[]): ClozeSegment[] {
  if (!keywords || keywords.length === 0) {
    return [{ text: hanzi, isBlank: false }];
  }

  const segments: ClozeSegment[] = [];
  let cursor = 0;
  let blankIndex = 0;

  for (const kw of keywords) {
    if (!kw) continue;
    const idx = hanzi.indexOf(kw, cursor);
    if (idx === -1) {
      // Fallback: search from start only if non-overlapping (avoid corrupting order)
      continue;
    }
    if (idx > cursor) {
      segments.push({ text: hanzi.slice(cursor, idx), isBlank: false });
    }
    segments.push({ text: kw, isBlank: true, blankIndex });
    blankIndex += 1;
    cursor = idx + kw.length;
  }

  if (cursor < hanzi.length) {
    segments.push({ text: hanzi.slice(cursor), isBlank: false });
  }

  return segments.length > 0 ? segments : [{ text: hanzi, isBlank: false }];
}

/**
 * Formats a sentence with underscores replacing each keyword character.
 */
export function formatClozeMasked(hanzi: string, keywords: string[]): string {
  const segs = buildClozeSegments(hanzi, keywords);
  return segs
    .map((s) => (s.isBlank ? Array.from(s.text).map(() => '＿').join('') : s.text))
    .join('');
}

/**
 * Formats keyword cues separated by middot just like Stage 4 ("Kata kunci") in the PDF.
 */
export function getSentenceCues(sentence: PltuSentence): string {
  return sentence.keywords.filter(Boolean).join(' · ');
}

/**
 * Checks a learner's typed cloze response loosely (ignores spaces and common punctuation).
 */
export function checkClozeAnswer(input: string, target: string): boolean {
  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[\s，。、；：！？·,.;:!?()（）]/g, '');
  return normalize(input) === normalize(target) && normalize(target).length > 0;
}
