import { useEffect, useRef, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import { ChevronDown, Cloud, CloudOff, Loader2, LogOut, RefreshCw } from 'lucide-react';
import { auth, googleProvider } from '../firebase';

export type SyncState = 'idle' | 'syncing' | 'synced' | 'error';

interface GmailLoginMenuProps {
  user: User | null;
  authReady: boolean;
  syncState: SyncState;
  lastSyncedAt: Date | null;
  onManualSync: () => Promise<void>;
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function GmailLoginMenu({
  user,
  authReady,
  syncState,
  lastSyncedAt,
  onManualSync,
}: GmailLoginMenuProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarBroken(false);
  }, [user?.photoURL]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const handleLogin = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setOpen(false);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(null);
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Popup diblokir browser. Izinkan popup untuk login Gmail.');
      } else {
        setErrorMsg('Gagal masuk dengan Gmail. Silakan coba lagi.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signOut(auth);
      setOpen(false);
    } catch {
      setErrorMsg('Gagal keluar dari akun.');
    } finally {
      setBusy(false);
    }
  };

  const handleSync = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await onManualSync();
    } catch {
      setErrorMsg('Sinkronisasi gagal. Periksa koneksi Anda.');
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="w-9 h-9 rounded-xl bg-[#F1F5F9] animate-pulse shrink-0" aria-hidden="true" />
    );
  }

  if (!user) {
    return (
      <div className="relative shrink-0" ref={menuRef}>
        <button
          type="button"
          onClick={handleLogin}
          disabled={busy}
          className="btn-tactile inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-xl whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin text-[#0F766E]" /> : <GoogleIcon />}
          <span className="hidden sm:inline">Masuk Gmail</span>
          <span className="sm:hidden">Masuk</span>
        </button>

        {errorMsg && (
          <div className="absolute right-0 mt-2 w-64 p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#9F1239] shadow-lg z-50">
            <p>{errorMsg}</p>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="mt-1.5 font-semibold underline"
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    );
  }

  const displayName = user.displayName || user.email?.split('@')[0] || 'Pengguna';
  const shortName = displayName.split(' ')[0];
  const initial = displayName.charAt(0).toUpperCase();
  const formattedTime = lastSyncedAt
    ? lastSyncedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
        aria-expanded={open}
        aria-label="Menu akun Gmail"
      >
        {user.photoURL && !avatarBroken ? (
          <img
            src={user.photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setAvatarBroken(true)}
            className="w-7 h-7 rounded-lg object-cover shrink-0"
          />
        ) : (
          <span className="w-7 h-7 rounded-lg bg-[#0D9488] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {initial}
          </span>
        )}
        <span className="hidden sm:inline text-xs font-semibold text-[#0F172A] max-w-[96px] truncate">
          {shortName}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16)] p-3 space-y-3 z-50">
          <div className="flex items-center gap-3 pb-3 border-b border-[#F1F5F9]">
            {user.photoURL && !avatarBroken ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarBroken(true)}
                className="w-10 h-10 rounded-xl object-cover shrink-0"
              />
            ) : (
              <span className="w-10 h-10 rounded-xl bg-[#0D9488] text-white text-sm font-bold flex items-center justify-center shrink-0">
                {initial}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0F172A] truncate">{displayName}</p>
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            </div>
          </div>

          <div className="px-2.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#334155] font-medium min-w-0 truncate">
              {syncState === 'syncing' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D9488] shrink-0" />
                  Menyimpan...
                </>
              ) : syncState === 'error' ? (
                <>
                  <CloudOff className="w-3.5 h-3.5 text-[#BE123C] shrink-0" />
                  Gagal sinkron
                </>
              ) : (
                <>
                  <Cloud className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  {formattedTime ? `Tersimpan ${formattedTime}` : 'Tersambung Gmail'}
                </>
              )}
            </span>
          </div>

          {errorMsg && (
            <p className="text-xs text-[#9F1239] bg-[#FFF1F2] border border-[#FECDD3] rounded-lg px-2.5 py-2">
              {errorMsg}
            </p>
          )}

          <div className="space-y-1">
            <button
              type="button"
              disabled={busy || syncState === 'syncing'}
              onClick={handleSync}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#0F766E] hover:bg-[#F0FDFA] rounded-xl transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`}
              />
              Sinkronkan Sekarang
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#BE123C] hover:bg-[#FFF1F2] rounded-xl transition-colors disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
