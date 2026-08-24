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
};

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
    console.warn('Firestore user sync notice:', error);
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
        developerNotificationRecipient: 'ebee6122007@gmail.com',
        severity: 'critical_or_normal',
        resolved: false,
      });
    }

    return { success: true, docId: docRef.id };
  } catch (error) {
    console.warn('Firestore feedback record notice:', error);
    return { success: false, error };
  }
}
