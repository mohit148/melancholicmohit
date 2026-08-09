import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";

export const revalidate = 30;

export default async function GoalsPage() {
  const { data: goals } = await supabase
    .from("goals")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <PageShell pageHref="/goals" mark="next goals." centerV>
      {!goals || goals.length === 0 ? (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.9rem" }}>no goals added yet.</div>
      ) : (
        <ul className="list" style={{ gap: "1.3rem", maxWidth: "26rem" }}>
          {goals.map((g) => (
            <li key={g.id} style={{ display: "flex", alignItems: "center", gap: "1.1rem" }}>
              <span
                style={{
                  width: "0.85rem",
                  height: "0.85rem",
                  borderRadius: "50%",
                  border: `1px solid var(--fg-${g.done ? "dim" : "faint"})`,
                  background: g.done ? "var(--fg-dim)" : "transparent",
                  flexShrink: 0
                }}
              />
              {g.text}
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
