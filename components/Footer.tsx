"use client";
import { useEffect, useState } from "react";

export default function Footer({
  prevHref,
  prevLabel,
  nextHref,
  nextLabel
}: {
  prevHref: string;
  prevLabel: string;
  nextHref: string;
  nextLabel: string;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("qi-theme")) as
      | "dark"
      | "light"
      | null;
    const initial = saved ?? "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("qi-theme", next);
  }

  return (
    <footer>
      <div className="credit">made with &lt;3 by me</div>
      <div className="center">&#10022;&nbsp;&nbsp;quiet index</div>
      <div className="right">
        <div className="arrows">
          <a href={prevHref} title={prevLabel}>&#8592;</a>
          <a href={nextHref} title={nextLabel}>&#8594;</a>
        </div>
        <button className="theme-btn" onClick={toggleTheme}>&#9681;</button>
      </div>
    </footer>
  );
}
