import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { REPORT_60_TEMPLATE } from '../data/pltuReference';
import { getTextById } from '../data/pltuTexts';
import { getTtsRate, setTtsRate, speakHanzi, TTS_RATES } from '../utils/tone';
import { AudioRecorder } from './AudioRecorder';

interface Report60ModalProps {
  bestScore: { meaning: number; sound: number; total: number } | null;
  onClose: () => void;
  onSaveScore: (meaning: number, sound: number, total: number) => void;
}

const MASTER_IDS = ['14.1', '14.2', '14.3'];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Report60Modal({ bestScore, onClose, onSaveScore }: Report60ModalProps) {
  const [mode, setMode] = useState<'builder' | 'master'>('builder');
  const [masterId, setMasterId] = useState<string>('14.1');
  const [fields, setFields] = useState<Record<string, string>>(() =>
    Object.fromEntries(REPORT_60_TEMPLATE.map((t) => [t.id, t.defaultZh]))
  );
  const [timerSec, setTimerSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [hideZh, setHideZh] = useState(false);
  const [selfChecks, setSelfChecks] = useState<Record<string, boolean>>({});
  const [savedMsg, setSavedMsg] = useState(false);
  const [ttsRate, setTtsRateState] = useState<number>(() => getTtsRate());

  const handleChangeRate = (nextRate: number) => {
    const saved = setTtsRate(nextRate);
    setTtsRateState(saved);
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const activeMaster = getTextById(masterId);
  const fullReportZh =
    mode === 'builder'
      ? REPORT_60_TEMPLATE.map((t) => fields[t.id]?.trim() || t.defaultZh).join('')
      : activeMaster
      ? activeMaster.sentences.map((s) => s.hanzi).join('')
      : '';

  const checkedCount = Object.values(selfChecks).filter(Boolean).length;
  const targetMin = mode === 'master' && masterId === '14.3' ? 90 : 60;
  const targetMax = mode === 'master' && masterId === '14.3' ? 120 : 90;

  const handleSaveEvaluation = () => {
    const meaningScore = Math.max(1, Math.min(7, checkedCount || 1));
    const speedBonus = timerSec >= 30 && timerSec <= targetMax ? 3 : timerSec > 0 ? 2 : 1;
    const total = meaningScore + speedBonus;
    onSaveScore(meaningScore, speedBonus, total);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden animate-enter">
        {/* Header */}
        <header className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0F766E]">Bab 10.3 &amp; Bab 14 · Simulasi Rapat</p>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] truncate">
              Laporan 60 Detik &amp; Ujian Teks Master
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-white"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Controls Bar */}
        <div className="px-5 sm:px-6 py-3 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-[#F1F5F9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('builder')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                mode === 'builder' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Templat 7 Bagian
            </button>
            <button
              type="button"
              onClick={() => setMode('master')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                mode === 'master' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Teks Master 14.1–14.3
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-mono text-lg font-bold tabular-nums px-2.5 py-1 rounded-lg border ${
                timerSec > targetMax
                  ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]'
                  : timerSec >= targetMin
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
              }`}
            >
              {formatTimer(timerSec)}
            </span>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="btn-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Jeda' : 'Stopwatch'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setTimerSec(0);
              }}
              className="p-1.5 rounded-xl border border-[#CBD5E1] text-[#475569] hover:bg-[#F8FAFC]"
              aria-label="Reset stopwatch"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <select
              value={ttsRate}
              onChange={(e) => handleChangeRate(Number(e.target.value))}
              aria-label="Kecepatan suara"
              className="px-2 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-[11px] font-mono font-bold text-[#334155] focus:border-[#0D9488] outline-none"
            >
              {TTS_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => speakHanzi(fullReportZh, ttsRate)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] text-xs font-semibold hover:bg-[#CCFBF1]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Putar
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <AudioRecorder label="Rekam Laporan 60 Detik (Offline)" compact />
          {mode === 'builder' ? (
            <div className="space-y-3">
              <p className="text-xs text-[#475569]">
                Target waktu: <strong className="font-mono">{targetMin}–{targetMax} detik</strong>. Edit kalimat sesuai kondisi shift hari ini, centang bagian yang sudah lancar diucapkan dari ingatan.
              </p>
              {REPORT_60_TEMPLATE.map((part) => {
                const checked = Boolean(selfChecks[part.id]);
                return (
                  <div
                    key={part.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-[#0F766E]">{part.label}</label>
                      <button
                        type="button"
                        onClick={() =>
                          setSelfChecks((prev) => ({ ...prev, [part.id]: !prev[part.id] }))
                        }
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${
                          checked
                            ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                            : 'bg-white border-[#CBD5E1] text-[#64748B]'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {checked ? 'Lancar' : 'Ceklis'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={fields[part.id] ?? ''}
                      onChange={(e) =>
                        setFields((prev) => ({ ...prev, [part.id]: e.target.value }))
                      }
                      className="w-full font-hanzi text-base font-medium rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[#0F172A] focus:border-[#0D9488] outline-none"
                    />
                    <p className="text-[11px] text-[#64748B]">
                      Pola: <span className="font-hanzi">{part.patternZh}</span> · {part.defaultId}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {MASTER_IDS.map((id) => {
                    const t = getTextById(id);
                    if (!t) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMasterId(id)}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                          masterId === id
                            ? 'bg-[#047857] border-[#065F46] text-white'
                            : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {t.code} · {t.title.replace(/^Teks Master \d+:\s*/i, '')}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setHideZh((v) => !v)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg"
                >
                  {hideZh ? 'Tampilkan Hanzi' : 'Sembunyikan Hanzi (Uji Ingatan)'}
                </button>
              </div>

              {activeMaster && (
                <div className="space-y-2.5">
                  <p className="text-xs text-[#475569]">
                    {activeMaster.situation} · Target waktu:{' '}
                    <strong className="font-mono">{targetMin}–{targetMax} detik</strong>
                  </p>
                  {activeMaster.sentences.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <span className="w-6 h-6 rounded-md bg-[#047857] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        {!hideZh && (
                          <>
                            <p className="font-hanzi text-base font-semibold text-[#0F172A]">
                              {s.hanzi}
                            </p>
                            <p className="font-mono text-xs text-[#0F766E]">{s.pinyin}</p>
                          </>
                        )}
                        <p className="text-xs sm:text-sm text-[#334155]">{s.indo}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakHanzi(s.hanzi, ttsRate)}
                        aria-label={`Dengar kalimat ${idx + 1}`}
                        className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-white shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="px-5 sm:px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#475569] tabular-nums">
            {bestScore ? (
              <span>
                Skor terbaik: <strong className="text-[#0F766E]">{Math.min(10, bestScore.total)}/10</strong>
              </span>
            ) : (
              <span>Belum ada skor evaluasi tersimpan.</span>
            )}
            {savedMsg && (
              <span className="ml-3 font-semibold text-[#059669]">Tersimpan (+25 XP)</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveEvaluation}
              className="btn-tactile px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-xl"
            >
              Simpan Evaluasi
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#334155] bg-white border border-[#CBD5E1] rounded-xl hover:bg-[#F1F5F9]"
            >
              Tutup
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
