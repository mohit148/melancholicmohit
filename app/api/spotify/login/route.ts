import { NextResponse } from "next/server";

// Visit /api/spotify/login ONCE (while logged into your own Spotify account in the browser)
// to authorize the app and get a refresh token printed by the /callback route below.
// This route itself is not admin-gated on purpose (it's a one-time setup step run by you,
// locally, before the site has real visitors) — feel free to add auth back after setup.
const SCOPES = ["user-read-currently-playing", "user-read-playback-state", "user-read-recently-played"].join(" ");

export async function GET() {
  const params = new URLSearchParams({
    client_id: process.env.SPOTIFY_CLIENT_ID!,
    response_type: "code",
    redirect_uri: process.env.SPOTIFY_REDIRECT_URI!,
    scope: SCOPES
  });
  return NextResponse.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
}
