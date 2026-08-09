"use client";
import { useEffect, useState } from "react";
import { persistOrder, swapAdjacent, moveItem } from "@/lib/reorder";

type Thing = { id: string; category: "change" | "lack"; text: string; sort_order: number };

export default function AdminThingsPage() {
  const [things, setThings] = useState<Thing[]>([]);
  const [text, setText] = useState("");
  const [category, setCategory] = useState<"change" | "lack">("change");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ cat: "change" | "lack"; index: number } | null>(null);

  async function load() {
    const res = await fetch("/api/things");
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) {
      setThings([]);
      setLoadError(!res.ok ? data?.error ?? "failed to load things" : "unexpected response loading things");
      return;
    }
    setLoadError(null);
    setThings(data);
  }
  useEffect(() => {
    load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    await fetch("/api/things", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, category, sort_order: things.length })
    });
    setText("");
    load();
  }

  async function remove(id: string) {
    if (!confirm("delete this?")) return;
    await fetch(`/api/things/${id}`, { method: "DELETE" });
    load();
  }

  async function move(list: Thing[], index: number, dir: -1 | 1) {
    const copy = swapAdjacent(list, index, dir);
    if (!copy) return;
    await persistOrder(copy, "/api/things");
    load();
  }

  async function onDrop(list: Thing[], cat: "change" | "lack", index: number) {
    if (!drag || drag.cat !== cat || drag.index === index) {
      setDrag(null);
      return;
    }
    const copy = moveItem(list, drag.index, index);
    await persistOrder(copy, "/api/things");
    setDrag(null);
    load();
  }

  const change = things.filter((t) => t.category === "change");
  const lack = things.filter((t) => t.category === "lack");

  return (
    <div>
      <div className="section-title">add an item</div>
      <form className="qi-form" onSubmit={add} style={{ marginBottom: "2.5rem" }}>
        <div>
          <label>text</label>
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div>
          <label>category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as "change" | "lack")}>
            <option value="change">things i want to change</option>
            <option value="lack">things i don&rsquo;t have</option>
          </select>
        </div>
        <button className="btn" type="submit">
          add
        </button>
      </form>

      <div style={{ display: "flex", gap: "3rem", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 16rem" }}>
          <div className="section-title">things i want to change</div>
          {loadError && (
            <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem", marginBottom: "1rem" }}>
              couldn&rsquo;t load things: {loadError}
            </div>
          )}
          <div className="table-scroll">
          <table className="admin-table">
            <tbody>
              {change.map((t, i) => (
                <tr
                  key={t.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDrop(change, "change", i)}
                  style={drag?.cat === "change" && drag.index === i ? { opacity: 0.5 } : undefined}
                >
                  <td>
                    <div className="reorder-cell">
                      <span
                        className="grip"
                        draggable
                        onDragStart={() => setDrag({ cat: "change", index: i })}
                        onDragEnd={() => setDrag(null)}
                      >
                        ⠿⠿
                      </span>
                      <div className="arrows">
                        <button className="reorder-btn" disabled={i === 0} onClick={() => move(change, i, -1)} title="move up">
                          &#9650;
                        </button>
                        <button
                          className="reorder-btn"
                          disabled={i === change.length - 1}
                          onClick={() => move(change, i, 1)}
                          title="move down"
                        >
                          &#9660;
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>{t.text}</td>
                  <td>
                    <button className="btn danger" onClick={() => remove(t.id)}>
                      delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
        <div style={{ flex: "1 1 16rem" }}>
          <div className="section-title">things i don&rsquo;t have</div>
          <div className="table-scroll">
          <table className="admin-table">
            <tbody>
              {lack.map((t, i) => (
                <tr
                  key={t.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDrop(lack, "lack", i)}
                  style={drag?.cat === "lack" && drag.index === i ? { opacity: 0.5 } : undefined}
                >
                  <td>
                    <div className="reorder-cell">
                      <span
                        className="grip"
                        draggable
                        onDragStart={() => setDrag({ cat: "lack", index: i })}
                        onDragEnd={() => setDrag(null)}
                      >
                        ⠿⠿
                      </span>
                      <div className="arrows">
                        <button className="reorder-btn" disabled={i === 0} onClick={() => move(lack, i, -1)} title="move up">
                          &#9650;
                        </button>
                        <button
                          className="reorder-btn"
                          disabled={i === lack.length - 1}
                          onClick={() => move(lack, i, 1)}
                          title="move down"
                        >
                          &#9660;
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>{t.text}</td>
                  <td>
                    <button className="btn danger" onClick={() => remove(t.id)}>
                      delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
}
