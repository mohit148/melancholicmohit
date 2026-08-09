import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";

export const revalidate = 30;

export default async function MomentsPage() {
  const { data } = await supabase.from("journal_entries").select("entry_date");

  const counts = new Map<number, number>();
  for (const row of data ?? []) {
    const y = new Date(row.entry_date).getFullYear();
    counts.set(y, (counts.get(y) ?? 0) + 1);
  }
  const years = Array.from(counts.keys()).sort((a, b) => b - a);

  return (
    <PageShell pageHref="/moments" mark="some moments.">
      {years.length === 0 ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>nothing logged yet.</div>
      ) : (
        <div className="timeline">
          {years.map((y) => (
            <Link href={`/moments/${y}`} key={y} style={{ display: "block" }}>
              <div className="timeline-item">
                <div className="dot"></div>
                <div className="yr">{y}</div>
                <div className="tx">
                  {counts.get(y)} {counts.get(y) === 1 ? "entry" : "entries"} logged.
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
