"use client";
import { useState } from "react";
import { explorerUrl } from "@/lib/pmamm";
import { saveResolutionRecord } from "@/lib/resolution/store";

interface Bundle {
  market: string; name: string; expired: boolean; resolved: boolean; winningSide: number;
  parsed: { asset: string; strike: number } | null;
  price: { usd: number; at: number; source: string } | null;
  proposedSide: "yes" | "no" | null; rationale: string; canSubmit: boolean; blockers: string[];
  payoutModel: string; agentPubkey: string | null; authority: string; cluster: string;
}

export function AgentEvidence({ defaultMarket = "" }: { defaultMarket?: string }) {
  const [market, setMarket] = useState(defaultMarket);
  const [busy, setBusy] = useState<string | null>(null);
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [memoTx, setMemoTx] = useState<string | null>(null);
  const [resolveTx, setResolveTx] = useState<string | null>(null);
  const [scan, setScan] = useState<Array<Record<string, unknown>> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function copyGuide() {
    setCopied(null);
    const guideUrl = new URL("/llms.txt", window.location.origin).href;
    try {
      const text = await (await fetch("/llms.txt", { cache: "no-store" })).text();
      await navigator.clipboard.writeText(text);
      setCopied("Agent guide copied — paste it into your agent.");
    } catch {
      try { await navigator.clipboard.writeText(guideUrl); setCopied("Guide link copied."); }
      catch { setCopied("Open /llms.txt manually to copy it."); }
    }
  }

  async function call(action: string, extra: Record<string, unknown> = {}) {
    setErr(null); setBusy(action);
    try {
      const res = await fetch("/api/agent/resolve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ market: market.trim(), action, ...extra }) });
      const j = await res.json().catch(() => null);
      if (j?.bundle) { setBundle(j.bundle); setHash(j.evidenceHash ?? null); }
      if (j?.memoTx) setMemoTx(j.memoTx);
      if (j?.resolveTx) {
        setResolveTx(j.resolveTx);
        // Refresh proposal so the card reflects on-chain resolved state.
        try {
          const again = await (await fetch("/api/agent/resolve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ market: market.trim(), action: "propose" }) })).json();
          if (again?.bundle) { setBundle(again.bundle); setHash(again.evidenceHash ?? null); }
        } catch { /* keep prior bundle */ }
        if (j.bundle?.proposedSide) {
          try { saveResolutionRecord({ market: (j.bundle.market as string) ?? market.trim(), side: j.bundle.proposedSide, evidence: `${j.bundle.rationale ?? ""}\nEvidence hash ${j.evidenceHash ?? ""}\nMemo ${j.memoTx ?? ""}`, tx: j.resolveTx, resolver: (j.bundle.agentPubkey as string) ?? "agent", at: Date.now() }); } catch { /* local only */ }
        }
      }
      if (j?.markets) setScan(j.markets);
      if (!res.ok) setErr(j?.error ?? `HTTP ${res.status}`);
      return j;
    } catch (e: any) { setErr(e?.message ?? String(e)); return null; }
    finally { setBusy(null); }
  }

  return (
    <div className="card" style={{ marginTop: 20 }} aria-label="Agent resolution">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div>
          <div className="eyebrow">Agent-native resolution</div>
          <div className="h3" style={{ marginTop: 6 }}>Agent mints evidence, then submits</div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <a className="btn btn-outline btn-sm" href="/llms.txt" target="_blank" rel="noreferrer">Agent guide ↗</a>
          <button className="btn btn-outline btn-sm" onClick={copyGuide}>Copy guide</button>
          <button className="btn btn-outline btn-sm" disabled={busy !== null} onClick={() => call("scan")}>{busy === "scan" ? "Scanning…" : "Scan Clearcall markets"}</button>
        </div>
      </div>
      <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
        The agent reads the market on-chain, parses templated price questions (e.g. “SOL above $65”), fetches a price source, builds an evidence bundle, hashes it and mints it as an on-chain memo. Only if the agent wallet is the market authority and the market has expired can it submit <code className="num">resolveMarket</code>. Payout: no separate resolution reward in pm-AMM; for seeded markets the creator (agent wallet) accrues 50% of the 2% swap fee automatically.
      </p>

      <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
        <input className="input num" style={{ flex: "1 1 260px" }} value={market} onChange={(e) => setMarket(e.target.value)} placeholder="Market PDA" aria-label="Market PDA for agent" />
        <button className="btn btn-outline btn-sm" disabled={busy !== null || !market.trim()} onClick={() => call("propose")}>{busy === "propose" ? "Building…" : "Build evidence"}</button>
        <button className="btn btn-outline btn-sm" disabled={busy !== null || !bundle} onClick={() => call("mint")}>{busy === "mint" ? "Minting…" : "Mint evidence (memo tx)"}</button>
        <button className="btn btn-teal btn-sm" disabled={busy !== null || !bundle?.canSubmit} onClick={() => call("resolve")}>{busy === "resolve" ? "Submitting…" : "Submit resolution (agent)"}</button>
      </div>

      {copied && <div className="notice success" role="status">{copied}</div>}
      {err && <div className="notice error" role="alert">{err}</div>}

      {bundle && (
        <div style={{ marginTop: 14 }}>
          <div className="quote-box">
            <div className="quote-row"><span className="q-label">Question</span><span className="q-val">{bundle.name}</span></div>
            <div className="quote-row"><span className="q-label">Proposed side</span><span className="q-val num">{bundle.proposedSide ? bundle.proposedSide.toUpperCase() : bundle.resolved ? `on-chain ${bundle.winningSide}` : "—"}</span></div>
            <div className="quote-row"><span className="q-label">Price read</span><span className="q-val num">{bundle.price ? `$${bundle.price.usd} · ${bundle.price.source}` : "unavailable"}</span></div>
            <div className="quote-row"><span className="q-label">Authority = agent?</span><span className="q-val num">{bundle.authority && bundle.agentPubkey ? (bundle.authority === bundle.agentPubkey ? "yes" : "no") : "unknown"}</span></div>
            <div className="quote-row"><span className="q-label">Evidence hash</span><span className="q-val num" style={{ fontSize: 11, wordBreak: "break-all" }}>{hash ?? "—"}</span></div>
          </div>
          <p className="muted" style={{ fontSize: 12 }}>{bundle.rationale}</p>
          {bundle.blockers.length > 0 && <p className="muted" style={{ fontSize: 12 }}>Blocked: {bundle.blockers.join("; ")}</p>}
          <p className="muted" style={{ fontSize: 12 }}>{bundle.payoutModel}</p>
        </div>
      )}

      {memoTx && <div className="notice info">Evidence minted. <a href={explorerUrl(memoTx)} target="_blank" rel="noreferrer">Memo tx ↗</a> <span className="num">{memoTx.slice(0, 8)}…</span></div>}
      {resolveTx && <div className="notice success">Agent resolution submitted. <a href={explorerUrl(resolveTx)} target="_blank" rel="noreferrer">Resolve tx ↗</a> <span className="num">{resolveTx.slice(0, 8)}…</span> Record saved in this browser.</div>}

      {scan && scan.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="eyebrow">Agent scan · Clearcall markets</div>
          <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
            {scan.map((r: any) => (
              <button key={String(r.market)} className="btn btn-outline btn-sm" style={{ justifyContent: "space-between" }} onClick={() => { setMarket(String(r.market)); setBundle(null); setHash(null); setMemoTx(null); setResolveTx(null); }}>
                <span>{String(r.name ?? r.market).slice(0, 56)}</span>
                <span className="num muted">{r.resolved ? "resolved" : r.expired ? `expired → ${String(r.proposedSide ?? "?").toUpperCase()}` : "active"}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
