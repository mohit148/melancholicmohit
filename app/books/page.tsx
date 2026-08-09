"use client";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import Pager from "@/components/Pager";
import InfoIcon from "@/components/InfoIcon";

type Book = {
  id: string;
  title: string;
  author: string | null;
  status: string;
  cover_url: string | null;
  description: string | null;
};

function perPageFor(w: number) {
  if (w >= 780) return 5;
  if (w >= 520) return 3;
  return 2;
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [infoId, setInfoId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/books")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok || !Array.isArray(data)) {
          setError(!r.ok ? data?.error ?? "failed to load books" : "unexpected response loading books");
          setBooks([]);
          return;
        }
        setBooks(data);
      })
      .catch(() => {
        setError("failed to load books");
        setBooks([]);
      });
  }, []);

  const items = (books ?? []).map((b) => (
    <div className={`book-card${b.cover_url ? " has-cover" : ""}`} key={b.id}>
      {b.cover_url && (
        <>
          <img className="cover-img" src={b.cover_url} alt="" />
          <div className="cover-shade" />
        </>
      )}
      {b.description && (
        <button
          className="info-btn"
          aria-label={`show description for ${b.title}`}
          onClick={(e) => {
            e.stopPropagation();
            setInfoId(infoId === b.id ? null : b.id);
          }}
        >
          <InfoIcon />
        </button>
      )}
      <div className="bt">{b.title}</div>
      <div className="ba">{b.author || (b.status === "reading" ? "currently reading" : "")}</div>
      {b.description && (
        <div className={`info-overlay${infoId === b.id ? " open" : ""}`} onClick={(e) => e.stopPropagation()}>
          <button className="info-close" aria-label="close description" onClick={() => setInfoId(null)}>
            &times;
          </button>
          <p>{b.description}</p>
        </div>
      )}
    </div>
  ));

  return (
    <PageShell pageHref="/books" mark="books i've read.">
      {books === null ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>loading&hellip;</div>
      ) : error ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>couldn&rsquo;t load books: {error}</div>
      ) : items.length === 0 ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>no books added yet.</div>
      ) : (
        <Pager items={items} perPageFor={perPageFor} />
      )}
    </PageShell>
  );
}
