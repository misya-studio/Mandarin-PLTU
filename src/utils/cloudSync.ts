import { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { UserProgress } from '../types/curriculum';
import { DEFAULT_PROGRESS } from './storage';

function clampString(val: string | null | undefined, max: number): string {
  return (val ?? '').slice(0, max);
}

function clampRecord<T>(obj: Record<string, T> | undefined, maxKeys: number): Record<string, T> {
  if (!obj || typeof obj !== 'object') return {};
  const entries = Object.entries(obj);
  if (entries.length <= maxKeys) return obj;
  return Object.fromEntries(entries.slice(-maxKeys));
}

function sanitizeProgressPayload(uid: string, progress: UserProgress) {
  return {
    ownerId: uid,
    xp: Math.max(0, Math.min(10000000, Number(progress.xp) || 0)),
    dailyGoalXp: Math.max(10, Math.min(1000, Number(progress.dailyGoalXp) || 50)),
    streakDays: Math.max(0, Math.min(100000, Number(progress.streakDays) || 0)),
    lastActiveDate: progress.lastActiveDate ? clampString(progress.lastActiveDate, 20) : null,
    dailyXpLog: clampRecord(progress.dailyXpLog, 400),
    completedPathNodes: (progress.completedPathNodes ?? []).slice(0, 100).map(String),
    completedDays: (progress.completedDays ?? []).slice(0, 60).map(Number),
    masteredRadicals: (progress.masteredRadicals ?? []).slice(0, 100).map(String),
    bestDecodeScore: progress.bestDecodeScore
      ? {
          meaning: Number(progress.bestDecodeScore.meaning) || 0,
          sound: Number(progress.bestDecodeScore.sound) || 0,
          total: Number(progress.bestDecodeScore.total) || 0,
        }
      : null,
    quizHistory: (progress.quizHistory ?? []).slice(0, 40),
    mistakes: (progress.mistakes ?? []).slice(0, 60),
    hidePinyin: Boolean(progress.hidePinyin),
    hideIndo: Boolean(progress.hideIndo),
    activeReviewDay: Math.max(1, Math.min(60, Number(progress.activeReviewDay) || 1)),
    flashcardStrength: clampRecord(progress.flashcardStrength, 500),
    readingProgress: clampRecord(progress.readingProgress, 200),
    forgottenWords: (progress.forgottenWords ?? []).slice(0, 200),
    masteredVocab: (progress.masteredVocab ?? []).slice(0, 2500).map(String),
    vocabSrs: clampRecord(progress.vocabSrs, 2500),
  };
}

export async function syncUserPrivateProfile(user: User): Promise<void> {
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');
  const baseData = {
    email: clampString(user.email, 254),
    displayName: clampString(user.displayName || user.email?.split('@')[0] || 'Pengguna', 120),
    photoURL: clampString(user.photoURL, 500),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, baseData);
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        ...baseData,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const knownDocExists = new Map<string, boolean>();

export function clearCloudSyncCache(uid?: string): void {
  if (uid) {
    knownDocExists.delete(uid);
  } else {
    knownDocExists.clear();
  }
}

export async function fetchCloudProgress(uid: string): Promise<UserProgress | null> {
  const path = `users/${uid}/progress/main`;
  const ref = doc(db, 'users', uid, 'progress', 'main');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      knownDocExists.set(uid, false);
      return null;
    }
    knownDocExists.set(uid, true);
    const data = snap.data() as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      xp: typeof data.xp === 'number' ? data.xp : 0,
      dailyGoalXp: typeof data.dailyGoalXp === 'number' ? data.dailyGoalXp : 50,
      streakDays: typeof data.streakDays === 'number' ? data.streakDays : 0,
      lastActiveDate: typeof data.lastActiveDate === 'string' ? data.lastActiveDate : null,
      dailyXpLog: data.dailyXpLog ?? {},
      completedPathNodes: Array.isArray(data.completedPathNodes) ? data.completedPathNodes : [],
      completedDays: Array.isArray(data.completedDays) ? data.completedDays : [],
      masteredRadicals: Array.isArray(data.masteredRadicals) ? data.masteredRadicals : [],
      bestDecodeScore: data.bestDecodeScore ?? null,
      quizHistory: Array.isArray(data.quizHistory) ? data.quizHistory : [],
      mistakes: Array.isArray(data.mistakes) ? data.mistakes : [],
      hidePinyin: Boolean(data.hidePinyin),
      hideIndo: Boolean(data.hideIndo),
      activeReviewDay: typeof data.activeReviewDay === 'number' ? data.activeReviewDay : 1,
      flashcardStrength: data.flashcardStrength ?? {},
      readingProgress: data.readingProgress ?? {},
      forgottenWords: Array.isArray(data.forgottenWords) ? data.forgottenWords : [],
      masteredVocab: Array.isArray(data.masteredVocab) ? data.masteredVocab : [],
      vocabSrs: data.vocabSrs ?? {},
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(uid: string, progress: UserProgress): Promise<void> {
  const path = `users/${uid}/progress/main`;
  const ref = doc(db, 'users', uid, 'progress', 'main');
  const sanitized = sanitizeProgressPayload(uid, progress);

  try {
    let exists = knownDocExists.get(uid);
    if (exists === undefined) {
      const snap = await getDoc(ref);
      exists = snap.exists();
      knownDocExists.set(uid, exists);
    }

    if (exists) {
      const { ownerId: _ownerId, ...mutableFields } = sanitized;
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownDocExists.set(uid, true);
    }
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === 'not-found') {
      try {
        await setDoc(ref, {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        knownDocExists.set(uid, true);
        return;
      } catch (retryError) {
        handleFirestoreError(retryError, OperationType.WRITE, path);
      }
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
