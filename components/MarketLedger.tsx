"use client";
import { useState } from "react";
import Link from "next/link";
import type { MarketRow } from "@/lib/client/useMarkets";
import { shortAddr } from "@/lib/solana";

const FILTERS = ["All", "Live", "Crowd-funding", "Resolved"] as const;
type Filter = typeof FILTERS[number];

export function MarketLedger({ rows, loading, error }: { rows: MarketRow[]; loading: boolean; error: string | null }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [q, setQ] = useState("");

  const shown = rows.filter((r) => {
    if (q && !r.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (filter === "Live") return r.secondsLeft > 0;
    if (filter === "Crowd-funding") return r.liquidityUsdc > 0;
    if (filter === "Resolved") return r.resolved;
    return true;
  }).slice(0, 100);

  return (<>
    <div className="toolbar">
      <div className="pill-group" role="tablist" aria-label="Filter markets">
        {FILTERS.map((f) => <button key={f} role="tab" aria-selected={filter === f} className={`filter-pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <input className="search-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" aria-label="Search markets" />
    </div>

    {loading && <div className="ledger"><div className="ledger-row"><div className="skeleton-line" /><div className="skeleton-line" /><div className="skeleton-line" /></div></div>}
    {error && <div className="notice error">Could not read chain: {error.slice(0, 120)}. Nothing is fabricated.</div>}
    {!loading && !error && shown.length === 0 && <div className="card"><div className="h3">No markets match</div><p className="muted">Clear the search or <Link href="/create">create a verifiable question</Link>.</p></div>}

    {shown.length > 0 && (
      <div className="ledger">
        <div className="ledger-row ledger-head"><div>Question</div><div>Implied odds</div><div>Liquidity</div><div>Status</div><div style={{ textAlign: "right" }}>Action</div></div>
        {shown.map((r) => (
          <div className="ledger-row" key={r.pda}>
            <div>
              <Link href={`/market/${r.id || r.pda}`} className="market-q">{r.name}</Link>
              <div className="market-meta num">{shortAddr(r.pda)} · mUSDC pool</div>
            </div>
            <div className="odds"><span className="yes-text num">{(r.price * 100).toFixed(1)}%</span> <span className="muted">YES</span><br /><span className="no-text num">{((1 - r.price) * 100).toFixed(1)}%</span> <span className="muted">NO</span></div>
            <div className="num muted">{r.liquidityUsdc.toFixed(2)}</div>
            <div><span className="status-tag live">{Math.floor(r.secondsLeft / 3600)}h left</span></div>
            <div style={{ textAlign: "right" }}><Link className="btn btn-outline btn-sm" href={`/market/${r.id || r.pda}`}>Trade</Link></div>
          </div>
        ))}
      </div>
    )}
  </>);
}
