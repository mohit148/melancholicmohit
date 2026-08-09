"use client";
import { useEffect, useState } from "react";

const PAGES: { key: string; label: string }[] = [
  { key: "mood", label: "mood" },
  { key: "things", label: "things" },
  { key: "moments", label: "moments / journal" },
  { key: "sketchbook", label: "sketchbook" },
  { key: "books", label: "books" },
  { key: "goals", label: "goals" }
];

export default function AdminLocksPage() {
  const [locked, setLocked] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/page-locks");
    const rows: { page_key: string; locked: boolean }[] = await res.json();
    const next: Record<string, boolean> = {};
    if (Array.isArray(rows)) {
      for (const row of rows) next[row.page_key] = row.locked;
    }
    setLocked(next);
    setLoaded(true);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(key: string) {
    const next = !locked[key];
    setPending(key);
    setLocked((l) => ({ ...l, [key]: next }));
    await fetch(`/api/page-locks/${key}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ locked: next })
    });
    setPending(null);
  }

  return (
    <div>
      <div className="section-title">page locks</div>
      <div style={{ fontSize: "0.78rem", color: "var(--fg-faint)", marginBottom: "1.5rem", maxWidth: "34rem", lineHeight: 1.6 }}>
        locking a page hides its dot from the public nav and shows a simple
        "unavailable" message if someone visits its URL directly — it stays fully
        editable here in admin, and nothing gets deleted. unlocking restores it
        instantly.
      </div>
      {!loaded ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem" }}>loading&hellip;</div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>page</th>
                <th>status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {PAGES.map((p) => (
                <tr key={p.key}>
                  <td>{p.label}</td>
                  <td>
                    <span
                      className="pill"
                      style={locked[p.key] ? { borderColor: "var(--stroke)", color: "var(--fg)" } : undefined}
                    >
                      {locked[p.key] ? "locked" : "public"}
                    </span>
                  </td>
                  <td>
                    <button className="btn secondary" disabled={pending === p.key} onClick={() => toggle(p.key)}>
                      {locked[p.key] ? "unlock" : "lock"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
