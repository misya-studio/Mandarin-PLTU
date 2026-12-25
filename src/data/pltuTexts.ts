import { PltuFlow, PltuText } from '../types/curriculum';
import { PLTU_TEXTS_PART1 } from './pltuTextsPart1';
import { PLTU_TEXTS_PART2 } from './pltuTextsPart2';
import { PLTU_TEXTS_PART3 } from './pltuTextsPart3';

export { PDF_TITLE, PDF_URL } from './pltuChapters';

export const ALL_PLTU_TEXTS: PltuText[] = [
  ...PLTU_TEXTS_PART1,
  ...PLTU_TEXTS_PART2,
  ...PLTU_TEXTS_PART3,
];

export const CORE_PLTU_TEXTS: PltuText[] = ALL_PLTU_TEXTS.filter(
  (t) => t.kind === 'core' || t.kind === 'master'
);

export const SUBSYSTEM_PLTU_TEXTS: PltuText[] = ALL_PLTU_TEXTS.filter(
  (t) => t.kind === 'subsystem'
);

export function getTextById(id: string): PltuText | undefined {
  return ALL_PLTU_TEXTS.find((t) => t.id === id);
}

export function getTextsByChapter(chapter: number): PltuText[] {
  return ALL_PLTU_TEXTS.filter((t) => t.chapter === chapter);
}

export function getAllSubsystemFlows(): {
  id: string;
  chapter: number;
  title: string;
  subtitleZh?: string;
  flows: PltuFlow[];
}[] {
  return ALL_PLTU_TEXTS.filter((t) => t.flow && t.flow.length > 0).map((t) => ({
    id: t.id,
    chapter: t.chapter,
    title: t.title,
    subtitleZh: t.subtitleZh,
    flows: t.flow ?? [],
  }));
}
