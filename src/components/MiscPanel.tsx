import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "firebase/auth";
import {
  addDoc,
  collection,
  enableNetwork,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { decode, encode } from "../utils/codec";
import { useAuth } from "../context/AuthContext";
import {
  formatAuthSetupError,
  formatFirestoreError,
  getFirebaseAuth,
  getFirestoreDb,
  isFirebaseConfigured,
} from "../lib/firebase";

/** Never shown in the UI. */
const MESSAGE_PASSPHRASE = "gawar";

const RELOCK_AFTER_MS = 10_000;

const ROOM_PREFIX = "nc75_";

function sanitizeRoomId(problemId: string): string {
  return (ROOM_PREFIX + problemId).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 400);
}

interface ChatMsg {
  id: string;
  from: "me" | "peer";
  cipher: string;
  ts: number;
}

interface Props {
  problemId: string;
  className?: string;
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function readMessageTs(raw: unknown): number {
  if (raw instanceof Timestamp) return raw.toMillis();
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  return Date.now();
}

export default function MiscPanel({ problemId, className = "" }: Props) {
  const [open, setOpen] = useState(true);
  const [live, setLive] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [decodeForId, setDecodeForId] = useState<string | null>(null);
  const [decodeInput, setDecodeInput] = useState("");
  const [decodeWrong, setDecodeWrong] = useState(false);
  const [signInBusy, setSignInBusy] = useState(false);
  const [netOnline, setNetOnline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine
  );

  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const roomId = useMemo(() => sanitizeRoomId(problemId), [problemId]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const relockTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  useEffect(() => {
    relockTimersRef.current.forEach((t) => clearTimeout(t));
    relockTimersRef.current.clear();
    setRevealed({});
    setDecodeForId(null);
    setDecodeInput("");
  }, [problemId]);

  useEffect(() => {
    return () => {
      relockTimersRef.current.forEach((t) => clearTimeout(t));
      relockTimersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const on = () => setNetOnline(true);
    const off = () => setNetOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const userUid = user?.uid ?? null;

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLive(false);
      setErr(null);
      setMessages([]);
      return;
    }
    if (!userUid) {
      setLive(false);
      setMessages([]);
      setErr(null);
      return;
    }

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void (async () => {
      const u = userRef.current;
      if (!u || u.uid !== userUid) return;

      const db = getFirestoreDb();
      if (!db) return;
      try {
        await u.getIdToken(true);
      } catch {
        if (!cancelled) {
          setLive(false);
          setErr("Could not refresh sign-in. Try signing out and back in.");
        }
        return;
      }
      if (cancelled) return;

      void enableNetwork(db).catch(() => {});
      if (!cancelled) setErr(null);
      if (cancelled) return;

      const col = collection(db, "rooms", roomId, "messages");
      const q = query(col);
      const uid = u.uid;

      unsub = onSnapshot(
        q,
        (snap) => {
          setLive(true);
          const next: ChatMsg[] = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data() as {
              cipher?: string;
              senderId?: string;
              ts?: unknown;
            };
            if (typeof d.cipher !== "string" || typeof d.senderId !== "string") return;
            const ts = readMessageTs(d.ts);
            next.push({
              id: docSnap.id,
              from: d.senderId === uid ? "me" : "peer",
              cipher: d.cipher,
              ts,
            });
          });
          next.sort((a, b) => a.ts - b.ts);
          setMessages(next);
        },
        (e) => {
          setLive(false);
          setErr(formatFirestoreError(e));
        }
      );
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [roomId, userUid]);

  const sendLine = useCallback(async () => {
    const text = draft.trim();
    const u = userRef.current ?? getFirebaseAuth()?.currentUser;
    if (!text || !u) return;
    const db = getFirestoreDb();
    if (!db) return;
    setErr(null);
    const cipher = encode(text, MESSAGE_PASSPHRASE);
    try {
      await u.getIdToken(true);
      await addDoc(collection(db, "rooms", roomId, "messages"), {
        cipher,
        senderId: u.uid,
        ts: serverTimestamp(),
      });
      setDraft("");
    } catch (e) {
      setErr(formatFirestoreError(e));
    }
  }, [draft, roomId]);

  const tryDecode = useCallback(
    (msg: ChatMsg) => {
      const key = decodeInput.trim();
      if (key !== MESSAGE_PASSPHRASE) {
        setDecodeWrong(true);
        setDecodeInput("");
        return;
      }
      const plain = decode(msg.cipher, MESSAGE_PASSPHRASE);
      if (plain !== null) {
        const msgId = msg.id;
        const existing = relockTimersRef.current.get(msgId);
        if (existing) clearTimeout(existing);
        setRevealed((r) => ({ ...r, [msgId]: plain }));
        setDecodeForId(null);
        setDecodeInput("");
        setDecodeWrong(false);
        const t = window.setTimeout(() => {
          relockTimersRef.current.delete(msgId);
          setRevealed((r) => {
            if (!(msgId in r)) return r;
            const next = { ...r };
            delete next[msgId];
            return next;
          });
        }, RELOCK_AFTER_MS);
        relockTimersRef.current.set(msgId, t);
      }
    },
    [decodeInput]
  );

  const onBubbleClick = (id: string) => {
    if (revealed[id]) return;
    setDecodeForId((prev) => (prev === id ? null : id));
    setDecodeInput("");
    setDecodeWrong(false);
  };

  const configured = isFirebaseConfigured();

  const onChatSignIn = async () => {
    setSignInBusy(true);
    setErr(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      setErr(formatAuthSetupError(e));
    } finally {
      setSignInBusy(false);
    }
  };

  return (
    <div
      className={`flex flex-col rounded-2xl border border-gray-700/90 bg-gray-900/50 overflow-hidden shadow-lg ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex shrink-0 items-center justify-between px-4 py-3 min-h-[48px] text-left bg-gray-800/60 border-b border-gray-700/80"
      >
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${live && configured && user ? "bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.6)]" : "bg-gray-600"}`}
            aria-hidden
          />
          <span className="font-semibold text-white">Test</span>
          {live && configured && user && (
            <span className="text-xs text-emerald-600/80 font-medium">live</span>
          )}
        </div>
        <span className="text-gray-500 text-sm">{open ? "▼" : "▶"}</span>
      </button>

      {open && (
        <div className="flex flex-col min-h-[320px] max-h-[min(70vh,520px)]">
          {!configured && (
            <div className="mx-3 mt-3 rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-2 text-xs text-amber-200/90">
              Add Firebase config to <code className="text-amber-100">.env</code> (see{" "}
              <code className="text-amber-100">.env.example</code>). Create a project → Firestore →
              paste web config → deploy rules from <code className="text-amber-100">firestore.rules</code>.
            </div>
          )}

          {configured && authLoading && (
            <div className="mx-3 mt-3 text-xs text-gray-500 flex items-center gap-2">
              <span className="inline-block h-4 w-4 rounded-full border-2 border-gray-600 border-t-indigo-400 animate-spin shrink-0" />
              Checking Google account…
            </div>
          )}

          {configured && !authLoading && !user && (
            <div className="mx-3 mt-3 rounded-xl border border-indigo-500/30 bg-indigo-950/40 px-3 py-3 text-sm text-indigo-100/95 space-y-2">
              <p className="text-xs text-indigo-200/90">
                Sign in with Google to load and send encoded messages in this room.
              </p>
              <button
                type="button"
                onClick={() => void onChatSignIn()}
                disabled={signInBusy}
                className="w-full min-h-[44px] rounded-lg bg-white text-gray-900 font-semibold text-sm hover:bg-gray-100 disabled:opacity-50"
              >
                {signInBusy ? "…" : "Sign in with Google"}
              </button>
            </div>
          )}

          {configured && user && !netOnline && (
            <div className="mx-3 mt-3 rounded-xl border border-sky-500/30 bg-sky-950/40 px-3 py-2 text-xs text-sky-100/95">
              You’re offline. You can still write messages — they stay on this device and{
              " "}
              <strong>send through Firebase</strong> when you’re back online. The other person will
              see them after sync (no peer-to-peer connection).
            </div>
          )}

          {configured && user && netOnline && !live && !err && (
            <div className="mx-3 mt-3 rounded-xl border border-amber-500/20 bg-amber-950/30 px-3 py-2 text-xs text-amber-100/90">
              Connecting to test… If this persists, deploy Firestore rules and confirm both people use
              the same problem page and the same Firebase project.
            </div>
          )}

          {configured && user && err && (
            <div className="mx-3 mt-3 rounded-xl border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-200">
              {err}
            </div>
          )}

          {configured && user && (
            <div className="mx-3 mt-2 space-y-0.5 text-[10px] text-gray-600 font-mono break-all">
              <p title="Same problem page = same room.">
                Room: {roomId}
              </p>
              {import.meta.env.VITE_FIREBASE_PROJECT_ID ? (
                <p
                  className="text-gray-500"
                  title="Both browsers must show the same project id (same .env / same hosting deploy)."
                >
                  Firebase project: {import.meta.env.VITE_FIREBASE_PROJECT_ID}
                </p>
              ) : null}
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-gray-950/40">
            {messages.length === 0 && configured && user && (
              <p className="text-center text-sm text-gray-500 py-8">
                No messages yet. Say hello — same problem page + same room id above. Messages sync via
                Firebase (cloud), not P2P.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex w-full ${m.from === "me" ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[min(92%,420px)] space-y-1">
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 shadow-md ${
                      m.from === "me"
                        ? "bg-indigo-600 text-white rounded-br-md"
                        : "bg-gray-800 text-gray-100 border border-gray-700 rounded-bl-md"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onBubbleClick(m.id)}
                      className="w-full text-left"
                    >
                      {revealed[m.id] != null ? (
                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                          {revealed[m.id]}
                        </p>
                      ) : (
                        <p className="font-mono text-[11px] leading-snug break-all opacity-90">
                          {m.cipher}
                        </p>
                      )}
                      {revealed[m.id] == null && (
                        <p className="mt-1.5 text-[10px] opacity-70">Tap to unlock</p>
                      )}
                    </button>
                  </div>
                  <div
                    className={`flex items-center gap-2 px-1 ${m.from === "me" ? "justify-end" : "justify-start"}`}
                  >
                    <span className="text-[10px] text-gray-600">
                      {m.from === "me" ? "You" : "Other"} · {formatTime(m.ts)}
                    </span>
                  </div>

                  {decodeForId === m.id && revealed[m.id] == null && (
                    <div className="rounded-xl border border-gray-700 bg-gray-900 p-2 space-y-2">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          type="password"
                          autoComplete="off"
                          value={decodeInput}
                          onChange={(e) => {
                            setDecodeInput(e.target.value);
                            setDecodeWrong(false);
                          }}
                          onKeyDown={(e) => e.key === "Enter" && tryDecode(m)}
                          placeholder="Password"
                          className="min-h-[40px] flex-1 rounded-lg border border-gray-600 bg-gray-950 px-2 py-1.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => tryDecode(m)}
                          className="min-h-[40px] shrink-0 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                        >
                          Unlock
                        </button>
                      </div>
                      {decodeWrong && (
                        <p className="text-[10px] text-red-400">Does not match.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="shrink-0 border-t border-gray-700/80 bg-gray-900/90 p-3">
            <div className="flex gap-2 items-end">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendLine();
                  }
                }}
                placeholder={
                  !configured
                    ? "Configure Firebase first"
                    : !user
                      ? "Sign in to send…"
                      : "Message…"
                }
                disabled={!configured || !user}
                rows={2}
                className="flex-1 min-h-[48px] max-h-28 rounded-xl border border-gray-700 bg-gray-950 px-3 py-2.5 text-base sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 disabled:opacity-40 resize-y"
              />
              <button
                type="button"
                onClick={() => void sendLine()}
                disabled={!draft.trim() || !configured || !user}
                className="min-h-[48px] shrink-0 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
              >
                Send
              </button>
            </div>
            <p className="mt-2 text-[10px] text-gray-600">
              Test goes through <strong className="text-gray-500 font-medium">Firebase</strong> (cloud
              database), not a peer-to-peer connection. Offline? Messages queue and sync when you’re
              back online. Encrypted in storage; tap a bubble and enter the password to read — plaintext
              hides again after 10 seconds.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
