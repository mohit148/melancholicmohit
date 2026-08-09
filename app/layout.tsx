import type { Metadata } from "next";
import "./globals.css";
import DotNav from "@/components/DotNav";

export const metadata: Metadata = {
  title: "a quiet index",
  description: "a quiet, personal index."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <svg width="0" height="0">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </svg>
        <div className="grain" style={{ filter: "url(#noise)" }} />
        <DotNav />
        {children}
      </body>
    </html>
  );
}
