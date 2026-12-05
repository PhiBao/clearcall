"use client";
import { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { SignerBar } from "@/components/SignerBar";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient } from "@/lib/pmamm";

export default function CrowdFund() {
  const s = useSigner();
  const [name, setName] = useState("");
  const [commitHrs, setCommitHrs] = useState("1");
  const [marketHrs, setMarketHrs] = useState("24");
  const [minTotal, setMinTotal] = useState("50");
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [amount, setAmount] = useState("10");
  const [vault, setVault] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  function need() { if (!s.anchorWallet) { setErr("No signer."); return null; } return makeClient(s.connection, s.anchorWallet); }

  async function createVault() {
    setErr(null); setMsg(null); const c = need(); if (!c) return; setBusy(true);
    try {
      const v = await c.send.createVault({ name: name || "Clearcall vault", commitDurationSecs: Math.max(60, Math.floor(parseFloat(commitHrs || "1") * 3600)), marketDurationSecs: Math.max(300, Math.floor(parseFloat(marketHrs || "24") * 3600)), minTotalUsdc: parseFloat(minTotal || "0") });
      setVault(v.vaultPda); setMsg(`Vault created. Commit window then permissionless launch. tx ${v.signature.slice(0, 8)}…`);
    } catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 300)); } finally { setBusy(false); }
  }
  async function commit() {
    setErr(null); setMsg(null); const c = need(); if (!c || !vault) return; setBusy(true);
    try { await c.send.vaultCommit(new PublicKey(vault), side, parseFloat(amount || "0")); setMsg("Committed. Launch after commit window; committers become LPs."); }
    catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 300)); } finally { setBusy(false); }
  }
  async function launch() {
    setErr(null); setMsg(null); const c = need(); if (!c || !vault) return; setBusy(true);
    try { const lm = await c.send.launchVaultMarket(new PublicKey(vault)); setMsg(`Launched market #${lm.marketId}. <a href="/market/${lm.marketId}">open</a>`); }
    catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 300) + " (need commit window passed + min-total met)"); } finally { setBusy(false); }
  }
  async function claimCommitter() { /* claim after launch; needs market pda; simplified */ setMsg("Claim committer after launch on the market + proof pages."); }

  return (
    <section>
      <div className="page-header"><div><div className="eyebrow">Commitment vaults · pm-AMM</div><h1 className="h1">Crowd-bootstrapped liquidity</h1><p className="lead">&quot;Anyone can ask a question; almost nobody can fund the market.&quot; pm-AMM <strong>commitment vaults</strong>: commit YES/NO before launch; if min-total met, launch permissionlessly; committers become LPs; <strong>refund if not met</strong>; honest. Not audited.</p></div></div>
      <div style={{ marginTop: 16 }}><SignerBar /></div>
      <div className="card grid gap-3" style={{ maxWidth: 560, marginTop: 16 }}>
        <input className="card" style={{ padding: 8 }} placeholder="Vault name" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="grid grid-cols-3 gap-2">
          <label className="text-xs">commit hrs<input className="card num" style={{ padding: 8, width: "100%" }} value={commitHrs} onChange={(e) => setCommitHrs(e.target.value)} /></label>
          <label className="text-xs">market hrs<input className="card num" style={{ padding: 8, width: "100%" }} value={marketHrs} onChange={(e) => setMarketHrs(e.target.value)} /></label>
          <label className="text-xs">min total<input className="card num" style={{ padding: 8, width: "100%" }} value={minTotal} onChange={(e) => setMinTotal(e.target.value)} /></label>
        </div>
        <button className="btn btn-primary" disabled={busy || !s.anchorWallet} onClick={createVault}>{busy ? "…" : "Create vault"}</button>
        {vault && (
          <div className="card" style={{ background: "var(--paper)" }}>
            <div className="text-xs num muted">{vault}</div>
            <div className="grid grid-cols-3 gap-2" style={{ marginTop: 8 }}>
              <select className="card" value={side} onChange={(e) => setSide(e.target.value as any)}><option value="yes">YES</option><option value="no">NO</option></select>
              <input className="card num" style={{ padding: 8 }} value={amount} onChange={(e) => setAmount(e.target.value)} />
              <button className="btn btn-yes" disabled={busy} onClick={commit}>Commit</button>
            </div>
            <div className="flex gap-2" style={{ marginTop: 8 }}>
              <button className="btn btn-primary" disabled={busy} onClick={launch}>Launch market</button>
              <button className="btn btn-ghost" onClick={claimCommitter}>Claim/refund</button>
            </div>
          </div>
        )}
        {msg && <div className="text-sm" dangerouslySetInnerHTML={{ __html: msg }} />}
        {err && <div className="text-sm" style={{ color: "var(--no)" }}>{err}</div>}
      </div>
    </section>
  );
}
