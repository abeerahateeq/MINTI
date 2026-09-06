import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App safely (singleton)
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  FEEDBACK: 'feedback',
  BUG_REPORTS: 'bug_reports',
  DRAFTS: 'drafts',
  ARCHIVED_DRAFTS: 'archived_drafts',
  APP_HEALTH: 'app_health',
};

// Authorized administrator emails
export const ADMIN_EMAILS = [
  (import.meta.env.VITE_ADMIN_EMAIL || 'ebee6122007@gmail.com').toLowerCase(),
];

export function isUserAdmin(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return ADMIN_EMAILS.includes(clean);
}

/**
 * Log an aggregated app health metric record to Firestore
 */
export async function logAppHealthMetricToFirestore(metric: {
  activeUsers: number;
  totalInquiries: number;
  apiSuccessRate: number;
  avgLatencyMs: number;
  quotaStatus: string;
  reportedBy?: string;
  notes?: string;
}) {
  try {
    const healthCollection = collection(db, COLLECTIONS.APP_HEALTH);
    const docRef = await addDoc(healthCollection, {
      ...metric,
      timestamp: serverTimestamp(),
      isoTimestamp: new Date().toISOString(),
    });
    return { success: true, id: docRef.id };
  } catch (err) {
    return { success: false, error: err };
  }
}

/**
 * Fetch aggregated usage metrics and telemetry from Firestore
 */
export async function fetchAppHealthMetricsFromFirestore() {
  try {
    const usersSnap = await getDocs(collection(db, COLLECTIONS.USERS));
    const feedbackSnap = await getDocs(collection(db, COLLECTIONS.FEEDBACK));
    const bugSnap = await getDocs(collection(db, COLLECTIONS.BUG_REPORTS));
    const healthSnap = await getDocs(collection(db, COLLECTIONS.APP_HEALTH));

    const registeredUsers = usersSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const recentFeedback = feedbackSnap.docs.map((doc) => {
      const data = doc.data();
      let createdAtIso = new Date().toISOString();
      if (data.createdAt?.toDate) {
        createdAtIso = data.createdAt.toDate().toISOString();
      } else if (typeof data.createdAt === 'string') {
        createdAtIso = data.createdAt;
      } else if (data.clientTimestamp) {
        createdAtIso = data.clientTimestamp;
      }
      return {
        id: doc.id,
        ...data,
        createdAt: createdAtIso,
        status: data.status || 'new',
        rating: typeof data.rating === 'number' ? data.rating : 5,
        type: data.type || 'curriculum',
        message: data.message || '',
        userEmail: data.userEmail || (data.isGuest ? 'Guest Scholar' : 'Scholar'),
      };
    });

    // Sort feedback newest first so recent feedback is always at top
    recentFeedback.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const bugReports = bugSnap.docs.map((doc) => {
      const data = doc.data();
      let reportedAtIso = new Date().toISOString();
      if (data.reportedAt?.toDate) {
        reportedAtIso = data.reportedAt.toDate().toISOString();
      } else if (typeof data.reportedAt === 'string') {
        reportedAtIso = data.reportedAt;
      }
      return { id: doc.id, ...data, reportedAt: reportedAtIso };
    });
    const historicalMetrics = healthSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return {
      success: true,
      totalRegisteredUsers: registeredUsers.length,
      registeredUsers,
      totalFeedbackCount: recentFeedback.length,
      recentFeedback,
      totalBugReports: bugReports.length,
      bugReports,
      historicalMetrics,
    };
  } catch (error) {
    return {
      success: false,
      error,
      totalRegisteredUsers: 0,
      registeredUsers: [],
      totalFeedbackCount: 0,
      recentFeedback: [],
      totalBugReports: 0,
      bugReports: [],
      historicalMetrics: [],
    };
  }
}

/**
 * Perform genuine Firebase Google Sign-In with popup
 */
export async function loginWithGooglePopup(): Promise<{
  success: boolean;
  user?: {
    uid: string;
    displayName: string;
    email: string;
    avatarUrl?: string;
    isGuest: boolean;
  };
  error?: string;
  code?: string;
}> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const u = result.user;
    const userData = {
      uid: u.uid,
      displayName: u.displayName || (u.email ? u.email.split('@')[0] : 'Google Scholar'),
      email: u.email || '',
      avatarUrl: u.photoURL || undefined,
      isGuest: false,
    };
    return { success: true, user: userData };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Authentication with Google failed',
      code: err?.code,
    };
  }
}

/**
 * Sign out user from Firebase Auth
 */
export async function logOutFirebaseUser() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (err) {
    return { success: false, error: err };
  }
}

/**
 * Subscribe to Firebase Auth state updates
 */
export function subscribeToAuthChanges(callback: (user: any | null) => void) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Sync User to Firestore.
 * STRICT GUEST ISOLATION GUARANTEE:
 * If the user is in Guest mode or using guest@thinkingcopilot.app,
 * ZERO cloud operations occur. All data remains exclusively in the browser's localStorage.
 */
export async function syncUserToFirestore(user: {
  uid: string;
  displayName: string;
  email: string;
  isGuest?: boolean;
  xp?: number;
  level?: string;
  streak?: number;
}) {
  try {
    // 🛡️ Strict Guest Isolation: Never send guest user data to Firebase Firestore
    if (!user || user.isGuest || user.email === 'guest@thinkingcopilot.app' || user.uid.startsWith('usr-guest')) {
      return { success: true, guestMode: true, message: 'Guest profile activity strictly isolated to local browser storage.' };
    }

    const userDocRef = doc(db, COLLECTIONS.USERS, user.uid);
    await setDoc(
      userDocRef,
      {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        xp: user.xp || 140,
        level: user.level || 'Lv. 2 Socratic Thinker',
        streak: user.streak || 4,
        lastActive: serverTimestamp(),
      },
      { merge: true }
    );
    return { success: true, guestMode: false };
  } catch (error) {
    return { success: false, error };
  }
}

/**
 * Record feedback and bug reports in Firestore.
 * Used by our custom useFeedbackSubmission hook.
 */
export async function recordFeedbackToFirestore(feedbackData: {
  id?: string;
  rating: number;
  type: 'curriculum' | 'bug' | 'persona' | 'feature';
  message: string;
  userEmail?: string;
  draftTitle?: string;
  isGuest?: boolean;
}) {
  try {
    const feedbackCollection = collection(db, COLLECTIONS.FEEDBACK);
    const docRef = await addDoc(feedbackCollection, {
      ...feedbackData,
      createdAt: serverTimestamp(),
      source: 'Thinking Copilot Web Applet',
      status: 'submitted',
      clientTimestamp: new Date().toISOString(),
    });

    // If it's a bug report, catalog specifically in the bug_reports collection for instant dev alerts
    if (feedbackData.type === 'bug') {
      const bugCollection = collection(db, COLLECTIONS.BUG_REPORTS);
      await addDoc(bugCollection, {
        feedbackId: docRef.id,
        userEmail: feedbackData.userEmail || 'guest@thinkingcopilot.app',
        message: feedbackData.message,
        draftTitle: feedbackData.draftTitle || 'Untitled Draft',
        reportedAt: serverTimestamp(),
        severity: 'normal',
        status: 'new',
        resolved: false,
      });
    }

    return { success: true, docId: docRef.id };
  } catch (error) {
    return { success: false, error };
  }
}

/**
 * Update the review or resolution status of a feedback item in Firestore
 */
export async function updateFeedbackStatusInFirestore(
  feedbackId: string,
  status: 'new' | 'reviewed' | 'resolved',
  isBugReport = false
) {
  try {
    const colName = isBugReport ? COLLECTIONS.BUG_REPORTS : COLLECTIONS.FEEDBACK;
    const docRef = doc(db, colName, feedbackId);
    await setDoc(docRef, { status, resolved: status === 'resolved', updatedAt: serverTimestamp() }, { merge: true });
    return { success: true };
  } catch (err) {
    return { success: false, error: err };
  }
}

/**
 * Execute or trigger the automated 30-day draft archival job.
 * Optimizes Firestore active document limits and maintains sub-100ms dashboard speeds.
 */
export async function triggerDraftArchivalJob(): Promise<{
  success: boolean;
  message?: string;
  report?: any;
  error?: any;
}> {
  try {
    const res = await fetch('/api/admin/archive-inactive-drafts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    return data;
  } catch (error) {
    return { success: false, error };
  }
}

/**
 * Fetch archived drafts from Firestore.
 */
export async function fetchArchivedDraftsFromFirestore() {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.ARCHIVED_DRAFTS));
    const archivedDrafts = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return { success: true, count: archivedDrafts.length, drafts: archivedDrafts };
  } catch (error) {
    return { success: false, count: 0, drafts: [], error };
  }
}

/**
 * Restore an archived draft back into active drafts.
 */
export async function restoreArchivedDraft(draftId: string, draftData: any) {
  try {
    const activeRef = doc(db, COLLECTIONS.DRAFTS, draftId);
    await setDoc(activeRef, {
      ...draftData,
      updatedAt: new Date().toISOString(),
      restoredAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
}

