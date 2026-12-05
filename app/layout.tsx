import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Clearcall",
  description: "Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right.",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon-32.png", sizes: "32x32" }], apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--line)" }}>
            <Link href="/" className="font-bold tracking-tight no-underline" style={{ color: "var(--ink)" }}>Clearcall</Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/discover" className="no-underline">Discover</Link>
              <Link href="/create" className="no-underline">Create</Link>
              <Link href="/crowd-fund" className="no-underline">Crowd-fund</Link>
              <Link href="/proof" className="no-underline">Proof</Link>
              <Link href="/track-record" className="no-underline">Track record</Link>
            </nav>
          </header>
          <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
          <footer className="px-6 py-8 text-xs muted border-t" style={{ borderColor: "var(--line)" }}>
            Clearcall · pm-AMM (PREDICT) on Solana · honest limits: pm-AMM not audited; no oracle; manual + optional verifiable resolution; no real-funds demo. Not investment advice.
          </footer>
        </Providers>
      </body>
    </html>
  );
}
