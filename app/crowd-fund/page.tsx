"use client";
import { useState } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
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

  const client = () => (s.anchorWallet ? makeClient(s.connection, s.anchorWallet) : null);

  async function createVault() {
    setErr(null); setMsg(null);
    const c = client(); if (!c) { setErr("Use the burner or connect a wallet in the header."); return; }
    setBusy(true);
    try {
      const v = await c.send.createVault({ name: name || "Clearcall vault", commitDurationSecs: Math.max(60, Math.floor(parseFloat(commitHrs || "1") * 3600)), marketDurationSecs: Math.max(300, Math.floor(parseFloat(marketHrs || "24") * 3600)), minTotalUsdc: parseFloat(minTotal || "0") });
      setVault(v.vaultPda);
      setMsg(`Vault created · ${v.signature.slice(0, 10)}…`);
    } catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 220)); } finally { setBusy(false); }
  }
  async function commit() {
    setErr(null); setMsg(null);
    const c = client(); if (!c || !vault) return;
    setBusy(true);
    try { await c.send.vaultCommit(new PublicKey(vault), side, parseFloat(amount || "0")); setMsg("Committed. Committers become LPs when the market launches."); }
    catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 220)); } finally { setBusy(false); }
  }
  async function launch() {
    setErr(null); setMsg(null);
    const c = client(); if (!c || !vault) return;
    setBusy(true);
    try { const lm = await c.send.launchVaultMarket(new PublicKey(vault)); setMsg(`Launched market #${lm.marketId}.`); }
    catch (e: any) { setErr((e?.message ?? String(e)).slice(0, 220) + " · commit window must have passed and min-total met."); } finally { setBusy(false); }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Commitment vaults · PREDICT pm-AMM</div>
          <h1 className="h1">Crowd-bootstrapped liquidity</h1>
          <p className="lead">“Anyone can ask a question; almost nobody can fund the market.” Commit before launch; if the target is met, launch permissionlessly. Committers become LPs; refunds if not met.</p>
        </div>
        <Link className="btn btn-outline" href="/create">Single-creator market ↗</Link>
      </div>

      <div className="workspace">
        <div>
          <div className="card">
            <div className="eyebrow">Step 01 · Vault brief</div>
            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="vname"><span>Name</span><span className="field-hint">shown on-chain</span></label>
              <input id="vname" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Will SOL close above $70?" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: 10 }}>
              <div className="field"><label htmlFor="ch"><span>Commit window</span><span className="field-hint">hours</span></label><input id="ch" className="input num" value={commitHrs} onChange={(e) => setCommitHrs(e.target.value)} /></div>
              <div className="field"><label htmlFor="mh"><span>Duration</span><span className="field-hint">hours</span></label><input id="mh" className="input num" value={marketHrs} onChange={(e) => setMarketHrs(e.target.value)} /></div>
              <div className="field"><label htmlFor="min"><span>Min total</span><span className="field-hint">mUSDC</span></label><input id="min" className="input num" value={minTotal} onChange={(e) => setMinTotal(e.target.value)} /></div>
            </div>
            <p className="muted" style={{ fontSize: 12, marginBottom: 10 }}>Commit {commitHrs || "—"}h · market runs {marketHrs || "—"}h · launches at ≥ {minTotal || "—"} mUSDC committed, otherwise refunds.</p>
            <button className="btn btn-primary btn-lg" disabled={busy || !s.anchorWallet} onClick={createVault}>{busy ? "Creating…" : "Create vault"}</button>
          </div>

          {vault && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="eyebrow">Step 02 · Commit</div>
              <div className="num muted" style={{ fontSize: 11, margin: "8px 0 14px", wordBreak: "break-all" }}>{vault}</div>
              <div className="side-toggle">
                <button className={`side-btn ${side === "yes" ? "active-yes" : ""}`} onClick={() => setSide("yes")}><span className="side-label yes-text">Commit YES</span></button>
                <button className={`side-btn ${side === "no" ? "active-no" : ""}`} onClick={() => setSide("no")}><span className="side-label no-text">Commit NO</span></button>
              </div>
              <div className="field">
                <label htmlFor="amt"><span>Amount (mUSDC)</span></label>
                <input id="amt" className="input num" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="btn btn-teal" disabled={busy} onClick={commit}>Commit</button>
                <button className="btn btn-outline" disabled={busy} onClick={launch}>Launch market</button>
              </div>
            </div>
          )}
          {msg && <div className="notice success">{msg}</div>}
          {err && <div className="notice error" role="alert">{err}</div>}
        </div>

        <div>
          <div className="card card-dark">
            <div className="eyebrow">How it works</div>
            <ul className="quick-steps" style={{ marginTop: 10 }}>
              <li><span className="step-num num">01</span><span>Commit YES or NO during the window.</span></li>
              <li><span className="step-num num">02</span><span>Anyone launches when min-total is met.</span></li>
              <li><span className="step-num num">03</span><span>Claim as committer or refund if unmet.</span></li>
            </ul>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <div className="eyebrow">Honest limits</div>
            <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>pm-AMM is <strong>not audited</strong>. Vault rules are enforced on-chain; Clearcall never fakes a launch or a refund. Devnet test funds only.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
