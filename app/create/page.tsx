"use client";
import { useState } from "react";
import { SignerBar } from "@/components/SignerBar";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient, explorerUrl } from "@/lib/pmamm";

export default function Create() {
  const s = useSigner();
  const [name, setName] = useState("");
  const [durationHrs, setDurationHrs] = useState("24");
  const [initialPrice, setInitialPrice] = useState("50");
  const [liquidity, setLiquidity] = useState("50");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ marketId: number; marketPda: string; signature: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function create() {
    setErr(null); setRes(null);
    if (!s.anchorWallet) { setErr("No signer. Use burner or connect wallet."); return; }
    if (!name.trim() || name.length > 64) { setErr("Question required, 1–64 bytes."); return; }
    const dur = Math.max(300, Math.floor(parseFloat(durationHrs || "24") * 3600));
    const bps = Math.min(9900, Math.max(100, Math.round(parseFloat(initialPrice || "50") * 100)));
    const dep = parseFloat(liquidity || "0");
    setBusy(true);
    try {
      const client = makeClient(s.connection, s.anchorWallet);
      const out = await client.send.createMarket({ name: name.trim(), durationSecs: dur, initialPriceBps: bps, depositUsdc: dep });
      setRes(out);
    } catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 300)); } finally { setBusy(false); }
  }

  return (
    <section>
      <div className="page-header"><div><div className="eyebrow">Community creation · pm-AMM</div><h1 className="h1">Create a verifiable market</h1><p className="lead">Create a pm-AMM market on PREDICT. You&apos;re the market authority (resolver). pm-AMM has <strong>no oracle</strong>; resolution is administrative + Clearcall adds transparent evidence + optional verifiable adapter. Not audited. Devnet test funds.</p></div></div>
      <div style={{ marginTop: 16 }}><SignerBar /></div>
      <div className="card grid gap-3" style={{ maxWidth: 560 }}>
        <label className="text-sm">Question <span className="muted">(1–64 bytes)</span>
          <input className="card" style={{ width: "100%", padding: 8, marginTop: 4 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Will SOL be above $100 by Friday?" maxLength={64} />
        </label>
        <label className="text-sm">Duration (hours, min ~0.083 = 300s)
          <input className="card num" style={{ width: "100%", padding: 8, marginTop: 4 }} inputMode="decimal" value={durationHrs} onChange={(e) => setDurationHrs(e.target.value)} />
        </label>
        <label className="text-sm">Initial YES price <span className="num">{initialPrice}%</span> <span className="muted">(1–99)</span>
          <input className="card num" style={{ width: "100%", padding: 8, marginTop: 4 }} inputMode="decimal" value={initialPrice} onChange={(e) => setInitialPrice(e.target.value)} />
        </label>
        <label className="text-sm">Initial liquidity <span className="muted">(USDC; you fund it)</span>
          <input className="card num" style={{ width: "100%", padding: 8, marginTop: 4 }} inputMode="decimal" value={liquidity} onChange={(e) => setLiquidity(e.target.value)} />
        </label>
        <button className="btn btn-primary" disabled={busy || !s.anchorWallet} onClick={create}>{busy ? "Creating…" : "Create market on pm-AMM"}</button>
        {err && <div className="text-sm" style={{ color: "var(--no)" }}>{err}</div>}
        {res && (
          <div className="card" style={{ background: "var(--paper)" }}>
            <div className="font-semibold">Created.</div>
            <a href={explorerUrl(res.signature)} target="_blank" rel="noreferrer" className="text-sm">View tx ↗</a>
            <div><a className="btn btn-primary" href={`/market/${res.marketId}`} style={{ marginTop: 8 }}>Open market #{res.marketId}</a></div>
            <div className="text-xs muted num" style={{ marginTop: 4 }}>{res.marketPda}</div>
            <p className="text-xs muted" style={{ marginTop: 8 }}>Resolution later: authority calls `resolveMarket(yes|no)` after expiry. Optional crowd-fund via <a href="/crowd-fund">commitment vault</a>. Honest no-oracle; not audited.</p>
          </div>
        )}
      </div>
    </section>
  );
}
