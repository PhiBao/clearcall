"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { MarketRow } from "@/lib/client/useMarkets";
import { shortAddr } from "@/lib/solana";
import { remainingLabel, isPastEnd } from "@/lib/format";
import { winningSideLabel } from "@/lib/resolution";

const FILTERS = ["All", "Live", "Crowd-funding", "Resolved"] as const;
type Filter = typeof FILTERS[number];

export function MarketLedger({ rows, loading, error }: { rows: MarketRow[]; loading: boolean; error: string | null }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  useEffect(() => { setPage(0); }, [filter, q]);
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 30000);
    return () => window.clearInterval(id);
  }, []);

  const PAGE_SIZE = 20;
  const filtered = rows.filter((r) => {
    if (q && !r.name.toLowerCase().includes(q.toLowerCase())) return false;
    const expiredUnresolved = !r.resolved && isPastEnd(r.endTs, nowSec);
    if (filter === "Resolved") return r.resolved;
    if (filter === "Live") return !r.resolved && !expiredUnresolved;
    if (filter === "Crowd-funding") return !r.resolved && !expiredUnresolved && r.liquidityUsdc > 0;
    return true; // All: active (soonest first), then expired-unresolved, then resolved
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const shown = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  return (<>
    <div className="toolbar">
      <div className="pill-group" role="tablist" aria-label="Filter markets">
        {FILTERS.map((f) => <button key={f} role="tab" aria-selected={filter === f} className={`filter-pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <input className="search-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" aria-label="Search markets" />
    </div>

    {loading && <div className="ledger"><div className="ledger-row"><div className="skeleton-line" /><div className="skeleton-line" /><div className="skeleton-line" /></div></div>}
    {error && <div className="notice error">Couldn&apos;t read markets right now. Chain state is unchanged; reload to retry.</div>}
    {!loading && !error && shown.length === 0 && <div className="card"><div className="h3">No markets match</div><p className="muted">Clear the search, switch filter, or <Link href="/create">create a verifiable question</Link>.</p></div>}

    {shown.length > 0 && (
      <div className="ledger">
        <div className="ledger-row ledger-head"><div>Question</div><div>Implied odds</div><div>Depth</div><div>Status</div><div style={{ textAlign: "right" }}>Action</div></div>
        {shown.map((r) => {
          const expiredUnresolved = !r.resolved && isPastEnd(r.endTs, nowSec);
          return (
            <div className="ledger-row" key={r.pda}>
              <div>
                <Link href={`/market/${r.id || r.pda}`} className="market-q">{r.name}</Link>
                <div className="market-meta num">{shortAddr(r.pda)} · mUSDC</div>
              </div>
              <div className="odds"><span className="yes-text num">{(r.price * 100).toFixed(1)}%</span> <span className="muted">YES</span><br /><span className="no-text num">{((1 - r.price) * 100).toFixed(1)}%</span> <span className="muted">NO</span></div>
              <div className="num muted">{r.resolved ? "—" : r.liquidityUsdc.toFixed(2)}</div>
              <div>
                {r.resolved
                  ? <span className="status-tag resolved">resolved {winningSideLabel(r.winningSide as 0 | 1 | 2)}</span>
                  : expiredUnresolved
                    ? <span className="status-tag disputed">expired · awaiting resolution</span>
                    : <span className="status-tag live">{remainingLabel(r.endTs, nowSec)}</span>}
              </div>
              <div style={{ textAlign: "right" }}><Link className="btn btn-outline btn-sm" href={`/market/${r.id || r.pda}`}>{r.resolved ? "View" : "Trade"}</Link></div>
            </div>
          );
        })}
      </div>
    )}
    {filtered.length > PAGE_SIZE && (
      <div className="pagination" aria-label="Market list pagination">
        <button className="btn btn-outline btn-sm" disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>← Prev</button>
        <span className="muted num" style={{ fontSize: 12 }}>Page {safePage + 1} of {totalPages} · {filtered.length} markets</span>
        <button className="btn btn-outline btn-sm" disabled={safePage >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>Next →</button>
      </div>
    )}
  </>);
}
