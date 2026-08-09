"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const params = useSearchParams();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password })
    });
    if (res.ok) {
      router.push(params.get("next") || "/admin");
      router.refresh();
    } else {
      setError("wrong password.");
    }
  }

  return (
    <div className="page">
      <div className="content-inner">
        <div className="top">
          <span className="mark">a quiet index</span>
          <span className="meta">admin login</span>
        </div>
        <div className="content">
          <form className="qi-form" onSubmit={submit}>
            <div>
              <label htmlFor="password">password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
            {error && <div style={{ color: "#c07a6f", fontSize: "0.8rem" }}>{error}</div>}
            <button className="btn" type="submit">
              enter
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
