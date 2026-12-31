import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  initializeFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  orderBy,
  serverTimestamp,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  Book,
  QrLink,
  UnitProgress,
  QuizResult,
  VocabMastery,
  SpeakingLog,
  UserProfile,
  StudentRecord,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
    ignoreUndefinedProperties: true,
  },
  firebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAPPED_ADMIN_EMAIL = 'english775128519@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  const hasValidConfig = Boolean(
    firebaseConfig.projectId &&
      firebaseConfig.apiKey &&
      firebaseConfig.appId &&
      firebaseConfig.firestoreDatabaseId
  );

  if (!hasValidConfig) {
    console.error('Please check your Firebase configuration.');
    return;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    const message = error instanceof Error ? error.message : String(error);

    if (
      code === 'unavailable' ||
      message.includes('the client is offline') ||
      message.includes('Could not reach Cloud Firestore')
    ) {
      console.warn(
        'Cloud Firestore is temporarily unreachable on this network; continuing safely with local storage.'
      );
      return;
    }
    // permission-denied on /test/connection confirms the live backend & security rules responded.
  }
}

export function isAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email === BOOTSTRAPPED_ADMIN_EMAIL;
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return firebaseSignOut(auth);
}

export async function ensureUserDocs(user: User): Promise<UserProfile> {
  const profilePath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  try {
    const profileRef = doc(db, 'users', user.uid);
    const snap = await getDoc(profileRef);
    let profile: UserProfile;

    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName: (user.displayName || user.email?.split('@')[0] || 'Student').slice(0, 120),
        photoURL: (user.photoURL || '').slice(0, 400),
        preferredLang: 'en' as const,
        currentLevel: 'A1' as const,
        streakDays: 1,
        totalMinutes: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(profileRef, payload);
      profile = {
        uid: user.uid,
        displayName: payload.displayName,
        photoURL: payload.photoURL,
        preferredLang: payload.preferredLang,
        currentLevel: payload.currentLevel,
        streakDays: 1,
        totalMinutes: 0,
      };
    } else {
      const d = snap.data();
      profile = {
        uid: d.uid,
        displayName: d.displayName,
        photoURL: d.photoURL,
        preferredLang: d.preferredLang || 'en',
        currentLevel: d.currentLevel || 'A1',
        streakDays: d.streakDays || 1,
        totalMinutes: d.totalMinutes || 0,
      };
    }

    const privateRef = doc(db, 'users', user.uid, 'private', 'info');
    const privSnap = await getDoc(privateRef);
    if (!privSnap.exists() && user.email) {
      await setDoc(privateRef, {
        uid: user.uid,
        email: user.email.slice(0, 254),
        subscriptionPlan: 'free',
        subscriptionStatus: 'active',
        updatedAt: serverTimestamp(),
      });
      profile.email = user.email;
      profile.subscriptionPlan = 'free';
      profile.subscriptionStatus = 'active';
    } else if (privSnap.exists()) {
      const pd = privSnap.data();
      profile.email = pd.email;
      profile.subscriptionPlan = pd.subscriptionPlan;
      profile.subscriptionStatus = pd.subscriptionStatus;
    }

    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath} | ${privatePath}`);
  }
}

export async function fetchPublishedBooks(): Promise<Book[]> {
  try {
    const q = query(collection(db, 'books'), where('published', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Book).sort((a, b) => a.order - b.order);
  } catch (error) {
    console.warn('Could not load Firestore books, using bundled curriculum.', error);
    return [];
  }
}

export async function fetchRemoteUnits(): Promise<Array<Record<string, unknown>>> {
  try {
    const q = query(collection(db, 'units'), where('unitNumber', '>=', 1), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Record<string, unknown>);
  } catch (error) {
    console.warn('Could not load Firestore unit overrides, using bundled book content.', error);
    return [];
  }
}

export async function fetchRemoteQrLinks(): Promise<QrLink[]> {
  try {
    const q = query(collection(db, 'qrLinks'), where('unitId', '!=', ''), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as QrLink);
  } catch (error) {
    console.warn('Could not load Firestore qrLinks, using bundled links.', error);
    return [];
  }
}

export async function saveBookAdmin(book: Book, adminUid: string) {
  const path = `books/${book.id}`;
  try {
    await setDoc(doc(db, 'books', book.id), {
      id: book.id.slice(0, 64),
      code: book.code.slice(0, 16),
      title: book.title.slice(0, 140),
      titleAr: (book.titleAr || '').slice(0, 140),
      level: book.level.slice(0, 40),
      cefr: book.cefr.slice(0, 16),
      subtitle: (book.subtitle || '').slice(0, 200),
      description: (book.description || '').slice(0, 1000),
      coverImage: (book.coverImage || '').slice(0, 400),
      order: book.order,
      totalUnits: book.totalUnits,
      published: book.published,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTopicOverrideAdmin(
  payload: {
    id: string;
    bookId: string;
    unitNumber: number;
    title: string;
    titleAr: string;
    topic: string;
    pageRange: string;
    qrSlug: string;
    intro: string;
    introAr: string;
    vocabulary: Array<Record<string, unknown>>;
  },
  adminUid: string
) {
  const path = `units/${payload.id}`;
  try {
    await setDoc(doc(db, 'units', payload.id), {
      id: payload.id.slice(0, 80),
      bookId: payload.bookId.slice(0, 64),
      unitNumber: payload.unitNumber,
      title: payload.title.slice(0, 140),
      titleAr: (payload.titleAr || '').slice(0, 140),
      topic: (payload.topic || '').slice(0, 200),
      pageRange: (payload.pageRange || '').slice(0, 40),
      qrSlug: payload.qrSlug.slice(0, 80),
      intro: (payload.intro || '').slice(0, 1200),
      introAr: (payload.introAr || '').slice(0, 1200),
      imageUrl: '',
      audioUrl: '',
      objectives: [],
      vocabulary: payload.vocabulary.slice(0, 60),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveQrLinkAdmin(link: QrLink, adminUid: string) {
  const path = `qrLinks/${link.slug}`;
  try {
    await setDoc(doc(db, 'qrLinks', link.slug), {
      slug: link.slug.slice(0, 80),
      bookId: link.bookId.slice(0, 64),
      unitId: link.unitId.slice(0, 80),
      section: link.section,
      label: link.label.slice(0, 160),
      labelAr: (link.labelAr || '').slice(0, 160),
      pageNumber: link.pageNumber || 1,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteQrLinkAdmin(slug: string) {
  const path = `qrLinks/${slug}`;
  try {
    await deleteDoc(doc(db, 'qrLinks', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logQrScan(slug: string, unitId: string, uid: string) {
  const id = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'qrScans', id), {
      slug: slug.slice(0, 80),
      unitId: unitId.slice(0, 80),
      uid,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking scan telemetry
  }
}

export async function fetchUserProgress(uid: string) {
  try {
    const [progSnap, quizSnap, vocabSnap, speakSnap] = await Promise.all([
      getDocs(query(collection(db, 'users', uid, 'progress'), where('uid', '==', uid), limit(100))),
      getDocs(
        query(
          collection(db, 'users', uid, 'quizResults'),
          where('uid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ),
      getDocs(query(collection(db, 'users', uid, 'vocabMastery'), where('uid', '==', uid), limit(200))),
      getDocs(
        query(
          collection(db, 'users', uid, 'speakingLogs'),
          where('uid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ),
    ]);

    const progressMap: Record<string, UnitProgress> = {};
    progSnap.docs.forEach((d) => {
      const data = d.data();
      progressMap[d.id] = {
        unitId: data.unitId,
        bookId: data.bookId,
        completedSections: data.completedSections || [],
        completed: Boolean(data.completed),
        bestQuizScore: Number(data.bestQuizScore || 0),
        lastSection: data.lastSection || 'overview',
        timeSpentMinutes: Number(data.timeSpentMinutes || 0),
        updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });

    const quizResults: QuizResult[] = quizSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        unitId: data.unitId,
        bookId: data.bookId,
        quizType: data.quizType,
        score: data.score,
        total: data.total,
        percentage: data.percentage,
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });

    const vocabMastery: Record<string, VocabMastery> = {};
    vocabSnap.docs.forEach((d) => {
      const data = d.data();
      vocabMastery[d.id] = {
        unitId: data.unitId,
        word: data.word,
        box: data.box,
        reviews: data.reviews,
        nextReviewDays: data.nextReviewDays,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });

    const speakingLogs: SpeakingLog[] = speakSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        unitId: data.unitId,
        targetSentence: data.targetSentence,
        transcript: data.transcript,
        score: data.score,
        feedback: data.feedback,
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    });

    return { progressMap, quizResults, vocabMastery, speakingLogs };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/*`);
  }
}

export async function saveUnitProgressRemote(uid: string, progress: UnitProgress) {
  const path = `users/${uid}/progress/${progress.unitId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'progress', progress.unitId), {
      uid,
      unitId: progress.unitId,
      bookId: progress.bookId,
      completedSections: progress.completedSections.slice(0, 20),
      completed: progress.completed,
      bestQuizScore: Math.max(0, Math.min(100, Math.round(progress.bestQuizScore))),
      lastSection: progress.lastSection.slice(0, 40),
      timeSpentMinutes: Math.max(0, Math.round(progress.timeSpentMinutes || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveQuizResultRemote(uid: string, result: QuizResult) {
  const path = `users/${uid}/quizResults/${result.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'quizResults', result.id), {
      uid,
      unitId: result.unitId,
      bookId: result.bookId,
      quizType: result.quizType,
      score: Math.max(0, result.score),
      total: Math.max(1, result.total),
      percentage: Math.max(0, Math.min(100, Math.round(result.percentage))),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveVocabMasteryRemote(uid: string, cardKey: string, mastery: VocabMastery) {
  const safeKey = cardKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  const path = `users/${uid}/vocabMastery/${safeKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'vocabMastery', safeKey), {
      uid,
      unitId: mastery.unitId,
      word: mastery.word.slice(0, 80),
      box: Math.max(0, Math.min(5, mastery.box)),
      reviews: Math.max(0, mastery.reviews),
      nextReviewDays: Math.max(0, Math.min(365, mastery.nextReviewDays)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSpeakingLogRemote(uid: string, log: SpeakingLog) {
  const path = `users/${uid}/speakingLogs/${log.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'speakingLogs', log.id), {
      uid,
      unitId: log.unitId,
      targetSentence: log.targetSentence.slice(0, 400),
      transcript: log.transcript.slice(0, 400),
      score: Math.max(0, Math.min(100, Math.round(log.score))),
      feedback: log.feedback.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllStudentsAdmin(): Promise<StudentRecord[]> {
  try {
    const usersSnap = await getDocs(query(collection(db, 'users'), limit(50)));
    const rows: StudentRecord[] = [];
    for (const d of usersSnap.docs) {
      const u = d.data();
      let email = '';
      let subscriptionPlan: 'free' | 'student' | 'institute' = 'free';
      let subscriptionStatus: 'active' | 'paused' | 'expired' = 'active';
      try {
        const priv = await getDoc(doc(db, 'users', d.id, 'private', 'info'));
        if (priv.exists()) {
          const pd = priv.data();
          email = pd.email || '';
          subscriptionPlan = pd.subscriptionPlan || 'free';
          subscriptionStatus = pd.subscriptionStatus || 'active';
        }
      } catch {
        // Ignore missing private doc
      }
      rows.push({
        uid: d.id,
        displayName: u.displayName || 'Student',
        email,
        currentLevel: u.currentLevel || 'A1',
        streakDays: u.streakDays || 0,
        totalMinutes: u.totalMinutes || 0,
        subscriptionPlan,
        subscriptionStatus,
      });
    }
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateStudentSubscriptionAdmin(
  uid: string,
  subscriptionPlan: 'free' | 'student' | 'institute',
  subscriptionStatus: 'active' | 'paused' | 'expired'
) {
  const path = `users/${uid}/private/info`;
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      subscriptionPlan,
      subscriptionStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchQrScansCountAdmin(): Promise<Record<string, number>> {
  try {
    const snap = await getDocs(query(collection(db, 'qrScans'), limit(200)));
    const counts: Record<string, number> = {};
    snap.docs.forEach((d) => {
      const slug = d.data().slug as string;
      counts[slug] = (counts[slug] || 0) + 1;
    });
    return counts;
  } catch {
    return {};
  }
}
