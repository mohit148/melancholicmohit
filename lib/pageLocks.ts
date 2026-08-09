// Used by middleware.ts (Edge runtime) to decide whether a public page route is
// locked. Plain fetch against Supabase's REST API rather than supabase-js, to
// keep middleware's bundle small — and a short in-memory cache so a locked-page
// check doesn't cost a network round trip on every single request. The cache is
// per-instance and best-effort: worst case a toggle in /admin takes up to
// CACHE_MS to take effect, which is fine for a personal site.
const CACHE_MS = 15000;
let cache: { lockedKeys: Set<string>; fetchedAt: number } | null = null;

export async function getLockedPageKeys(): Promise<Set<string>> {
  if (cache && Date.now() - cache.fetchedAt < CACHE_MS) return cache.lockedKeys;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return new Set();

  try {
    const res = await fetch(`${url}/rest/v1/page_locks?select=page_key,locked&locked=is.true`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      // Middleware fetches aren't cached by Next's fetch cache by default, but be explicit.
      cache: "no-store"
    });
    if (!res.ok) return cache?.lockedKeys ?? new Set();
    const rows: { page_key: string }[] = await res.json();
    const lockedKeys = new Set(rows.map((r) => r.page_key));
    cache = { lockedKeys, fetchedAt: Date.now() };
    return lockedKeys;
  } catch {
    // Network hiccup — fall back to the previous cache (or "nothing locked")
    // rather than accidentally locking every page out.
    return cache?.lockedKeys ?? new Set();
  }
}

// Maps a request pathname to the page_key used in the page_locks table.
// Matches on prefix so nested routes (e.g. /moments/2026/june) inherit
// their parent page's lock state.
export const LOCKABLE_PAGES: { prefix: string; key: string }[] = [
  { prefix: "/mood", key: "mood" },
  { prefix: "/things", key: "things" },
  { prefix: "/moments", key: "moments" },
  { prefix: "/sketchbook", key: "sketchbook" },
  { prefix: "/books", key: "books" },
  { prefix: "/goals", key: "goals" }
];
