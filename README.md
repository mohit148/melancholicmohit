# a quiet index — dynamic build

Next.js (App Router) + Supabase rebuild of the static site, with:

- `/admin` — password-protected admin area to add/edit books, sketches, journal/blog
  entries, and the editable copy on mood/goals/things.
- Homepage sections (listening, reading, recent moment, latest journal) now pull live
  from the database + Spotify.
- `/moments` — timeline: year list → click a year → months → click a month → entries
  for that month, with a "+ add entry" shortcut straight into the admin form pre-filled
  for that month.
- Spotify "now playing" via the Web API (poll every 20s).
- Discord status via **Lanyard** (no bot required).

## 1. Supabase setup

1. Create a project at supabase.com.
2. Open the SQL editor, paste and run `supabase/schema.sql`. This creates all tables,
   enables row-level security (public read-only, all writes go through the server using
   the service-role key), and creates a public `media` storage bucket for uploaded images.
3. Grab your Project URL, `anon` public key, and `service_role` secret key from
   Project Settings → API.

## 2. Environment variables

Copy `.env.local.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD` — whatever you want to type in at `/admin/login`
- `ADMIN_SESSION_SECRET` — any long random string (used to sign the session cookie)
- `NEXT_PUBLIC_DISCORD_USER_ID` — your Discord user ID (Settings → Advanced → Developer
  Mode on, then right-click your name → Copy User ID). Lanyard needs you to be a member
  of the Lanyard Discord server (discord.gg/lanyard) for presence tracking to work — join
  once and leave the tab open in background, it doesn't need to stay open after that.

## 3. Spotify

1. Create an app at https://developer.spotify.com/dashboard (any name/description).
2. Add a Redirect URI matching `SPOTIFY_REDIRECT_URI` in your env
   (`http://localhost:3000/api/spotify/callback` for local dev).
3. Put the Client ID / Secret into `.env.local`.
4. Run the dev server, then visit `http://localhost:3000/api/spotify/login` **once**,
   log in with your own Spotify account, approve access. You'll land on a page showing
   a refresh token — copy it into `SPOTIFY_REFRESH_TOKEN` and restart the dev server.
   After that the homepage's "listening." block updates itself automatically — no more
   manual steps.

## 4. Install & run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, and `http://localhost:3000/admin/login` for the admin
area (password = `ADMIN_PASSWORD`).

## 5. Deploy

Push to GitHub, import into Vercel, add the same env vars there (use your production
domain for `SPOTIFY_REDIRECT_URI` and add it as a second Redirect URI in the Spotify
dashboard), deploy.

## Notes / where things live

- `supabase/schema.sql` — all tables + RLS policies + storage bucket.
- `lib/supabase.ts` — public read-only client (anon key).
- `lib/supabaseAdmin.ts` — server-only client (service-role key), used by all write routes.
- `lib/auth.ts` + `middleware.ts` — single-admin cookie session, guards `/admin/*` pages
  and any non-GET request to `/api/books`, `/api/sketches`, `/api/journal`,
  `/api/page-text`, `/api/upload`.
- `app/moments/[year]/[month]/page.tsx` — the month drill-down view of the timeline.
- Original static pages (`mood`, `goals`, `things`) were left minimal on purpose — same
  `page_text` pattern used for the homepage extends to them; add more `FIELDS` in
  `app/admin/page-text/page.tsx` and more slots in each page component as you flesh out
  their content section by section (bring back whatever layout/CSS you liked from the
  original HTML — the design tokens in `app/globals.css` are unchanged from your source
  files, so it'll drop in directly).
- Books/sketches/moods pages currently use a simple card grid rather than the original
  pager/carousel JS — the interaction (`makePager`) can be ported back in as a small
  client component if you want the exact swipe/paginate behavior; the data layer
  underneath doesn't change either way.
