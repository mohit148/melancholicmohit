"use client";
import { useEffect } from "react";

export default function Lightbox({
  src,
  alt,
  caption,
  onClose
}: {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(0,0,0,0.86)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        cursor: "zoom-out"
      }}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="close"
        style={{
          position: "fixed",
          top: "1.2rem",
          right: "1.4rem",
          background: "none",
          border: "none",
          color: "#e5e0d8",
          fontSize: "1.6rem",
          cursor: "pointer",
          lineHeight: 1,
          padding: "0.4rem"
        }}
      >
        &times;
      </button>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "90vw",
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          cursor: "default"
        }}
      >
        <img
          src={src}
          alt={alt}
          style={{ maxWidth: "90vw", maxHeight: "75vh", objectFit: "contain", display: "block" }}
        />
        {caption && (
          <div style={{ color: "#c9c4bb", fontSize: "0.8rem", marginTop: "1rem", textAlign: "center" }}>
            {caption}
          </div>
        )}
      </div>
    </div>
  );
}
