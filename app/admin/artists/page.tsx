"use client";
import { useEffect, useState } from "react";
import { persistOrder, swapAdjacent, moveItem } from "@/lib/reorder";

type Artist = { id: string; name: string; image_url: string; sort_order: number };

const EMPTY = { name: "", image_url: "" };

export default function AdminArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function load() {
    const res = await fetch("/api/artists");
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) {
      setArtists([]);
      setLoadError(!res.ok ? data?.error ?? "failed to load artists" : "unexpected response loading artists");
      return;
    }
    setLoadError(null);
    setArtists(data);
  }
  useEffect(() => {
    load();
  }, []);

  async function uploadImage(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (data.url) setForm((f) => ({ ...f, image_url: data.url }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.image_url) {
      alert("upload an image first");
      return;
    }
    if (editingId) {
      await fetch(`/api/artists/${editingId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });
    } else {
      await fetch("/api/artists", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, sort_order: artists.length })
      });
    }
    setForm(EMPTY);
    setEditingId(null);
    load();
  }

  function edit(a: Artist) {
    setEditingId(a.id);
    setForm({ name: a.name, image_url: a.image_url });
  }

  async function remove(id: string) {
    if (!confirm("remove this artist?")) return;
    await fetch(`/api/artists/${id}`, { method: "DELETE" });
    load();
  }

  function move(index: number, dir: -1 | 1) {
    const copy = swapAdjacent(artists, index, dir);
    if (!copy) return;
    setArtists(copy);
    persistOrder(copy, "/api/artists");
  }

  function onDrop(index: number) {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    const copy = moveItem(artists, dragIndex, index);
    setArtists(copy);
    persistOrder(copy, "/api/artists");
    setDragIndex(null);
  }

  return (
    <div>
      <div className="section-title">{editingId ? "edit artist" : "add a fav artist"}</div>
      <form className="qi-form" onSubmit={submit} style={{ marginBottom: "2.5rem" }}>
        <div>
          <label>name</label>
          <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label>image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
          />
          {uploading && <span style={{ fontSize: "0.75rem", color: "var(--fg-faint)" }}>uploading…</span>}
          {form.image_url && (
            <img src={form.image_url} alt="preview" style={{ width: "4rem", borderRadius: "50%", marginTop: "0.5rem" }} />
          )}
        </div>
        <div style={{ display: "flex", gap: "0.7rem" }}>
          <button className="btn" type="submit">
            {editingId ? "save changes" : "add artist"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY);
              }}
            >
              cancel
            </button>
          )}
        </div>
      </form>

      <div className="section-title">all artists</div>
      <div style={{ fontSize: "0.78rem", color: "var(--fg-faint)", marginBottom: "1rem" }}>
        shown on the home page in this order — if this list is empty, a built-in default set is shown instead.
      </div>
      {loadError && (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem", marginBottom: "1rem" }}>
          couldn&rsquo;t load artists: {loadError}
        </div>
      )}
      <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th>image</th>
            <th>name</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {artists.map((a, i) => (
            <tr
              key={a.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              style={dragIndex === i ? { opacity: 0.5 } : undefined}
            >
              <td>
                <div className="reorder-cell">
                  <span
                    className="grip"
                    draggable
                    onDragStart={() => setDragIndex(i)}
                    onDragEnd={() => setDragIndex(null)}
                  >
                    ⠿⠿
                  </span>
                  <div className="arrows">
                    <button className="reorder-btn" disabled={i === 0} onClick={() => move(i, -1)} title="move up">
                      &#9650;
                    </button>
                    <button
                      className="reorder-btn"
                      disabled={i === artists.length - 1}
                      onClick={() => move(i, 1)}
                      title="move down"
                    >
                      &#9660;
                    </button>
                  </div>
                </div>
              </td>
              <td>
                <img src={a.image_url} alt={a.name} style={{ width: "2.4rem", height: "2.4rem", borderRadius: "50%", objectFit: "cover" }} />
              </td>
              <td>{a.name}</td>
              <td style={{ display: "flex", gap: "0.6rem" }}>
                <button className="btn secondary" onClick={() => edit(a)}>
                  edit
                </button>
                <button className="btn danger" onClick={() => remove(a.id)}>
                  delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>    </div>
  );
}
