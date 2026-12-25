import { ToneNumber } from '../types/curriculum';

const TONE_1_CHARS = 'āēīōūǖĀĒĪŌŪǕ';
const TONE_2_CHARS = 'áéíóúǘÁÉÍÓÚǗ';
const TONE_3_CHARS = 'ǎěǐǒǔǚǍĚǏǑǓǙ';
const TONE_4_CHARS = 'àèìòùǜÀÈÌÒÙǛ';

export function detectTone(pinyin: string): ToneNumber {
  for (const ch of pinyin) {
    if (TONE_1_CHARS.includes(ch)) return 1;
    if (TONE_2_CHARS.includes(ch)) return 2;
    if (TONE_3_CHARS.includes(ch)) return 3;
    if (TONE_4_CHARS.includes(ch)) return 4;
  }
  return 0;
}

export function stripToneMarks(pinyin: string): string {
  return pinyin
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const TONE_META: Record<
  ToneNumber,
  {
    short: string;
    label: string;
    contour: string;
    textClass: string;
    bgSoftClass: string;
    borderClass: string;
    hex: string;
  }
> = {
  1: {
    short: 'N1',
    label: 'Nada 1 · ā',
    contour: 'Datar tinggi',
    textClass: 'text-[#DC2626]',
    bgSoftClass: 'bg-[#FEF2F2]',
    borderClass: 'border-[#FECACA]',
    hex: '#DC2626',
  },
  2: {
    short: 'N2',
    label: 'Nada 2 · á',
    contour: 'Naik',
    textClass: 'text-[#D97706]',
    bgSoftClass: 'bg-[#FFFBEB]',
    borderClass: 'border-[#FDE68A]',
    hex: '#D97706',
  },
  3: {
    short: 'N3',
    label: 'Nada 3 · ǎ',
    contour: 'Turun-naik',
    textClass: 'text-[#059669]',
    bgSoftClass: 'bg-[#ECFDF5]',
    borderClass: 'border-[#A7F3D0]',
    hex: '#059669',
  },
  4: {
    short: 'N4',
    label: 'Nada 4 · à',
    contour: 'Turun tegas',
    textClass: 'text-[#2563EB]',
    bgSoftClass: 'bg-[#EFF6FF]',
    borderClass: 'border-[#BFDBFE]',
    hex: '#2563EB',
  },
  0: {
    short: 'N0',
    label: 'Netral · a',
    contour: 'Ringan',
    textClass: 'text-[#475569]',
    bgSoftClass: 'bg-[#F1F5F9]',
    borderClass: 'border-[#CBD5E1]',
    hex: '#475569',
  },
};

export function getHanziColorClass(tone: ToneNumber | undefined, hidePinyin: boolean): string {
  if (hidePinyin || tone === undefined) return 'text-[#881337]';
  return TONE_META[tone].textClass;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLast7DaysIso(): { iso: string; shortLabel: string }[] {
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const result: { iso: string; shortLabel: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    result.push({
      iso: `${y}-${m}-${d}`,
      shortLabel: i === 0 ? 'Hari ini' : dayNames[dt.getDay()],
    });
  }
  return result;
}

export function getSrsDueDays(activeDay: number): number[] {
  const offsets = [1, 3, 6, 14, 29];
  return offsets
    .map((offset) => activeDay - offset)
    .filter((d) => d >= 1 && d <= 60);
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const TTS_RATES = [0.65, 0.85, 1.0, 1.2] as const;
const TTS_RATE_STORAGE_KEY = 'mandarin_pltu_tts_rate_v1';

export function getTtsRate(): number {
  if (typeof window === 'undefined') return 0.85;
  try {
    const raw = window.localStorage.getItem(TTS_RATE_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed >= 0.5 && parsed <= 1.5) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return 0.85;
}

export function setTtsRate(rate: number): number {
  const safe = Math.max(0.5, Math.min(1.5, Number(rate) || 0.85));
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(TTS_RATE_STORAGE_KEY, String(safe));
    } catch {
      // ignore storage errors
    }
  }
  return safe;
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakHanzi(
  text: string,
  rate?: number,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = rate ?? getTtsRate();
    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang === 'zh-CN') ||
      voices.find((v) => v.lang.startsWith('zh'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }
    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentMin: number;
  nextMin: number;
  pct: number;
} {
  const tiers = [
    { level: 1, title: 'Magang PLTU', min: 0 },
    { level: 2, title: 'Operator Muda', min: 150 },
    { level: 3, title: 'Teknisi Shift', min: 380 },
    { level: 4, title: 'Koordinator Sistem', min: 700 },
    { level: 5, title: 'Interpreter Rapat', min: 1150 },
    { level: 6, title: 'Ahli 电厂汉语', min: 1800 },
  ];
  let current = tiers[0];
  let next = tiers[1];
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) {
      current = tiers[i];
      next = tiers[i + 1] ?? { ...tiers[i], min: tiers[i].min + 600 };
    }
  }
  const span = Math.max(1, next.min - current.min);
  const pct = Math.min(100, Math.round(((xp - current.min) / span) * 100));
  return {
    level: current.level,
    title: current.title,
    currentMin: current.min,
    nextMin: next.min,
    pct,
  };
}
