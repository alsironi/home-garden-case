// Simple in-memory response cache with TTL (time-to-live) for API responses. 

// Entries are automatically invalidated after the TTL expires.
const TTL_MS = 30_000;

type Entry = { value: unknown; expiresAt: number };
const entries = new Map<string, Entry>();

export function readCache<T>(key: string): T | undefined {
  const entry = entries.get(key);
  if (!entry || entry.expiresAt <= Date.now()) {
    entries.delete(key); // drop the stale entry instead of keeping it around
    return undefined;
  }
  // The key is the URL, and a URL always returns the same type, so the cast is safe here.
  return entry.value as T;
}

export function writeCache(key: string, value: unknown): void {
  entries.set(key, { value, expiresAt: Date.now() + TTL_MS });
}

const inFlight = new Map<string, Promise<unknown>>();

// If the same URL is already loading, wait for that request instead of starting another.
export function shareInFlight<T>(key: string, load: () => Promise<T>): Promise<T> {
  const running = inFlight.get(key);
  if (running) {
    return running as Promise<T>;
  }
  const started = load().finally(() => inFlight.delete(key));
  inFlight.set(key, started);
  return started;
}

// Removes every entry whose key starts with the prefix, e.g. '/plants'.
export function invalidate(prefix: string): void {
  for (const key of entries.keys()) {
    if (key.startsWith(prefix)) {
      entries.delete(key);
    }
  }
}

// Used when the signed-in user changes, so nobody sees another user's data.
export function clearCache(): void {
  entries.clear();
  inFlight.clear();
}