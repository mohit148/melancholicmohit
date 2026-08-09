// Spotify "now playing" helper. Uses a long-lived refresh token (obtained once via the
// /api/spotify/login one-time flow) to mint short-lived access tokens server-side.
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_URL = "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_URL = "https://api.spotify.com/v1/me/player/recently-played?limit=1";

async function getAccessToken() {
  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN!
    }),
    cache: "no-store"
  });

  if (!res.ok) {
    throw new Error(`Spotify token refresh failed: ${res.status}`);
  }
  const data = await res.json();
  return data.access_token as string;
}

type LastPlayed = { track: string; artist: string; albumArt: string | null; url: string } | null;

export type NowPlaying =
  | {
      isPlaying: true;
      track: string;
      artist: string;
      albumArt: string | null;
      url: string;
      progressMs: number;
      durationMs: number;
    }
  | { isPlaying: false; lastPlayed: LastPlayed };

// Requires the "user-read-recently-played" scope in addition to the two the login
// route already asks for — if the current refresh token predates that scope being
// added, this call 401s and we just fall back to lastPlayed: null (re-run
// /api/spotify/login once to pick up the new scope and get a fresh refresh token).
async function getLastPlayed(accessToken: string): Promise<LastPlayed> {
  try {
    const res = await fetch(RECENTLY_PLAYED_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store"
    });
    if (!res.ok) {
      // Logged server-side (check your `npm run dev` terminal) rather than
      // surfaced to the page — a 403 here almost always means the refresh
      // token was issued before "user-read-recently-played" was added to the
      // requested scopes. Re-run /api/spotify/login once to fix it.
      const body = await res.text();
      console.error(`[spotify] recently-played request failed: ${res.status} ${body}`);
      return null;
    }
    const data = await res.json();
    const item = data?.items?.[0]?.track;
    if (!item) return null;
    return {
      track: item.name,
      artist: item.artists.map((a: any) => a.name).join(", "),
      albumArt: item.album?.images?.[0]?.url ?? null,
      url: item.external_urls?.spotify ?? "#"
    };
  } catch (err) {
    console.error("[spotify] recently-played request threw:", err);
    return null;
  }
}

export async function getNowPlaying(): Promise<NowPlaying> {
  if (!process.env.SPOTIFY_REFRESH_TOKEN) {
    return { isPlaying: false, lastPlayed: null };
  }
  const accessToken = await getAccessToken();

  const res = await fetch(NOW_PLAYING_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store"
  });

  if (res.status === 204 || res.status > 400) {
    return { isPlaying: false, lastPlayed: await getLastPlayed(accessToken) };
  }

  const data = await res.json();
  if (!data || !data.item || !data.is_playing) {
    return { isPlaying: false, lastPlayed: await getLastPlayed(accessToken) };
  }

  return {
    isPlaying: true,
    track: data.item.name,
    artist: data.item.artists.map((a: any) => a.name).join(", "),
    albumArt: data.item.album?.images?.[0]?.url ?? null,
    url: data.item.external_urls?.spotify ?? "#",
    progressMs: data.progress_ms ?? 0,
    durationMs: data.item.duration_ms ?? 0
  };
}
