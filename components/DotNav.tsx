"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Order matches the original static site's dot-nav exactly.
const LINKS = [
  { href: "/", label: "home" },
  { href: "/mood", label: "mood" },
  { href: "/things", label: "things" },
  { href: "/moments", label: "moments" },
  { href: "/sketchbook", label: "sketchbook" },
  { href: "/books", label: "books" },
  { href: "/goals", label: "goals" }
];

// href -> page_locks.page_key (see lib/pageLocks.ts). "/" is never lockable.
const LOCK_KEY: Record<string, string> = {
  "/mood": "mood",
  "/things": "things",
  "/moments": "moments",
  "/sketchbook": "sketchbook",
  "/books": "books",
  "/goals": "goals"
};

export default function DotNav() {
  const pathname = usePathname();
  const [lockedKeys, setLockedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/page-locks", { cache: "no-store" });
        const rows: { page_key: string; locked: boolean }[] = await res.json();
        if (!mounted || !Array.isArray(rows)) return;
        setLockedKeys(new Set(rows.filter((r) => r.locked).map((r) => r.page_key)));
      } catch {
        /* leave nav as-is on failure */
      }
    }
    load();
    const id = setInterval(load, 30000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  const visible = LINKS.filter((l) => {
    const key = LOCK_KEY[l.href];
    return !key || !lockedKeys.has(key);
  });

  return (
    <nav className="dot-nav">
      {visible.map((l) => {
        const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? "active" : ""}>
            <span className="tip">{l.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
