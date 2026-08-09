"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="page">
      <div className="content-inner">
        <div className="top">
          <span className="mark">a quiet index</span>
          <span className="meta">admin</span>
        </div>
        <div className="content">
          <div className="admin-nav">
            <Link href="/admin">dashboard</Link>
            <Link href="/admin/books">books</Link>
            <Link href="/admin/sketches">sketches</Link>
            <Link href="/admin/journal">journal / moments</Link>
            <Link href="/admin/goals">goals</Link>
            <Link href="/admin/things">things</Link>
            <Link href="/admin/artists">fav artists</Link>
            <Link href="/admin/page-text">page text</Link>
            <Link href="/admin/locks">page locks</Link>
            <button
              onClick={logout}
              style={{
                background: "none",
                border: "none",
                color: "var(--fg-dim)",
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: "0.85rem",
                padding: 0
              }}
            >
              log out
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
