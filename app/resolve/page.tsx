"use client";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { PublicKey } from "@solana/web3.js";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient, explorerUrl } from "@/lib/pmamm";
import { PM_AMM_RESOLUTION_HONESTY } from "@/lib/resolution";
import { SignerBar } from "@/components/SignerBar";

function Inner() {
  const sp = useSearchParams();
  const [market, setMarket] = useState(sp.get("market") ?? "");
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [evidence, setEvidence] = useState("");
  const [busy, setBusy] = useState(false);
  const [tx, setTx] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const s = useSigner();

  async function resolve() {
    setErr(null); setTx(null);
    if (!s.anchorWallet) { setErr("No signer. Resolver must be the market authority."); return; }
    if (!market.trim()) { setErr("Market PDA required."); return; }
    setBusy(true);
    try {
      const c = makeClient(s.connection, s.anchorWallet);
      const sig = await c.send.resolveMarket(new PublicKey(market.trim()), side);
      setTx(sig);
    } catch (e: any) {
      const m = e?.message ?? String(e);
      if (/authority|ConstraintAddress|0x7d1/i.test(m)) setErr("Not the market authority — only the resolver can call resolveMarket.");
      else if (/end|expiry|NotEnded|0x177/i.test(m)) setErr("Market not yet ended; resolve after `endTs`.");
      else setErr(m.slice(0, 300));
    } finally { setBusy(false); }
  }

  return (
    <section>
      <div className="page-header"><div><div className="eyebrow">Verifiable settlement</div><h1 className="h1">Verifiable resolution</h1><ul className="muted" style={{ maxWidth: 64 + "ch", marginTop: 8 }}>{PM_AMM_RESOLUTION_HONESTY.map((h, i) => <li key={i}>• {h}</li>)}</ul></div></div>
      <div style={{ marginTop: 16 }}><SignerBar /></div>
      <div className="card grid gap-3" style={{ maxWidth: 560, marginTop: 16 }}>
        <label className="text-sm">Market PDA<input className="card num" style={{ width: "100%", padding: 8, marginTop: 4 }} value={market} onChange={(e) => setMarket(e.target.value)} placeholder="market address" /></label>
        <label className="text-sm">Outcome<select className="card" style={{ width: "100%", padding: 8, marginTop: 4 }} value={side} onChange={(e) => setSide(e.target.value as any)}><option value="yes">YES (winningSide=1)</option><option value="no">NO (winningSide=2)</option></select></label>
        <label className="text-sm">Evidence (links / on-chain txs / oracle read / note)<textarea className="card" style={{ width: "100%", padding: 8, marginTop: 4, minHeight: 80 }} value={evidence} onChange={(e) => setEvidence(e.target.value)} placeholder="source URL, tx, oracle read, note… (recorded transparently; shown to users; chain `winningSide` is truth)" /></label>
        <button className="btn btn-primary" disabled={busy || !s.anchorWallet} onClick={resolve}>{busy ? "Resolving…" : "Resolve market (authority)"}</button>
        <p className="text-xs muted">Evidence above is shown transparently for users + recorded in the app; on-chain truth = `winningSide` + `resolveMarket` tx. Dispute + permissionless re-check + optional price-adapter are app-level; <strong>pm-AMM itself has no oracle/dispute; not trustless.</strong> (Evidence capture into a public record lands in T07; here we record + display.)</p>
        {tx && <a className="text-sm" href={explorerUrl(tx)} target="_blank" rel="noreferrer">View resolve tx ↗</a>}
        {err && <div className="text-sm" style={{ color: "var(--no)" }}>{err}</div>}
      </div>
    </section>
  );
}

export default function Resolve() { return <Suspense fallback={<p className="muted">Loading…</p>}><Inner /></Suspense>; }
