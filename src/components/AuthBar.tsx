import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { formatAuthSetupError, isFirebaseConfigured } from "../lib/firebase";

/** Compact Google sign-in / account strip for page headers. */
export default function AuthBar({ className = "" }: { className?: string }) {
  const { user, loading, signInWithGoogle, signOutUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!isFirebaseConfigured()) return null;

  const onSignIn = async () => {
    setErr(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      setErr(formatAuthSetupError(e));
    } finally {
      setBusy(false);
    }
  };

  const onSignOut = async () => {
    setErr(null);
    setBusy(true);
    try {
      await signOutUser();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign out failed.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center gap-2 text-xs text-gray-500 ${className}`}>
        <span className="inline-block h-4 w-4 rounded-full border-2 border-gray-600 border-t-indigo-400 animate-spin" />
        Account…
      </div>
    );
  }

  if (user) {
    const label = user.displayName ?? user.email ?? "Signed in";
    return (
      <div className={`flex flex-col items-stretch sm:items-end gap-1 min-w-0 ${className}`}>
        <div className="flex items-center gap-2 justify-end min-w-0">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-8 w-8 rounded-full border border-gray-700 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : null}
          <span className="text-xs text-gray-500 truncate max-w-[140px] sm:max-w-[200px]" title={label}>
            {label}
          </span>
          <button
            type="button"
            onClick={() => void onSignOut()}
            disabled={busy}
            className="shrink-0 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 disabled:opacity-50"
          >
            Sign out
          </button>
        </div>
        {err && <p className="text-[10px] text-red-400 text-right">{err}</p>}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-stretch sm:items-end gap-1 ${className}`}>
      <button
        type="button"
        onClick={() => void onSignIn()}
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[40px] rounded-lg text-sm font-semibold bg-white text-gray-900 hover:bg-gray-100 border border-gray-200 disabled:opacity-50"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        {busy ? "…" : "Sign in with Google"}
      </button>
      {err && <p className="text-[10px] text-red-400 text-right max-w-[220px]">{err}</p>}
    </div>
  );
}
