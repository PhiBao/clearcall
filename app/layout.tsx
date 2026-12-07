import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { AppChrome } from "@/components/AppChrome";

export const metadata: Metadata = {
  title: "Clearcall — verifiable prediction markets",
  description: "Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right.",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon-32.png", sizes: "32x32" }], apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AppChrome />
          <main className="app-main">{children}</main>
          <footer className="app-footer">
            <div className="footer-inner">
              <span>Clearcall · PREDICT pm-AMM · Solana devnet · test funds only</span>
              <span>Not audited · no oracle · manual + optional verifiable resolution · not investment advice</span><span><a href="/llms.txt">Agent guide (llms.txt)</a> · <a href="/api/mcp">MCP</a></span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
