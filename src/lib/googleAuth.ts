import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export const GOOGLE_TASKS_SCOPES = ['https://www.googleapis.com/auth/tasks'];

function createGoogleProvider(): GoogleAuthProvider {
  const p = new GoogleAuthProvider();
  GOOGLE_TASKS_SCOPES.forEach((scope) => p.addScope(scope));
  p.setCustomParameters({ prompt: 'consent' });
  return p;
}

let isSigningIn = false;
// Strictly in-memory OAuth access token storage (never localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export function formatGoogleAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const host =
    typeof window !== 'undefined' ? window.location.hostname : 'dit domein';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Dit webadres (${host}) is nog niet toegestaan in Firebase Authentication. Voeg "${host}" toe onder Authentication → Settings → Authorized domains in de Firebase Console, of open de app via de standaard gepubliceerde link.`;
    case 'auth/popup-blocked':
      return 'Je browser blokkeerde het Google-inlogvenster. Gebruik de knop "Inloggen via omleiding" hieronder of sta pop-ups toe.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Het Google-inlogvenster is gesloten voordat het inloggen was afgerond. Probeer het opnieuw.';
    case 'auth/access-denied':
      return 'Toegang geweigerd. Geef toestemming voor Google Tasks, of controleer als docent of het OAuth-toestemmingsscherm op Published / Internal staat voor studenten.';
    case 'auth/network-request-failed':
      return 'Geen stabiele internetverbinding tijdens het inloggen met Google. Controleer je verbinding en probeer het opnieuw.';
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return 'Inloggen met Google is mislukt. Probeer het opnieuw.';
  }
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
  onRedirectError?: (message: string) => void
) => {
  let disposed = false;

  // Handle return from signInWithRedirect (especially on mobile QR browsers)
  getRedirectResult(auth)
    .then((result) => {
      if (disposed || !result) return;
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        cachedAccessToken = credential.accessToken;
        onAuthSuccess?.(result.user, cachedAccessToken);
      }
    })
    .catch((err) => {
      if (disposed) return;
      console.error('Google Redirect Sign-In error:', err);
      onRedirectError?.(formatGoogleAuthError(err));
    });

  const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });

  return () => {
    disposed = true;
    unsubscribe();
  };
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  const provider = createGoogleProvider();
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Kan geen toegangstoken ophalen voor Google Tasks.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';

    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, provider);
      return null;
    }

    console.error('Google Sign-In error:', error);
    throw new Error(formatGoogleAuthError(error));
  } finally {
    isSigningIn = false;
  }
};

export const googleSignInRedirect = async (): Promise<void> => {
  const provider = createGoogleProvider();
  try {
    isSigningIn = true;
    await signInWithRedirect(auth, provider);
  } catch (error) {
    console.error('Google Redirect error:', error);
    throw new Error(formatGoogleAuthError(error));
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const clearCachedToken = () => {
  cachedAccessToken = null;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};
