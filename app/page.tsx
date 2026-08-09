import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";
import NowPlaying from "@/components/NowPlaying";
import DiscordStatus from "@/components/DiscordStatus";

export const revalidate = 30;

// Fallback used only if the "artists" table is empty (e.g. fresh install before
// anything's been added from /admin/artists). Once you add artists there, those
// take over automatically.
const FALLBACK_ARTISTS = [
  { name: "CAS", image_url: "https://i.scdn.co/image/ab6761610000e5eb2e08fd554de35c3ef1db7fd9" },
  { name: "The Marías", image_url: "https://i.scdn.co/image/ab6761610000e5ebaf586afa2b397f1288683a76" },
  { name: "Radiohead", image_url: "https://i.scdn.co/image/ab6761610000e5eb4104fbd80f1f795728abbd59" },
  { name: "Beach House", image_url: "https://i.scdn.co/image/ab6761610000e5ebb3e38a46a56a423d8f741c09" },
  { name: "Frank Ocean", image_url: "https://i.scdn.co/image/ab6761610000e5ebee3123e593174208f9754fab" }
];

const KIND_LABEL: Record<string, string> = {
  journal: "latest journal.",
  blog: "latest blog.",
  moment: "latest moment."
};

// Same idea — swap these hrefs for your real profile links.
const SOCIALS = [
  { label: "github", href: "https://github.com/mohit148" },
  { label: "insta", href: "https://instagram.com/melancholicmohit" },
  { label: "discord", href: "https://discord.gg/melancholicmohit" },
  { label: "spotify", href: "https://open.spotify.com/user/31lb2a5twgech2yg6htfeq3wy5g4?si=df078a45a8de4069" },
  { label: "twitter", href: "https://twitter.com/mohit_okay" }
];

async function getHomeData() {
  const [{ data: reading }, { data: sketch }, { data: journal }, { data: artists }] = await Promise.all([
    supabase
      .from("books")
      .select("*")
      .eq("status", "reading")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("sketches").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase
      .from("journal_entries")
      .select("*")
      .order("entry_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("artists").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true })
  ]);
  return { reading, sketch, journal, artists };
}

export default async function HomePage() {
  const { reading, sketch, journal, artists } = await getHomeData();
  const favArtists = artists && artists.length > 0 ? artists : FALLBACK_ARTISTS;

  const mark = (
    <>
      <span style={{ fontSize: "1.05rem" }}>&#10022;</span>
      <span
        style={{
          fontSize: "0.82rem",
          letterSpacing: "0.08em",
          color: "var(--fg-dim)",
          marginLeft: "0.6rem",
          verticalAlign: "1px"
        }}
      >
        quiet index
      </span>
    </>
  );

  return (
    <PageShell pageHref="/" mark={mark}>
      <div className="row" style={{ alignItems: "flex-start", flex: "none", gap: "clamp(40px,6vw,72px)" }}>
        <div style={{ flex: "1 1 20rem", maxWidth: "23rem" }}>
          <h1
            style={{
              fontSize: "clamp(1.6rem,2.8vw,2rem)",
              lineHeight: 1.3,
              fontWeight: 400,
              color: "var(--fg)",
              marginBottom: "1rem"
            }}
          >
            hey,
            <br />
            i&rsquo;m mohit.
          </h1>
          <div style={{ color: "var(--fg-faint)", fontSize: "0.95rem", marginBottom: "0.5rem" }}>&#10022;</div>
          <p style={{ color: "var(--fg-dim)", fontSize: "0.98rem", lineHeight: 1.7, maxWidth: "18rem" }}>
            trying to collect pieces that make a little more sense than the rest.
          </p>

          <div
            style={{
              height: "clamp(165px,29vh,290px)",
              display: "flex",
              alignItems: "center",
              margin: "clamp(10px,2vh,20px) 0"
            }}
          >
            <img
              src="/moon-mountain.png"
              alt="moon and stars over mountains"
              className="moon-img"
              style={{
                width: "100%",
                maxWidth: "26.5rem",
                height: "auto",
                maxHeight: "100%",
                objectFit: "contain",
                display: "block",
                margin: "0 auto"
              }}
            />
          </div>
        </div>

        <div className="home-grid">
          <div className="hover-card">
            <span className="eyebrow" style={{ marginBottom: "0.9rem" }}>discord.</span>
            <DiscordStatus />
          </div>

          <div className="hover-card">
            <span className="eyebrow" style={{ marginBottom: "0.9rem" }}>listening.</span>
            <NowPlaying />
          </div>

          <Link href="/books" className="hover-card">
            <span className="eyebrow" style={{ marginBottom: "0.9rem" }}>reading.</span>
            {reading ? (
              <div style={{ display: "flex", gap: "1.2rem", alignItems: "flex-start" }}>
                {reading.cover_url && (
                  <div className="thumb" style={{ width: "4.7rem", height: "6.6rem" }}>
                    <img src={reading.cover_url} alt={reading.title} />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "1.05rem", color: "var(--fg)", marginBottom: "0.5rem" }}>
                    {reading.title}
                  </div>
                  {reading.page_current && (
                    <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)", marginBottom: "0.5rem" }}>
                      page {reading.page_current}
                      {reading.page_total ? ` / ${reading.page_total}` : ""}
                    </div>
                  )}
                  {reading.quote && (
                    <div style={{ fontSize: "0.85rem", color: "var(--fg-dim)", fontStyle: "italic" }}>
                      &ldquo;{reading.quote}&rdquo;
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>nothing marked as reading yet.</div>
            )}
          </Link>

          <div className="hover-card">
            <span className="eyebrow" style={{ marginBottom: "0.9rem" }}>fav artists.</span>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              {favArtists.map((a) => (
                <div className="fav-artist" key={a.name}>
                  <div className="avatar" style={{ width: "3.2rem", height: "3.2rem" }}>
                    <img src={a.image_url} alt={a.name} />
                  </div>
                  <span>{a.name}</span>
                </div>
              ))}
            </div>
          </div>

          <Link href="/sketchbook" className="hover-card">
            <span className="eyebrow" style={{ marginBottom: "0.9rem" }}>recent moment.</span>
            {sketch ? (
              <div style={{ display: "flex", gap: "1.2rem", alignItems: "flex-start" }}>
                <div className="thumb" style={{ width: "4.7rem", height: "5.8rem" }}>
                  <img src={sketch.image_url} alt={sketch.title} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "1.05rem", color: "var(--fg)", marginBottom: "0.5rem" }}>
                    {sketch.title}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>
                    {sketch.description || sketch.medium || ""}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>no sketches yet.</div>
            )}
          </Link>

          <Link href="/moments" className="hover-card">
            <span className="eyebrow" style={{ marginBottom: "0.9rem" }}>
              {journal ? KIND_LABEL[journal.kind] ?? "latest journal." : "latest journal."}
            </span>
            {journal ? (
              <>
                <div style={{ fontSize: "1.05rem", color: "var(--fg)", marginBottom: "0.5rem" }}>
                  {journal.title}
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>
                  {new Date(journal.entry_date)
                    .toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })
                    .toLowerCase()}
                </div>
              </>
            ) : (
              <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>no entries yet.</div>
            )}
          </Link>
        </div>
      </div>

<div
        className="connect-row"
        style={{ marginTop: "clamp(3rem,6vh,4.2rem)", justifyContent: "flex-end" }}
      >
        {SOCIALS.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
            {s.label}
          </a>
        ))}
      </div>
    </PageShell>
  );
}
