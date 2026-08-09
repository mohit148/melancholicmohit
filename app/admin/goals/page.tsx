"use client";
import { useEffect, useState } from "react";
import { persistOrder, swapAdjacent, moveItem } from "@/lib/reorder";

type Goal = { id: string; text: string; done: boolean; sort_order: number };

export default function AdminGoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [text, setText] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  async function load() {
    const res = await fetch("/api/goals");
    const data = await res.json();
    if (!res.ok || !Array.isArray(data)) {
      setGoals([]);
      setLoadError(!res.ok ? data?.error ?? "failed to load goals" : "unexpected response loading goals");
      return;
    }
    setLoadError(null);
    setGoals(data);
  }
  useEffect(() => {
    load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    await fetch("/api/goals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, sort_order: goals.length })
    });
    setText("");
    load();
  }

  async function toggle(g: Goal) {
    await fetch(`/api/goals/${g.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ done: !g.done })
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("delete this goal?")) return;
    await fetch(`/api/goals/${id}`, { method: "DELETE" });
    load();
  }

  function move(index: number, dir: -1 | 1) {
    const copy = swapAdjacent(goals, index, dir);
    if (!copy) return;
    setGoals(copy);
    persistOrder(copy, "/api/goals");
  }

  function onDrop(index: number) {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    const copy = moveItem(goals, dragIndex, index);
    setGoals(copy);
    persistOrder(copy, "/api/goals");
    setDragIndex(null);
  }

  return (
    <div>
      <div className="section-title">add a goal</div>
      <form className="qi-form" onSubmit={add} style={{ marginBottom: "2.5rem", flexDirection: "row", gap: "0.7rem" }}>
        <input
          type="text"
          placeholder="learn guitar"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ flex: 1 }}
        />
        <button className="btn" type="submit">
          add
        </button>
      </form>

      <div className="section-title">all goals</div>
      {loadError && (
        <div style={{ color: "var(--fg-faint)", fontSize: "0.85rem", marginBottom: "1rem" }}>
          couldn&rsquo;t load goals: {loadError}
        </div>
      )}
      <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th>text</th>
            <th>done</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {goals.map((g, i) => (
            <tr
              key={g.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              style={dragIndex === i ? { opacity: 0.5 } : undefined}
            >
              <td>
                <div className="reorder-cell">
                  <span className="grip" draggable onDragStart={() => setDragIndex(i)} onDragEnd={() => setDragIndex(null)}>
                    ⠿⠿
                  </span>
                  <div className="arrows">
                    <button className="reorder-btn" disabled={i === 0} onClick={() => move(i, -1)} title="move up">
                      &#9650;
                    </button>
                    <button
                      className="reorder-btn"
                      disabled={i === goals.length - 1}
                      onClick={() => move(i, 1)}
                      title="move down"
                    >
                      &#9660;
                    </button>
                  </div>
                </div>
              </td>
              <td>{g.text}</td>
              <td>
                <button className="btn secondary" onClick={() => toggle(g)}>
                  {g.done ? "mark undone" : "mark done"}
                </button>
              </td>
              <td>
                <button className="btn danger" onClick={() => remove(g.id)}>
                  delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
