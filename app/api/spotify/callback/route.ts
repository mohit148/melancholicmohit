import { NextRequest, NextResponse } from "next/server";

// Exchanges the ?code=... from Spotify for an access + refresh token, and shows you the
// refresh token to copy into SPOTIFY_REFRESH_TOKEN in your env. One-time setup only.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.json({ error: "missing code" }, { status: 400 });

  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.SPOTIFY_REDIRECT_URI!
    })
  });

  const data = await res.json();
  if (!res.ok) return NextResponse.json(data, { status: 500 });

  return new NextResponse(
    `<pre style="font-family:monospace; padding:2rem; white-space:pre-wrap;">
Copy this into SPOTIFY_REFRESH_TOKEN in your .env.local, then restart the dev server:

${data.refresh_token}
</pre>`,
    { headers: { "content-type": "text/html" } }
  );
}
