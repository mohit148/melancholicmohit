"use client";
import { useEffect, useState } from "react";

export default function AdminPageTextPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/page-text?page=mood")
      .then((r) => r.json())
      .then(setValues);
  }, []);

  async function uploadImage(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (data.url) setValues((v) => ({ ...v, "mood.image_url": data.url }));
  }

  async function saveAll() {
    const keys = ["mood.lines", "mood.caption", "mood.image_url", "mood.image_caption"];
    await Promise.all(
      keys.map((key) =>
        fetch("/api/page-text", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key, value: values[key] ?? "" })
        })
      )
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div>
      <div className="section-title">mood page</div>
      <form
        className="qi-form"
        style={{ maxWidth: "34rem" }}
        onSubmit={(e) => {
          e.preventDefault();
          saveAll();
        }}
      >
        <div>
          <label>lines (one per line, shown as the bulleted list)</label>
          <textarea
            style={{ minHeight: "7rem" }}
            value={values["mood.lines"] ?? ""}
            placeholder={"having no one\nto talk to\nis a different\nkind of silence."}
            onChange={(e) => setValues({ ...values, "mood.lines": e.target.value })}
          />
        </div>
        <div>
          <label>caption below the lines</label>
          <input
            type="text"
            value={values["mood.caption"] ?? ""}
            placeholder="it gets loud sometimes."
            onChange={(e) => setValues({ ...values, "mood.caption": e.target.value })}
          />
        </div>
        <div>
          <label>artwork image (replaces the SVG demo)</label>
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
          {uploading && <span style={{ fontSize: "0.75rem", color: "var(--fg-faint)" }}>uploading…</span>}
          {values["mood.image_url"] && (
            <img
              src={values["mood.image_url"]}
              alt="preview"
              style={{ width: "8rem", marginTop: "0.5rem", borderRadius: "4px", display: "block" }}
            />
          )}
        </div>
        <div>
          <label>image caption</label>
          <input
            type="text"
            value={values["mood.image_caption"] ?? ""}
            placeholder="a window, city lights, 1am"
            onChange={(e) => setValues({ ...values, "mood.image_caption": e.target.value })}
          />
        </div>
        <button className="btn" type="submit">
          {saved ? "saved." : "save"}
        </button>
      </form>
    </div>
  );
}
