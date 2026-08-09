"use client";
import { useEffect, useRef, useState } from "react";

type NowPlaying =
  | {
      isPlaying: true;
      track: string;
      artist: string;
      albumArt: string | null;
      url: string;
      progressMs: number;
      durationMs: number;
    }
  | { isPlaying: false; lastPlayed: { track: string; artist: string; albumArt: string | null; url: string } | null };

const POLL_MS = 8000; // 5-10s range, per spec — fast enough to catch track changes without hammering the API

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function NowPlaying() {
  const [data, setData] = useState<NowPlaying | null>(null);
  // Local, ticked-every-second progress — synced from `data` on each poll, then
  // advanced client-side in between so the bar moves smoothly without an API
  // call every second.
  const [displayProgress, setDisplayProgress] = useState(0);
  const syncedAtRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    let pollId: ReturnType<typeof setInterval> | null = null;

    async function load() {
      try {
        const res = await fetch("/api/now-playing", { cache: "no-store" });
        const json: NowPlaying = await res.json();
        if (!mounted) return;
        setData(json);
        if (json.isPlaying) {
          setDisplayProgress(json.progressMs);
          syncedAtRef.current = Date.now();
        }
      } catch {
        if (mounted) setData({ isPlaying: false, lastPlayed: null });
      }
    }

    function startPolling() {
      if (pollId) return;
      load();
      pollId = setInterval(load, POLL_MS);
    }
    function stopPolling() {
      if (pollId) {
        clearInterval(pollId);
        pollId = null;
      }
    }

    // Don't keep polling a tab nobody's looking at.
    function onVisibility() {
      if (document.hidden) {
        stopPolling();
      } else {
        startPolling(); // also fetches immediately so the state is fresh on return
      }
    }

    if (!document.hidden) startPolling();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mounted = false;
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Local 1s ticker — purely visual, makes no network request.
  useEffect(() => {
    if (!data?.isPlaying) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setDisplayProgress((p) => Math.min(data.durationMs, p + 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [data]);

  if (!data) return <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>&nbsp;</div>;

  if (!data.isPlaying) {
    if (!data.lastPlayed) {
      return <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>not playing right now.</div>;
    }
    const lp = data.lastPlayed;
    return (
      <>
        <div style={{ fontSize: "0.72rem", color: "var(--fg-faint)", marginBottom: "0.6rem", letterSpacing: "0.04em" }}>
          last played
        </div>
        <div style={{ display: "flex", gap: "1.2rem", alignItems: "flex-start" }}>
          {lp.albumArt && (
            <div className="thumb" style={{ width: "4.7rem", height: "4.7rem" }}>
              <img src={lp.albumArt} alt={lp.track} />
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "1.05rem", color: "var(--fg)" }}>{lp.track}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)", marginTop: "0.2rem" }}>{lp.artist}</div>
          </div>
        </div>
        <a className="link-arrow" href={lp.url} target="_blank" rel="noreferrer" style={{ marginTop: "0.7rem" }}>
          open in spotify &#8599;
        </a>
      </>
    );
  }

  const pct = data.durationMs ? Math.min(100, (displayProgress / data.durationMs) * 100) : 0;

  return (
    <>
      <div style={{ display: "flex", gap: "1.2rem", alignItems: "flex-start" }}>
        {data.albumArt && (
          <div className="thumb" style={{ width: "4.7rem", height: "4.7rem" }}>
            <img src={data.albumArt} alt={data.track} />
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "1.05rem", color: "var(--fg)" }}>{data.track}</div>
          <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)", marginTop: "0.2rem" }}>
            {data.artist}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              marginTop: "0.9rem",
              fontSize: "0.72rem",
              color: "var(--fg-faint)",
              width: "14rem",
              maxWidth: "100%"
            }}
          >
            <span>{fmt(displayProgress)}</span>
            <span style={{ flex: 1, height: "1px", background: "var(--line)", position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: `${pct}%`,
                  top: "-3px",
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: "var(--fg-dim)"
                }}
              />
            </span>
            <span>{fmt(data.durationMs)}</span>
          </div>
        </div>
      </div>
      <a className="link-arrow" href={data.url} target="_blank" rel="noreferrer" style={{ marginTop: "0.5rem" }}>
        open in spotify &#8599;
      </a>
    </>
  );
}
