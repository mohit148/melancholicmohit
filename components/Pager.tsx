"use client";
import { useEffect, useRef, useState } from "react";

// Faithful port of the original static site's makePager(): paginates a list of
// pre-rendered items into a responsive grid based on container width, with
// prev/next controls that dim out at the ends. items.length === 0 renders
// nothing (the calling page shows its own empty state).
export default function Pager({
  items,
  perPageFor
}: {
  items: React.ReactNode[];
  perPageFor: (width: number) => number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(2);

  useEffect(() => {
    function recalc() {
      const width = containerRef.current?.getBoundingClientRect().width ?? 0;
      setPerPage(perPageFor(width));
    }
    recalc();
    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, [perPageFor]);

  const maxPage = Math.max(0, Math.ceil(items.length / perPage) - 1);
  const clampedPage = Math.min(page, maxPage);
  const start = clampedPage * perPage;
  const visible = items.slice(start, start + perPage);
  const atStart = clampedPage <= 0;
  const atEnd = clampedPage >= maxPage;

  return (
    <>
      <div
        ref={containerRef}
        className="pager"
        style={{ gridTemplateColumns: `repeat(${perPage}, 1fr)` }}
      >
        {visible}
      </div>
      <div className="pager-controls">
        <span
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          style={{ opacity: atStart ? 0.25 : 1, pointerEvents: atStart ? "none" : "auto" }}
        >
          &#8592;
        </span>
        <span
          onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
          style={{ opacity: atEnd ? 0.25 : 1, pointerEvents: atEnd ? "none" : "auto" }}
        >
          &#8594;
        </span>
      </div>
    </>
  );
}
