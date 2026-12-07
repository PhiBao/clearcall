"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
import { connection } from "@/lib/solana";
import { readOnlyClient, marketState, accountUrl, PM_AMM_RISKS, type MarketAccount } from "@/lib/pmamm";
import { TradePanel } from "@/components/TradePanel";
import { ClaimsPanel } from "@/components/ClaimsPanel";
import { winningSideLabel } from "@/lib/resolution";
import { remainingLabel } from "@/lib/format";
import { findResolutionRecord, type SavedResolution } from "@/lib/resolution/store";

function CurveCard({ price }: { price: number }) {
  const x = 20 + Math.max(0, Math.min(1, price)) * 480;
  const y = 130 - Math.max(0, Math.min(1, price)) * 100;
  return (
    <div className="curve-card">
      <div className="curve-header"><span style={{ fontWeight: 500 }}>PREDICT pm-AMM price</span><span className="muted num">2% fee · no oracle · illustrative curve</span></div>
      <svg viewBox="0 0 520 150" width="100%" height="150" role="img" aria-label="pm-AMM price point derived from on-chain market state">
        <line x1="20" y1="130" x2="500" y2="130" stroke="#e2e2e6" />
        <line x1="20" y1="20" x2="20" y2="130" stroke="#e2e2e6" />
        <path d="M 20 125 C 120 122, 180 42, 290 36 C 370 32, 440 28, 500 26" fill="none" stroke="#090909" strokeWidth="1.5" />
        <circle cx={x} cy={y} r="5" fill="var(--accent)" stroke="#090909" strokeWidth="1.5" />
        <text x="24" y="16" fontSize="11" fill="#888888">1.00 USDC</text>
        <text x="456" y="145" fontSize="11" fill="#888888">Depth</text>
      </svg>
    </div>
  );
}

export default function MarketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [acct, setAcct] = useState<MarketAccount | null>(null);
  const [pda, setPda] = useState<PublicKey | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<SavedResolution | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const client = readOnlyClient(connection());
        const p = /^\d+$/.test(id) ? client.marketPda(Number(id)) : new PublicKey(id);
        const m = await client.fetchMarket(p);
        if (!cancelled) { setAcct(m); setPda(p); try { setSavedRecord(findResolutionRecord(p.toBase58())); } catch { /* local only */ } }
      } catch (e: any) { if (!cancelled) setErr(e?.message ?? String(e)); }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // Keep state fresh so expiry/resolution flips without reload.
  useEffect(() => {
    const timerId = window.setInterval(async () => {
      try {
        const client = readOnlyClient(connection());
        const p = /^(\d+)$/.test(id) ? client.marketPda(Number(id)) : new PublicKey(id);
        const m = await client.fetchMarket(p);
        setAcct(m); setPda(p);
      } catch { /* keep last good state; next tick retries */ }
    }, 30000);
    return () => window.clearInterval(timerId);
  }, [id]);

  const name = acct ? Buffer.from((acct as any).name ?? []).toString().replace(/\0.*$/, "") : "";
  const ms = acct ? (() => { try { return marketState(acct as any); } catch { return null; } })() : null;
  const winningSide = Number((acct as any)?.winningSide?.toString?.() ?? (acct as any)?.winningSide ?? 0);
  const resolved = !!(acct as any)?.resolved;

  return (
    <section>
      <div style={{ marginBottom: 16 }}><Link className="btn btn-outline btn-sm" href="/">← All markets</Link></div>
      {err && <div className="notice error">Could not load market: {err.slice(0, 160)}. No fake data.</div>}
      {!acct && !err && <div className="card"><div className="skeleton-line" /><div className="skeleton-line" /></div>}
      {acct && pda && ms && (
        <>
          <div className="eyebrow">PREDICT pm-AMM · Solana devnet</div>
          <h1 className="h1">{name}</h1>
          <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className={`status-tag ${resolved ? "resolved" : ms.expired ? "disputed" : "live"}`}>{resolved ? `Resolved ${winningSideLabel(winningSide as any)}` : ms.expired ? "Expired · awaiting resolution" : "Live"}</span>
            <span className="muted num">{resolved ? "settled" : remainingLabel(Number((acct as any).endTs?.toNumber?.() ?? (acct as any).endTs ?? 0))}</span>
            <a className="muted num" href={accountUrl(pda.toBase58())} target="_blank" rel="noreferrer">account ↗</a>
          </div>

          <div className="workspace" style={{ marginTop: 24 }}>
            <div>
              <CurveCard price={ms.price} />
              <div className="card">
                <div className="eyebrow">Resolution criteria</div>
                <p style={{ marginTop: 8 }}>Resolves YES if the pre-committed source meets the question; otherwise NO. Resolution is administrative on pm-AMM, with Clearcall evidence, a dispute window and an optional verifiable price adapter.</p>
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <span className="muted" style={{ fontSize: 13 }}>Type: administrative + public evidence · not trustless-oracle</span>
                  <Link className="btn btn-outline btn-sm" href={`/resolve?market=${pda.toBase58()}`}>Inspect evidence</Link>
                </div>
              </div>
              {savedRecord && (
                <div className="card" style={{ marginTop: 16 }}>
                  <div className="eyebrow">Saved resolution record (this browser)</div>
                  <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
                    {savedRecord.side.toUpperCase()} · {new Date(savedRecord.at).toLocaleString()} · resolver <span className="num">{savedRecord.resolver.slice(0, 6)}…</span> · <a href={accountUrl(savedRecord.tx)} target="_blank" rel="noreferrer">tx ↗</a>
                  </p>
                  {savedRecord.evidence && <p className="muted" style={{ fontSize: 12, marginTop: 6, whiteSpace: "pre-wrap" }}>{savedRecord.evidence.slice(0, 400)}</p>}
                  <p className="muted" style={{ fontSize: 11, marginTop: 6 }}>On-chain winningSide is truth; this is a local evidence copy.</p>
                </div>
              )}
              <details className="card" style={{ marginTop: 16 }}><summary className="eyebrow" style={{ cursor: "pointer" }}>Honest pm-AMM limits</summary><ul className="muted" style={{ fontSize: 12, paddingLeft: 16 }}>{PM_AMM_RISKS.map((r, i) => <li key={i}>{r}</li>)}</ul></details>
            </div>
            <div style={{ display: "grid", gap: 16 }}>
              <TradePanel market={pda} marketState={acct} />
              <ClaimsPanel market={pda} acct={acct} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
