"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Entry = {
  id: string;
  title: string;
  body: string | null;
  entry_date: string;
  cover_url: string | null;
  kind: "journal" | "blog" | "moment";
};

function defaultDate(year?: string | null, month?: string | null) {
  if (year && month) {
    return `${year}-${String(month).padStart(2, "0")}-01`;
  }
  return new Date().toISOString().slice(0, 10);
}

export default function AdminJournalPage() {
  return (
    <Suspense fallback={null}>
      <AdminJournalForm />
    </Suspense>
  );
}

function AdminJournalForm() {
  const params = useSearchParams();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    body: "",
    entry_date: defaultDate(params.get("year"), params.get("month")),
    cover_url: "",
    kind: "journal" as Entry["kind"]
  });

  async function load() {
    const res = await fetch("/api/journal");
    setEntries(await res.json());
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
    if (editingId) {
      await fetch(`/api/journal/${editingId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });
    } else {
      await fetch("/api/journal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });
    }
    setForm({ title: "", body: "", entry_date: defaultDate(), cover_url: "", kind: "journal" });
    setEditingId(null);
    load();
  }

  function edit(e: Entry) {
    setEditingId(e.id);
    setForm({
      title: e.title,
      body: e.body ?? "",
      entry_date: e.entry_date,
      cover_url: e.cover_url ?? "",
      kind: e.kind
    });
  }

  async function remove(id: string) {
    if (!confirm("delete this entry?")) return;
    await fetch(`/api/journal/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="section-title">{editingId ? "edit entry" : "add a journal / blog entry"}</div>
      <form className="qi-form" onSubmit={submit} style={{ marginBottom: "2.5rem" }}>
        <div>
          <label>title</label>
          <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div style={{ display: "flex", gap: "0.8rem" }}>
          <div style={{ flex: 1 }}>
            <label>date</label>
            <input type="date" value={form.entry_date} onChange={(e) => setForm({ ...form, entry_date: e.target.value })} />
          </div>
          <div style={{ flex: 1 }}>
            <label>kind</label>
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Entry["kind"] })}>
              <option value="journal">journal</option>
              <option value="blog">blog</option>
              <option value="moment">moment</option>
            </select>
          </div>
        </div>
        <div>
          <label>cover image (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
          {uploading && <span style={{ fontSize: "0.75rem", color: "var(--fg-faint)" }}>uploading…</span>}
          {form.cover_url && (
            <img src={form.cover_url} alt="preview" style={{ width: "6rem", marginTop: "0.5rem", borderRadius: "4px" }} />
          )}
        </div>
        <div>
          <label>body</label>
          <textarea
            style={{ minHeight: "10rem" }}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
        </div>
        <div style={{ display: "flex", gap: "0.7rem" }}>
          <button className="btn" type="submit">
            {editingId ? "save changes" : "add entry"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                setEditingId(null);
                setForm({ title: "", body: "", entry_date: defaultDate(), cover_url: "", kind: "journal" });
              }}
            >
              cancel
            </button>
          )}
        </div>
      </form>

      <div className="section-title">all entries</div>
      <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th>date</th>
            <th>title</th>
            <th>kind</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id}>
              <td>{e.entry_date}</td>
              <td>{e.title}</td>
              <td>
                <span className="pill">{e.kind}</span>
              </td>
              <td style={{ display: "flex", gap: "0.6rem" }}>
                <button className="btn secondary" onClick={() => edit(e)}>
                  edit
                </button>
                <button className="btn danger" onClick={() => remove(e.id)}>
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
