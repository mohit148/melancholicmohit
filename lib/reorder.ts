// Shared by admin list pages (books, sketches, goals, things, artists) that let you
// reorder items with up/down controls. Swaps two adjacent items locally, then persists
// the *whole* list's sort_order as 0..n-1 — not just the two swapped items — because
// older rows can share a stale sort_order of 0, which would make a two-item swap
// ambiguous. Scoped to whatever array you pass in, so callers filtering a shared table
// by category (e.g. "things") can pass just that category's subset.
export async function persistOrder<T extends { id: string }>(items: T[], apiBase: string) {
  await Promise.all(
    items.map((item, i) =>
      fetch(`${apiBase}/${item.id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sort_order: i })
      })
    )
  );
}

export function swapAdjacent<T>(arr: T[], index: number, dir: -1 | 1): T[] | null {
  const newIndex = index + dir;
  if (newIndex < 0 || newIndex >= arr.length) return null;
  const copy = [...arr];
  [copy[index], copy[newIndex]] = [copy[newIndex], copy[index]];
  return copy;
}

// Used for actual drag-and-drop (as opposed to the adjacent-swap the arrow
// buttons do) — pulls the item at `from` out and reinserts it at `to`.
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}
