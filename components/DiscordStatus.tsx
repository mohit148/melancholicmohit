"use client";
import { useEffect, useState } from "react";

type Lanyard = {
  discord_status: "online" | "idle" | "dnd" | "offline";
  discord_user: { id: string; username: string; global_name?: string | null; avatar?: string | null };
  activities: { name: string; type: number }[];
};

const STATUS_LABEL: Record<string, string> = {
  online: "online",
  idle: "idle",
  dnd: "do not disturb",
  offline: "offline"
};

export default function DiscordStatus() {
  const [data, setData] = useState<Lanyard | null>(null);
  const [notTracked, setNotTracked] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const userId = process.env.NEXT_PUBLIC_DISCORD_USER_ID;
      if (!userId) return;
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${userId}`, {
          cache: "no-store"
        });
        const json = await res.json();
        if (!mounted) return;
        if (json?.success) {
          setData(json.data);
          setNotTracked(false);
        } else {
          // Lanyard only tracks presence for accounts that have joined its own
          // Discord server (discord.gg/lanyard) — a false `success` here almost
          // always means that, not a real outage.
          setNotTracked(true);
        }
      } catch {
        /* ignore — network hiccup, leave last-known state as-is */
      }
    }
    load();
    const id = setInterval(load, 30000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  const status = data?.discord_status ?? "offline";
  const activity = data?.activities?.find((a) => a.type !== 4)?.name; // skip custom-status type
  const userId = process.env.NEXT_PUBLIC_DISCORD_USER_ID;
  const username = data?.discord_user?.username ?? "melancholicmohit";
  const displayName = data?.discord_user?.global_name || username;
  const avatarUrl =
    data?.discord_user?.id && data.discord_user.avatar
      ? `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.${
          data.discord_user.avatar.startsWith("a_") ? "gif" : "png"
        }?size=64`
      : null;

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", marginBottom: "0.9rem" }}>
        <div style={{ width: "2.2rem", height: "2.2rem", position: "relative", flexShrink: 0 }}>
          <div className="avatar" style={{ width: "100%", height: "100%" }}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="" />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--bg-alt)",
                  color: "var(--fg-faint)",
                  fontSize: "0.75rem"
                }}
              >
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <span
            className={`status-dot ${status}`}
            style={{
              position: "absolute",
              right: "-2px",
              bottom: "-2px",
              margin: 0,
              border: "2px solid var(--bg)",
              boxSizing: "content-box"
            }}
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: "var(--fg)", fontSize: "0.95rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {displayName}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--fg-faint)" }}>{STATUS_LABEL[status]}</div>
        </div>
      </div>
      {activity && (
        <div style={{ fontSize: "0.8rem", color: "var(--fg-faint)", marginBottom: "0.5rem" }}>
          playing {activity}
        </div>
      )}
      <div style={{ fontSize: "0.85rem", color: "var(--fg-faint)" }}>
        {userId ? (
          <a
            href={`https://discord.com/users/${userId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-arrow"
            style={{ display: "inline" }}
          >
            {username} &#8599;
          </a>
        ) : (
          <>{username} &#8599;</>
        )}
      </div>
      {notTracked && (
        <div style={{ fontSize: "0.72rem", color: "var(--fg-faint)", marginTop: "0.6rem", lineHeight: 1.5 }}>
          presence isn&rsquo;t being tracked yet — join{" "}
          <a href="https://discord.gg/lanyard" target="_blank" rel="noopener noreferrer" className="link-arrow" style={{ display: "inline" }}>
            Lanyard&rsquo;s Discord server
          </a>{" "}
          with this account once to enable it.
        </div>
      )}
    </>
  );
}
