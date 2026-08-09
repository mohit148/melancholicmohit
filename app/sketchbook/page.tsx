"use client";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import Pager from "@/components/Pager";
import Lightbox from "@/components/Lightbox";
import InfoIcon from "@/components/InfoIcon";

type Sketch = {
  id: string;
  title: string;
  medium: string | null;
  description: string | null;
  image_url: string;
};

function perPageFor(w: number) {
  if (w >= 780) return 4;
  if (w >= 520) return 3;
  return 2;
}

export default function SketchbookPage() {
  const [sketches, setSketches] = useState<Sketch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [infoId, setInfoId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<Sketch | null>(null);

  useEffect(() => {
    fetch("/api/sketches")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok || !Array.isArray(data)) {
          setError(!r.ok ? data?.error ?? "failed to load sketches" : "unexpected response loading sketches");
          setSketches([]);
          return;
        }
        setSketches(data);
      })
      .catch(() => {
        setError("failed to load sketches");
        setSketches([]);
      });
  }, []);

  const items = (sketches ?? []).map((s) => (
    <div
      className="frame"
      style={{ aspectRatio: "3/4", cursor: "pointer" }}
      key={s.id}
      onClick={() => setLightbox(s)}
      role="button"
      tabIndex={0}
      aria-label={`view ${s.title} larger`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") setLightbox(s);
      }}
    >
      <img src={s.image_url} alt={s.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {s.description && (
        <button
          className="info-btn"
          aria-label={`show description for ${s.title}`}
          onClick={(e) => {
            e.stopPropagation();
            setInfoId(infoId === s.id ? null : s.id);
          }}
        >
          <InfoIcon />
        </button>
      )}
      <div className="cap">
        {s.title}
        {s.medium ? `, ${s.medium}` : ""}
      </div>
      {s.description && (
        <div
          className={`info-overlay${infoId === s.id ? " open" : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="info-close" aria-label="close description" onClick={() => setInfoId(null)}>
            &times;
          </button>
          <p>{s.description}</p>
        </div>
      )}
    </div>
  ));

  return (
    <PageShell pageHref="/sketchbook" mark="sketchbook.">
      {sketches === null ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>loading&hellip;</div>
      ) : error ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>couldn&rsquo;t load sketches: {error}</div>
      ) : items.length === 0 ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>no sketches added yet.</div>
      ) : (
        <Pager items={items} perPageFor={perPageFor} />
      )}
      {lightbox && (
        <Lightbox
          src={lightbox.image_url}
          alt={lightbox.title}
          caption={`${lightbox.title}${lightbox.medium ? `, ${lightbox.medium}` : ""}`}
          onClose={() => setLightbox(null)}
        />
      )}
    </PageShell>
  );
}
