import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";

export const revalidate = 30;

const MONTH_NAMES = [
  "january","february","march","april","may","june",
  "july","august","september","october","november","december"
];

export default async function YearPage({ params }: { params: { year: string } }) {
  const year = Number(params.year);
  const { data } = await supabase
    .from("journal_entries")
    .select("entry_date")
    .gte("entry_date", `${year}-01-01`)
    .lt("entry_date", `${year + 1}-01-01`);

  const counts = new Map<number, number>();
  for (const row of data ?? []) {
    const m = new Date(row.entry_date).getMonth();
    counts.set(m, (counts.get(m) ?? 0) + 1);
  }
  const months = Array.from(counts.keys()).sort((a, b) => b - a);

  return (
    <PageShell pageHref="/moments" mark={`${year}.`}>
      <div style={{ marginBottom: "1.4rem", fontSize: "0.78rem" }}>
        <Link href="/moments" className="link-arrow" style={{ display: "inline" }}>
          &#8592; back to timeline
        </Link>
      </div>
      {months.length === 0 ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>nothing logged this year yet.</div>
      ) : (
        <div className="timeline">
          {months.map((m) => (
            <Link href={`/moments/${year}/${m + 1}`} key={m} style={{ display: "block" }}>
              <div className="timeline-item">
                <div className="dot"></div>
                <div className="yr">{MONTH_NAMES[m]}</div>
                <div className="tx">
                  {counts.get(m)} {counts.get(m) === 1 ? "entry" : "entries"} logged.
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
