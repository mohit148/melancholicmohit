"use client";
import { useEffect, useState } from "react";
import { persistOrder, swapAdjacent, moveItem } from "@/lib/reorder";

type Sketch = {
  id: string;
  title: string;
  medium: string | null;
  description: string | null;
  image_url: string;
};

const EMPTY = { title: "", medium: "", description: "", image_url: "" };

export default function AdminSketchesPage() {
  const [sketches, setSketches] = useState<Sketch[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function load() {
    const res = await fetch("/api/sketches");
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) {
      setSketches([]);
      setLoadError(!res.ok ? data?.error ?? "failed to load sketches" : "unexpected response loading sketches");
      return;
    }
    setLoadError(null);
    setSketches(data);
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
      await fetch(`/api/sketches/${editingId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });
    } else {
      await fetch("/api/sketches", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });
    }
    setForm(EMPTY);
    setEditingId(null);
    load();
  }

  function edit(s: Sketch) {
    setEditingId(s.id);
    setForm({ title: s.title, medium: s.medium ?? "", description: s.description ?? "", image_url: s.image_url });
  }

  async function remove(id: string) {
    if (!confirm("delete this sketch?")) return;
    await fetch(`/api/sketches/${id}`, { method: "DELETE" });
    load();
  }

  function move(index: number, dir: -1 | 1) {
    const copy = swapAdjacent(sketches, index, dir);
    if (!copy) return;
    setSketches(copy);
    persistOrder(copy, "/api/sketches");
  }

  function onDrop(index: number) {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    const copy = moveItem(sketches, dragIndex, index);
    setSketches(copy);
    persistOrder(copy, "/api/sketches");
    setDragIndex(null);
  }

  return (
    <div>
      <div className="section-title">{editingId ? "edit sketch" : "add a sketch"}</div>
      <form className="qi-form" onSubmit={submit} style={{ marginBottom: "2.5rem" }}>
        <div>
          <label>title</label>
          <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label>medium</label>
          <input
            type="text"
            placeholder="graphite, ink, charcoal…"
            value={form.medium}
            onChange={(e) => setForm({ ...form, medium: e.target.value })}
          />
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
            <img src={form.image_url} alt="preview" style={{ width: "6rem", marginTop: "0.5rem", borderRadius: "4px" }} />
          )}
        </div>
        <div>
          <label>description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div style={{ display: "flex", gap: "0.7rem" }}>
          <button className="btn" type="submit">
            {editingId ? "save changes" : "add sketch"}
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

      <div className="section-title">all sketches</div>
      {loadError && (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem", marginBottom: "1rem" }}>
          couldn&rsquo;t load sketches: {loadError}
        </div>
      )}
      <div className="card-grid">
        {sketches.map((s, i) => (
          <div
            className="card"
            key={s.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => onDrop(i)}
            style={dragIndex === i ? { opacity: 0.5 } : undefined}
          >
            <img src={s.image_url} alt={s.title} />
            <h3>{s.title}</h3>
            {s.medium && <p style={{ marginTop: "-0.3rem" }}>{s.medium}</p>}
            <div className="reorder-cell">
              <span className="grip" draggable onDragStart={() => setDragIndex(i)} onDragEnd={() => setDragIndex(null)}>
                ⠿⠿
              </span>
              <div className="arrows">
                <button className="reorder-btn" disabled={i === 0} onClick={() => move(i, -1)} title="move up">
                  &#9650;
                </button>
                <button
                  className="reorder-btn"
                  disabled={i === sketches.length - 1}
                  onClick={() => move(i, 1)}
                  title="move down"
                >
                  &#9660;
                </button>
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button className="btn secondary" onClick={() => edit(s)}>
                edit
              </button>
              <button className="btn danger" onClick={() => remove(s.id)}>
                delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
