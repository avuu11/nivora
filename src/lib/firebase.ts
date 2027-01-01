import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const isFirebaseConfigured = Boolean(
  firebaseConfig &&
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== 'remixed-project-id'
);

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogle(rememberMe = true) {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  return signInWithPopup(auth, googleAuthProvider);
}

export async function signInWithEmail(
  email: string,
  password: string,
  rememberMe = true
) {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName?: string
) {
  await setPersistence(auth, browserLocalPersistence);
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName && displayName.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim() });
  }
  return credential;
}

export async function sendResetEmail(email: string) {
  return sendPasswordResetEmail(auth, email.trim());
}

export const logOut = () => signOut(auth);

export function formatFirebaseAuthError(err: unknown): {
  message: string;
  cancelled?: boolean;
} {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return { message: '', cancelled: true };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        message: 'Incorrect email or password. Please check your details and try again.',
      };
    case 'auth/invalid-email':
      return { message: 'Please enter a valid email address.' };
    case 'auth/email-already-in-use':
      return {
        message: 'An account already exists with this email. Try logging in instead.',
      };
    case 'auth/weak-password':
      return {
        message: 'Please choose a stronger password with at least 6 characters.',
      };
    case 'auth/too-many-requests':
      return {
        message: 'Too many attempts. Please wait a few minutes before trying again.',
      };
    case 'auth/popup-blocked':
      return {
        message: 'The sign-in window was blocked by your browser. Please allow pop-ups and retry.',
      };
    case 'auth/network-request-failed':
      return {
        message: 'Network error while reaching authentication servers. Please try again.',
      };
    case 'auth/operation-not-allowed':
      return {
        message:
          'Email/password sign-in is not enabled yet in this Firebase project. Enable "Email/Password" in Firebase Console → Authentication → Sign-in method, or use Continue with Google.',
      };
    case 'auth/configuration-not-found':
    case 'auth/unauthorized-domain':
      return {
        message:
          'This domain or sign-in method is awaiting Firebase Authentication configuration.',
      };
    default:
      return {
        message: 'We could not complete authentication right now. Please try again.',
      };
  }
}

export async function getAuthToken(): Promise<string | null> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
