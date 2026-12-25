import React, { useEffect, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Trash2, Volume2 } from 'lucide-react';

interface AudioRecorderProps {
  label?: string;
  compact?: boolean;
  onRecorded?: (durationSec: number) => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({
  label = 'Rekam Suara Mandiri (Offline)',
  compact = false,
  onRecorded,
}) => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'ready' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [elapsed, setElapsed] = useState<number>(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const startTimeRef = useRef<number>(0);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer();
      stopTracks();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('error');
      setErrorMsg('Browser Anda belum mendukung perekaman mikrofon.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        clearTimer();
        stopTracks();
        const finalSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        setElapsed(finalSec);

        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
        }
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioUrl(url);
        setStatus('ready');
        onRecorded?.(finalSec);
      };

      mediaRecorderRef.current = recorder;
      startTimeRef.current = Date.now();
      setElapsed(0);
      recorder.start();
      setStatus('recording');

      timerRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);
    } catch (err: unknown) {
      stopTracks();
      setStatus('error');
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMsg('Izin mikrofon ditolak. Aktifkan izin mikrofon di browser lalu coba lagi.');
      } else if (name === 'NotFoundError') {
        setErrorMsg('Mikrofon tidak ditemukan pada perangkat ini.');
      } else {
        setErrorMsg('Tidak dapat memulai rekaman mikrofon.');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDelete = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setElapsed(0);
    setStatus('idle');
  };

  const handlePlayToggle = () => {
    if (!audioUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.onerror = () => setIsPlaying(false);
    } else if (audioRef.current.src !== audioUrl) {
      audioRef.current.src = audioUrl;
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-slate-50/90 ${
        compact ? 'p-3' : 'p-4'
      } space-y-2.5`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Mic className={`w-4 h-4 ${status === 'recording' ? 'text-rose-600 animate-pulse' : 'text-teal-700'}`} />
          <span>{label}</span>
        </div>
        {(status === 'recording' || status === 'ready') && (
          <span
            className={`font-mono text-xs font-bold px-2 py-0.5 rounded-lg ${
              status === 'recording'
                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                : 'bg-teal-50 text-teal-800 border border-teal-200'
            }`}
          >
            {status === 'recording' ? `● ${formatSeconds(elapsed)}` : formatSeconds(elapsed)}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {status === 'idle' || status === 'error' ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold border-b-2 border-rose-800 active:translate-y-px transition-all cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5" />
            Mulai Rekam
          </button>
        ) : status === 'recording' ? (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold border-b-2 border-slate-950 transition-all cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Hentikan
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handlePlayToggle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold border-b-2 border-teal-900 transition-all cursor-pointer"
            >
              {isPlaying ? <Volume2 className="w-3.5 h-3.5 animate-pulse" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              {isPlaying ? 'Jeda' : 'Putar Rekaman'}
            </button>
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Rekam Ulang
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs font-bold border border-slate-200 transition-all cursor-pointer"
              title="Hapus rekaman sementara"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {status === 'error' && errorMsg && (
        <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>
      )}
      {status === 'idle' && (
        <p className="text-[11px] text-slate-500">
          Rekaman hanya diputar di perangkat Anda dan tidak dikirim ke server mana pun.
        </p>
      )}
    </div>
  );
};
