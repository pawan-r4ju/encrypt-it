import { getApp, initializeApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, initializeFirestore, type Firestore } from "firebase/firestore";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined,
};

/** Auth requires apiKey, projectId, appId, and a valid authDomain (default: `{projectId}.firebaseapp.com`). */
export function isFirebaseConfigured(): boolean {
  return Boolean(
    config.apiKey?.trim().length &&
      config.projectId?.trim().length &&
      config.appId?.trim().length
  );
}

/** Firebase Auth needs this; if `.env` omits it, use the standard default for the project. */
function effectiveAuthDomain(): string {
  const fromEnv = config.authDomain?.trim();
  if (fromEnv) return fromEnv;
  return `${config.projectId!.trim()}.firebaseapp.com`;
}

let cachedDb: Firestore | null = null;
let cachedDbForAppName: string | null = null;
let cachedAuth: Auth | null = null;
let cachedAuthForAppName: string | null = null;
let cachedAnalytics: Analytics | null = null;
let cachedAnalyticsForAppName: string | null = null;

/**
 * Always use a named app — never `getApp()` / `[DEFAULT]`.
 * Hosting snippets, extensions, or other scripts often claim `[DEFAULT]` with a
 * different config than this build's `VITE_*` vars, which breaks Auth ↔ Firestore pairing.
 */
function firebaseAppName(): string {
  const pid = config.projectId!.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
  return `youme_${pid}`;
}

function getOrCreateApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null;

  const name = firebaseAppName();
  const options = {
    apiKey: config.apiKey!,
    authDomain: effectiveAuthDomain(),
    projectId: config.projectId!,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
    appId: config.appId!,
    measurementId: config.measurementId,
  };

  try {
    return getApp(name);
  } catch {
    try {
      return initializeApp(options, name);
    } catch {
      return getApp(name);
    }
  }
}

export function getFirestoreDb(): Firestore | null {
  const app = getOrCreateApp();
  if (!app) return null;
  if (cachedDb && cachedDbForAppName === app.name) return cachedDb;
  cachedDbForAppName = app.name;
  try {
    // Auto long-polling can mis-detect on some networks so remote listener updates
    // never merge (each user only sees their own writes). Prefer WebChannel; if chat
    // breaks behind a strict proxy, use experimentalForceLongPolling (not both).
    cachedDb = initializeFirestore(app, {
      experimentalAutoDetectLongPolling: false,
    });
  } catch {
    cachedDb = getFirestore(app);
  }
  return cachedDb;
}

export function getFirebaseAuth(): Auth | null {
  const app = getOrCreateApp();
  if (!app) return null;
  if (cachedAuth && cachedAuthForAppName === app.name) return cachedAuth;
  cachedAuthForAppName = app.name;
  cachedAuth = getAuth(app);
  return cachedAuth;
}

/** Google Analytics (optional; only in browser when supported). */
export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  const app = getOrCreateApp();
  if (!app || typeof window === "undefined") return null;
  if (!config.measurementId) return null;
  if (cachedAnalytics && cachedAnalyticsForAppName === app.name) return cachedAnalytics;
  const ok = await isSupported().catch(() => false);
  if (!ok) return null;
  try {
    cachedAnalyticsForAppName = app.name;
    cachedAnalytics = getAnalytics(app);
    return cachedAnalytics;
  } catch {
    return null;
  }
}

/** User-facing text when Google sign-in fails (e.g. auth/configuration-not-found). */
export function formatAuthSetupError(err: unknown): string {
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code: string }).code)
      : "";
  if (code === "auth/configuration-not-found") {
    const pid = config.projectId?.trim();
    const authHome = pid
      ? `https://console.firebase.google.com/project/${encodeURIComponent(pid)}/authentication`
      : "https://console.firebase.google.com/";
    return [
      "Firebase Authentication is not set up for this project yet (Firestore can work before Auth does).",
      `Open: ${authHome}`,
      'Click "Get started" if you see it. Then Sign-in method → Google → On → Save. Wait a minute, refresh this app, and try again.',
    ].join(" ");
  }
  return err instanceof Error ? err.message : "Sign-in failed.";
}

function firestoreErrCode(err: unknown): string {
  return err && typeof err === "object" && "code" in err
    ? String((err as { code: string }).code)
    : "";
}

/** User-facing text for Firestore listen/write failures. */
export function formatFirestoreError(err: unknown): string {
  const code = firestoreErrCode(err);
  if (code === "permission-denied") {
    return [
      "Firestore permission denied.",
      "Deploy rules: firebase deploy --only firestore:rules",
      "Sign in with Google on both devices and use the same Firebase project (see chat panel).",
    ].join(" ");
  }
  if (code === "failed-precondition") {
    return "Firestore rejected the query (failed-precondition). Open Firebase Console → Firestore → Indexes if an index link appears in the browser devtools console.";
  }
  if (code === "unavailable") {
    return "Firestore is temporarily unavailable. Check your network and try again.";
  }
  if (code === "deadline-exceeded") {
    return "Server did not confirm your message in time. Check network, deploy firestore.rules, and that both users use the same Firebase project.";
  }
  return err instanceof Error ? err.message : "Firestore error.";
}
