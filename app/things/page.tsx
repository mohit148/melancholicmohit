import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";

export const revalidate = 30;

export default async function ThingsPage() {
  const { data } = await supabase
    .from("things")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const change = (data ?? []).filter((t) => t.category === "change");
  const lack = (data ?? []).filter((t) => t.category === "lack");

  return (
    <PageShell pageHref="/things" mark="things." centerV>
      <div className="row" style={{ alignItems: "flex-start", gap: "3.5rem" }}>
        <div style={{ flex: "1 1 14rem" }}>
          <span className="eyebrow">things i want to change</span>
          {change.length === 0 ? (
            <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem" }}>none added yet.</div>
          ) : (
            <ul className="list">
              {change.map((t) => (
                <li key={t.id}>
                  <span className="bullet">//</span>
                  {t.text}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="vline"></div>
        <div style={{ flex: "1 1 14rem" }}>
          <span className="eyebrow">things i don&rsquo;t have</span>
          {lack.length === 0 ? (
            <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem" }}>none added yet.</div>
          ) : (
            <ul className="list">
              {lack.map((t) => (
                <li key={t.id}>
                  <span className="bullet">//</span>
                  {t.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageShell>
  );
}
