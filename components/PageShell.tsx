import Footer from "@/components/Footer";

// The 7 pages, in the exact order they appear in the dot-nav / footer arrows,
// and the exact "mark" text each page showed in the original site's top-left.
export const PAGE_ORDER = [
  { href: "/", label: "home" },
  { href: "/mood", label: "mood" },
  { href: "/things", label: "things" },
  { href: "/moments", label: "moments" },
  { href: "/sketchbook", label: "sketchbook" },
  { href: "/books", label: "books" },
  { href: "/goals", label: "goals" }
];

export default function PageShell({
  pageHref,
  mark,
  centerV = false,
  children
}: {
  pageHref: string;
  mark: React.ReactNode;
  centerV?: boolean;
  children: React.ReactNode;
}) {
  const idx = PAGE_ORDER.findIndex((p) => p.href === pageHref);
  const total = PAGE_ORDER.length;
  const prev = PAGE_ORDER[(idx - 1 + total) % total];
  const next = PAGE_ORDER[(idx + 1) % total];

  return (
    <>
      <div className="page">
        <div className="top">
          <div className="mark">{mark}</div>
          <div className="meta">
            {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </div>
        </div>
        <div className={`content${centerV ? " center-v" : ""}`}>
          <div className="content-inner">{children}</div>
        </div>
      </div>
      <Footer prevHref={prev.href} prevLabel={prev.label} nextHref={next.href} nextLabel={next.label} />
    </>
  );
}
