"use client";
import { useEffect, useState } from "react";
import { persistOrder, swapAdjacent, moveItem } from "@/lib/reorder";

type Book = {
  id: string;
  title: string;
  author: string | null;
  cover_url: string | null;
  description: string | null;
  status: "reading" | "finished" | "want_to_read";
  page_current: number | null;
  page_total: number | null;
  quote: string | null;
};

const EMPTY = {
  title: "",
  author: "",
  cover_url: "",
  description: "",
  status: "want_to_read" as Book["status"],
  page_current: "",
  page_total: "",
  quote: ""
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function load() {
    const res = await fetch("/api/books");
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) {
      setBooks([]);
      setLoadError(!res.ok ? data?.error ?? "failed to load books" : "unexpected response loading books");
      return;
    }
    setLoadError(null);
    setBooks(data);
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
    if (data.url) setForm((f) => ({ ...f, cover_url: data.url }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      page_current: form.page_current ? Number(form.page_current) : null,
      page_total: form.page_total ? Number(form.page_total) : null
    };
    if (editingId) {
      await fetch(`/api/books/${editingId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
    } else {
      await fetch("/api/books", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
    }
    setForm(EMPTY);
    setEditingId(null);
    load();
  }

  function edit(b: Book) {
    setEditingId(b.id);
    setForm({
      title: b.title,
      author: b.author ?? "",
      cover_url: b.cover_url ?? "",
      description: b.description ?? "",
      status: b.status,
      page_current: b.page_current?.toString() ?? "",
      page_total: b.page_total?.toString() ?? "",
      quote: b.quote ?? ""
    });
  }

  async function remove(id: string) {
    if (!confirm("delete this book?")) return;
    await fetch(`/api/books/${id}`, { method: "DELETE" });
    load();
  }

  function move(index: number, dir: -1 | 1) {
    const copy = swapAdjacent(books, index, dir);
    if (!copy) return;
    setBooks(copy);
    persistOrder(copy, "/api/books");
  }

  function onDrop(index: number) {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    const copy = moveItem(books, dragIndex, index);
    setBooks(copy);
    persistOrder(copy, "/api/books");
    setDragIndex(null);
  }

  return (
    <div>
      <div className="section-title">{editingId ? "edit book" : "add a book"}</div>
      <form className="qi-form" onSubmit={submit} style={{ marginBottom: "2.5rem" }}>
        <div>
          <label>title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label>author</label>
          <input type="text" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
        </div>
        <div>
          <label>cover image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
          />
          {uploading && <span style={{ fontSize: "0.75rem", color: "var(--fg-faint)" }}>uploading…</span>}
          {form.cover_url && (
            <img src={form.cover_url} alt="cover preview" style={{ width: "5rem", marginTop: "0.5rem", borderRadius: "4px" }} />
          )}
        </div>
        <div>
          <label>status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Book["status"] })}>
            <option value="want_to_read">want to read</option>
            <option value="reading">reading</option>
            <option value="finished">finished</option>
          </select>
        </div>
        <div style={{ display: "flex", gap: "0.8rem" }}>
          <div style={{ flex: 1 }}>
            <label>page (current)</label>
            <input
              type="number"
              value={form.page_current}
              onChange={(e) => setForm({ ...form, page_current: e.target.value })}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>page (total)</label>
            <input
              type="number"
              value={form.page_total}
              onChange={(e) => setForm({ ...form, page_total: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label>favorite quote</label>
          <input type="text" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} />
        </div>
        <div>
          <label>description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div style={{ display: "flex", gap: "0.7rem" }}>
          <button className="btn" type="submit">
            {editingId ? "save changes" : "add book"}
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

      <div className="section-title">all books</div>
      {loadError && (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem", marginBottom: "1rem" }}>
          couldn&rsquo;t load books: {loadError}
        </div>
      )}
      <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th>title</th>
            <th>status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {books.map((b, i) => (
            <tr
              key={b.id}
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
                      disabled={i === books.length - 1}
                      onClick={() => move(i, 1)}
                      title="move down"
                    >
                      &#9660;
                    </button>
                  </div>
                </div>
              </td>
              <td>{b.title}</td>
              <td>
                <span className="pill">{b.status.replace("_", " ")}</span>
              </td>
              <td style={{ display: "flex", gap: "0.6rem" }}>
                <button className="btn secondary" onClick={() => edit(b)}>
                  edit
                </button>
                <button className="btn danger" onClick={() => remove(b.id)}>
                  delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
