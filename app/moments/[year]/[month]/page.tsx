import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";

export const revalidate = 30;

const MONTH_NAMES = [
  "january","february","march","april","may","june",
  "july","august","september","october","november","december"
];

export default async function MonthPage({
  params
}: {
  params: { year: string; month: string };
}) {
  const year = Number(params.year);
  const month = Number(params.month); // 1-12
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const endMonth = month === 12 ? 1 : month + 1;
  const endYear = month === 12 ? year + 1 : year;
  const end = `${endYear}-${String(endMonth).padStart(2, "0")}-01`;

  const { data: entries } = await supabase
    .from("journal_entries")
    .select("*")
    .gte("entry_date", start)
    .lt("entry_date", end)
    .order("entry_date", { ascending: false });

  return (
    <PageShell pageHref="/moments" mark={`${MONTH_NAMES[month - 1]} ${year}.`}>
      <div
        style={{
          marginBottom: "1.4rem",
          fontSize: "0.78rem"
        }}
      >
        <Link href={`/moments/${year}`} className="link-arrow" style={{ display: "inline" }}>
          &#8592; back to {year}
        </Link>
      </div>

      {!entries || entries.length === 0 ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>nothing logged this month yet.</div>
      ) : (
        <div className="timeline">
          {entries.map((e) => (
            <div className="timeline-item" key={e.id}>
              <div className="dot"></div>
              <div className="yr">
                {new Date(e.entry_date).toLocaleDateString("en-US", {
                  weekday: "short",
                  day: "numeric",
                  month: "short"
                })}
              </div>
              <div className="tx">
                {e.title}
                {e.cover_url && (
                  <img
                    src={e.cover_url}
                    alt={e.title}
                    style={{
                      display: "block",
                      width: "100%",
                      maxWidth: "22rem",
                      borderRadius: "2px",
                      margin: "0.7rem 0",
                      border: "1px solid var(--line)"
                    }}
                  />
                )}
                {e.body && (
                  <div style={{ fontSize: "0.9rem", color: "var(--fg-dim)", marginTop: "0.3rem" }}>{e.body}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
