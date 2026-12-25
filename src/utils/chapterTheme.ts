export interface ChapterTheme {
  accentHex: string;
  accentBg: string;
  accentBgHover: string;
  accentBorderBottom: string;
  softBg: string;
  softBorder: string;
  badgeBg: string;
  text: string;
  progressBar: string;
  activeRowBg: string;
}

const PALETTE_LIST: ChapterTheme[] = [
  // 0: Slate/Teal (Panduan Metode)
  {
    accentHex: '#334155',
    accentBg: 'bg-[#334155]',
    accentBgHover: 'hover:bg-[#1E293B]',
    accentBorderBottom: 'border-b-[#1E293B]',
    softBg: 'bg-[#F8FAFC]',
    softBorder: 'border-[#CBD5E1]',
    badgeBg: 'bg-[#E2E8F0]',
    text: 'text-[#334155]',
    progressBar: 'bg-[#334155]',
    activeRowBg: 'bg-[#F1F5F9]',
  },
  // 1: Teal
  {
    accentHex: '#0D9488',
    accentBg: 'bg-[#0D9488]',
    accentBgHover: 'hover:bg-[#0F766E]',
    accentBorderBottom: 'border-b-[#0F766E]',
    softBg: 'bg-[#F0FDFA]',
    softBorder: 'border-[#99F6E4]',
    badgeBg: 'bg-[#CCFBF1]',
    text: 'text-[#0F766E]',
    progressBar: 'bg-[#0D9488]',
    activeRowBg: 'bg-[#F0FDFA]/85',
  },
  // 2: Sky
  {
    accentHex: '#0284C7',
    accentBg: 'bg-[#0284C7]',
    accentBgHover: 'hover:bg-[#0369A1]',
    accentBorderBottom: 'border-b-[#0369A1]',
    softBg: 'bg-[#F0F9FF]',
    softBorder: 'border-[#BAE6FD]',
    badgeBg: 'bg-[#E0F2FE]',
    text: 'text-[#0369A1]',
    progressBar: 'bg-[#0284C7]',
    activeRowBg: 'bg-[#F0F9FF]/85',
  },
  // 3: Indigo
  {
    accentHex: '#4F46E5',
    accentBg: 'bg-[#4F46E5]',
    accentBgHover: 'hover:bg-[#4338CA]',
    accentBorderBottom: 'border-b-[#4338CA]',
    softBg: 'bg-[#EEF2FF]',
    softBorder: 'border-[#C7D2FE]',
    badgeBg: 'bg-[#E0E7FF]',
    text: 'text-[#4338CA]',
    progressBar: 'bg-[#4F46E5]',
    activeRowBg: 'bg-[#EEF2FF]/85',
  },
  // 4: Amber (Coal Handling)
  {
    accentHex: '#D97706',
    accentBg: 'bg-[#D97706]',
    accentBgHover: 'hover:bg-[#B45309]',
    accentBorderBottom: 'border-b-[#B45309]',
    softBg: 'bg-[#FFFBEB]',
    softBorder: 'border-[#FDE68A]',
    badgeBg: 'bg-[#FEF3C7]',
    text: 'text-[#B45309]',
    progressBar: 'bg-[#D97706]',
    activeRowBg: 'bg-[#FFFBEB]/90',
  },
  // 5: Cyan/Sky (Water Treatment)
  {
    accentHex: '#0891B2',
    accentBg: 'bg-[#0891B2]',
    accentBgHover: 'hover:bg-[#0E7490]',
    accentBorderBottom: 'border-b-[#0E7490]',
    softBg: 'bg-[#ECFEFF]',
    softBorder: 'border-[#A5F3FC]',
    badgeBg: 'bg-[#CFFAFE]',
    text: 'text-[#0E7490]',
    progressBar: 'bg-[#0891B2]',
    activeRowBg: 'bg-[#ECFEFF]/85',
  },
  // 6: Rose/Orange (Boiler CFB)
  {
    accentHex: '#E11D48',
    accentBg: 'bg-[#E11D48]',
    accentBgHover: 'hover:bg-[#BE123C]',
    accentBorderBottom: 'border-b-[#BE123C]',
    softBg: 'bg-[#FFF1F2]',
    softBorder: 'border-[#FECDD3]',
    badgeBg: 'bg-[#FFE4E6]',
    text: 'text-[#BE123C]',
    progressBar: 'bg-[#E11D48]',
    activeRowBg: 'bg-[#FFF1F2]/85',
  },
  // 7: Violet (Turbine)
  {
    accentHex: '#7C3AED',
    accentBg: 'bg-[#7C3AED]',
    accentBgHover: 'hover:bg-[#6D28D9]',
    accentBorderBottom: 'border-b-[#6D28D9]',
    softBg: 'bg-[#F5F3FF]',
    softBorder: 'border-[#DDD6FE]',
    badgeBg: 'bg-[#EDE9FE]',
    text: 'text-[#6D28D9]',
    progressBar: 'bg-[#7C3AED]',
    activeRowBg: 'bg-[#F5F3FF]/85',
  },
  // 8: Emerald (Generator & Electrical)
  {
    accentHex: '#059669',
    accentBg: 'bg-[#059669]',
    accentBgHover: 'hover:bg-[#047857]',
    accentBorderBottom: 'border-b-[#047857]',
    softBg: 'bg-[#ECFDF5]',
    softBorder: 'border-[#A7F3D0]',
    badgeBg: 'bg-[#D1FAE5]',
    text: 'text-[#047857]',
    progressBar: 'bg-[#059669]',
    activeRowBg: 'bg-[#ECFDF5]/85',
  },
  // 9: Orange (Alat Berat)
  {
    accentHex: '#EA580C',
    accentBg: 'bg-[#EA580C]',
    accentBgHover: 'hover:bg-[#C2410C]',
    accentBorderBottom: 'border-b-[#C2410C]',
    softBg: 'bg-[#FFF7ED]',
    softBorder: 'border-[#FED7AA]',
    badgeBg: 'bg-[#FFEDD5]',
    text: 'text-[#C2410C]',
    progressBar: 'bg-[#EA580C]',
    activeRowBg: 'bg-[#FFF7ED]/85',
  },
  // 10: Crimson/Rose (Meeting, K3 & Darurat)
  {
    accentHex: '#BE123C',
    accentBg: 'bg-[#BE123C]',
    accentBgHover: 'hover:bg-[#9F1239]',
    accentBorderBottom: 'border-b-[#9F1239]',
    softBg: 'bg-[#FFF1F2]',
    softBorder: 'border-[#FECDD3]',
    badgeBg: 'bg-[#FFE4E6]',
    text: 'text-[#9F1239]',
    progressBar: 'bg-[#BE123C]',
    activeRowBg: 'bg-[#FFF1F2]/85',
  },
  // 11: Teal-Deep (Laboratorium)
  {
    accentHex: '#0F766E',
    accentBg: 'bg-[#0F766E]',
    accentBgHover: 'hover:bg-[#115E59]',
    accentBorderBottom: 'border-b-[#115E59]',
    softBg: 'bg-[#F0FDFA]',
    softBorder: 'border-[#99F6E4]',
    badgeBg: 'bg-[#CCFBF1]',
    text: 'text-[#0F766E]',
    progressBar: 'bg-[#0F766E]',
    activeRowBg: 'bg-[#F0FDFA]/85',
  },
  // 12: Indigo-Blue (Pengadaan & Keuangan)
  {
    accentHex: '#2563EB',
    accentBg: 'bg-[#2563EB]',
    accentBgHover: 'hover:bg-[#1D4ED8]',
    accentBorderBottom: 'border-b-[#1D4ED8]',
    softBg: 'bg-[#EFF6FF]',
    softBorder: 'border-[#BFDBFE]',
    badgeBg: 'bg-[#DBEAFE]',
    text: 'text-[#1D4ED8]',
    progressBar: 'bg-[#2563EB]',
    activeRowBg: 'bg-[#EFF6FF]/85',
  },
  // 13: Purple (Speaking & Penerjemahan)
  {
    accentHex: '#9333EA',
    accentBg: 'bg-[#9333EA]',
    accentBgHover: 'hover:bg-[#7E22CE]',
    accentBorderBottom: 'border-b-[#7E22CE]',
    softBg: 'bg-[#FAF5FF]',
    softBorder: 'border-[#E9D5FF]',
    badgeBg: 'bg-[#F3E8FF]',
    text: 'text-[#7E22CE]',
    progressBar: 'bg-[#9333EA]',
    activeRowBg: 'bg-[#FAF5FF]/85',
  },
  // 14: Emerald-Deep (Teks Master)
  {
    accentHex: '#047857',
    accentBg: 'bg-[#047857]',
    accentBgHover: 'hover:bg-[#065F46]',
    accentBorderBottom: 'border-b-[#065F46]',
    softBg: 'bg-[#ECFDF5]',
    softBorder: 'border-[#A7F3D0]',
    badgeBg: 'bg-[#D1FAE5]',
    text: 'text-[#065F46]',
    progressBar: 'bg-[#047857]',
    activeRowBg: 'bg-[#ECFDF5]/85',
  },
];

export const CHAPTER_THEMES: Record<number, ChapterTheme> = Object.fromEntries(
  PALETTE_LIST.map((theme, idx) => [idx, theme])
);

export function getChapterTheme(chapterNumber: number): ChapterTheme {
  return CHAPTER_THEMES[chapterNumber] ?? CHAPTER_THEMES[1];
}
