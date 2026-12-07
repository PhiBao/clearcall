"use client";
import Link from "next/link";
import type { MarketRow } from "@/lib/client/useMarkets";
import { shortAddr } from "@/lib/solana";

export function FeaturedMarket({ rows, loading, error }: { rows: MarketRow[]; loading: boolean; error?: string | null }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const top = rows.find((r) => !r.resolved && r.endTs > nowSec);
  return (
    <div className="featured-panel">
      <div className="featured-grid">
        <div className="featured-photo">
          <div>
            <div className="eyebrow">Featured market · live on-chain</div>
            <div className="h2" style={{ marginTop: 8, color: "#fff", maxWidth: 420 }}>
              {loading ? "Reading pm-AMM markets…" : error ? "Couldn't read markets" : top ? top.name : "No active markets yet"}
            </div>
            <div className="muted" style={{ marginTop: 6, fontSize: 13 }}>
              {loading ? "Reading on-chain state…" : top ? `${shortAddr(top.pda)} · ends ${new Date(top.endTs * 1000).toLocaleString()}` : "Create the first verifiable question."}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, marginTop: 20 }}>
            <div>
              <div className="num" style={{ fontSize: 28, lineHeight: "30px", fontWeight: 500, color: "var(--accent)" }}>{top ? `${(top.price * 100).toFixed(1)}% YES` : "—"}</div>
              <div className="num muted" style={{ fontSize: 13 }}>{loading ? "—" : top ? `${top.liquidityUsdc.toFixed(2)} mUSDC depth` : "devnet"}</div>
            </div>
            {top ? <Link className="btn btn-teal btn-sm" href={`/market/${top.id || top.pda}`}>Trade ↗</Link> : <Link className="btn btn-teal btn-sm" href="/create">Create ↗</Link>}
          </div>
        </div>
        <div className="featured-side">
          <div>
            <div className="eyebrow">Start in 90 seconds</div>
            <div className="h2" style={{ marginTop: 8 }}>No wallet required to try.</div>
            <ul className="quick-steps">
              <li><span className="step-num num">01</span><span>Demo wallet is ready — pre-funded devnet test funds (auto-refills if low).</span></li>
              <li><span className="step-num num">02</span><span>Pick YES or NO — see exact pm-AMM quote &amp; 2% fee.</span></li>
              <li><span className="step-num num">03</span><span>Inspect public resolution evidence before trading.</span></li>
            </ul>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="btn btn-teal btn-sm" href={top ? `/market/${top.id || top.pda}` : "/create"}>Try a trade</Link>
            <Link className="btn btn-outline btn-sm" href="/resolve">Resolution rules</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
