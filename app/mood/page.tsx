import { supabase } from "@/lib/supabase";
import PageShell from "@/components/PageShell";

export const revalidate = 30;

const DEFAULT_LINES = ["having no one", "to talk to", "is a different", "kind of silence."];
const DEFAULT_CAPTION = "it gets loud sometimes.";

export default async function MoodPage() {
  const { data } = await supabase.from("page_text").select("key,value").like("key", "mood.%");
  const text: Record<string, string> = {};
  for (const row of data ?? []) text[row.key] = row.value;

  const lines = text["mood.lines"] ? text["mood.lines"].split("\n").filter(Boolean) : DEFAULT_LINES;
  const caption = text["mood.caption"] || DEFAULT_CAPTION;
  const imageUrl = text["mood.image_url"];
  const imageCaption = text["mood.image_caption"] || "a window, city lights, 1am";

  return (
    <PageShell pageHref="/mood" mark="how i feel &bull;" centerV>
      <div className="row">
        <div style={{ flex: "1 1 18rem" }}>
          <ul className="list" style={{ fontSize: "1.05rem", marginBottom: "1.4rem" }}>
            {lines.map((line, i) => (
              <li key={i}>
                <span className="bullet">&bull;</span>
                {line}
              </li>
            ))}
          </ul>
          <p style={{ color: "var(--fg-faint)", fontSize: "0.98rem" }}>{caption}</p>
        </div>
        <div className="frame" style={{ flex: "1 1 18rem", minHeight: "20rem" }}>
          {imageUrl ? (
            <img src={imageUrl} alt={imageCaption} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                minHeight: "20rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--fg-faint)",
                fontSize: "0.8rem"
              }}
            >
              &#10022;
            </div>
          )}
          <div className="cap">{imageCaption}</div>
        </div>
      </div>
    </PageShell>
  );
}
