export function encode(plaintext: string, passphrase: string): string {
  const bytes = Array.from(plaintext).map((ch, i) =>
    ch.charCodeAt(0) ^ passphrase.charCodeAt(i % passphrase.length)
  );
  return btoa(String.fromCharCode(...bytes));
}

export function decode(encoded: string, passphrase: string): string | null {
  try {
    const bytes = Array.from(atob(encoded)).map((ch, i) =>
      ch.charCodeAt(0) ^ passphrase.charCodeAt(i % passphrase.length)
    );
    const result = String.fromCharCode(...bytes);
    if (/^[\x20-\x7E\n\t]*$/.test(result)) return result;
    return null;
  } catch {
    return null;
  }
}

export function relativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
