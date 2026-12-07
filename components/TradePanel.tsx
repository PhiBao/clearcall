"use client";
import { useEffect, useMemo, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useSigner } from "@/lib/solana/useSigner";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { makeClient, quote, toMicro, explorerUrl, marketState, DEVNET_USDC_MINT, MAINNET_USDC_MINT, type SwapDirection, PM_AMM_RISKS } from "@/lib/pmamm";
import { quoteView } from "@/lib/pmamm/quoteView";

type Side = "YES" | "NO";

export function TradePanel({ market, marketState: acct }: { market: PublicKey; marketState: any }) {
  const s = useSigner();
  const [side, setSide] = useState<Side>("YES");
  const [kind, setKind] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("1");
  const [slippageBps, setSlippageBps] = useState(100);
  const [busy, setBusy] = useState(false);
  const [tx, setTx] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [bal, setBal] = useState<string | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoTx, setDemoTx] = useState<string | null>(null);
  const [demoErr, setDemoErr] = useState<string | null>(null);

  async function demoTrade() {
    setDemoErr(null); setDemoTx(null);
    const amt = parseFloat(amount || "0");
    if (!amt || amt <= 0) { setDemoErr("Enter an amount first (max 10 mUSDC with demo wallet)."); return; }
    if (amt > 10) { setDemoErr("Demo wallet cap is 10 mUSDC per trade. Use your burner for larger amounts."); return; }
    setDemoBusy(true);
    try {
      const res = await fetch("/api/demo-trade", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ market: market.toBase58(), side: side.toLowerCase(), amount: amt }) });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) { setDemoErr(j?.error ?? `Demo trade failed (HTTP ${res.status}).`); return; }
      setDemoTx(j.sig);
    } catch { setDemoErr("Demo trade request failed (network)."); }
    finally { setDemoBusy(false); }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!s.pubkey) { setBal(null); return; }
      try {
        const mint = s.isDevnet ? DEVNET_USDC_MINT : MAINNET_USDC_MINT;
        const ata = getAssociatedTokenAddressSync(mint, s.pubkey);
        const b = await s.connection.getTokenAccountBalance(ata);
        if (!cancelled) setBal(b.value.uiAmountString ?? "0");
      } catch { if (!cancelled) setBal("0"); }
    })();
    return () => { cancelled = true; };
  }, [s.pubkey, s.connection, s.isDevnet, tx]);

  const direction: SwapDirection = kind === "buy" ? (side === "YES" ? "usdcToYes" : "usdcToNo") : (side === "YES" ? "yesToUsdc" : "noToUsdc");
  const isBuy = kind === "buy";
  const ms = useMemo(() => { try { return marketState(acct); } catch { return null; } }, [acct]);

  const q = useMemo(() => {
    try {
      const amt = parseFloat(amount || "0");
      if (!amt || amt <= 0) return null;
      const amountInRaw = toMicro(amt);
      const quoteResult = quote(acct, direction, amountInRaw, slippageBps);
      const view = quoteView(quoteResult, direction, amountInRaw, ms?.price ?? 0.5);
      return { ...quoteResult, ...view };
    } catch { return null; }
  }, [amount, direction, acct, slippageBps, ms]);

  const canTrade = ms && !ms.resolved && ms.secondsLeft > 0;

  function choose(nextKind: "buy" | "sell", next: Side) { setKind(nextKind); setSide(next); setErr(null); setTx(null); }
  function setQuick(v: number) { setAmount(String(v)); }

  async function onTrade() {
    setErr(null); setTx(null);
    if (!s.anchorWallet) { setErr(s.mode === "wallet" ? "Select and connect a wallet first, or use the burner." : "No signer yet — a burner is created on load."); return; }
    const amt = parseFloat(amount || "0");
    if (!amt || amt <= 0) { setErr("Enter a positive amount."); return; }
    setBusy(true);
    try {
      const client = makeClient(s.connection, s.anchorWallet);
      const sig = await client.send.swap(market, direction, toMicro(amt), q?.minOutputMicro ?? 0);
      setTx(sig);
    } catch (e: any) {
      const m = e?.message ?? String(e);
      if (/6007|Slippage/i.test(m)) setErr("Price moved past your limit. Re-quote or raise slippage; no partial fill is simulated.");
      else if (/3012|AccountNotInitialized/i.test(m)) setErr("Missing token account — app prepares YES/NO accounts; retry.");
      else if (/0x1|insufficient/i.test(m)) setErr("Insufficient test funds. Claim free devnet funds in the header.");
      else setErr(m.slice(0, 240));
    } finally { setBusy(false); }
  }

  return (
    <div className="card" aria-label="Trade ticket">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span className="h3">Trade ticket</span>
        <span className="muted num" style={{ fontSize: 12 }}>{s.isDevnet ? "mUSDC" : "USDC"} balance: <strong style={{ color: "var(--ink)" }}>{bal ?? "—"}</strong></span>
      </div>

      <div className="side-toggle">
        <button className={`side-btn ${kind === "buy" && side === "YES" ? "active-yes" : ""}`} onClick={() => choose("buy", "YES")}>
          <span className="side-label yes-text">Buy YES</span>
          <span className="side-price num">{((ms?.price ?? 0.5) * 100).toFixed(1)}¢</span>
        </button>
        <button className={`side-btn ${kind === "buy" && side === "NO" ? "active-no" : ""}`} onClick={() => choose("buy", "NO")}>
          <span className="side-label no-text">Buy NO</span>
          <span className="side-price num">{((1 - (ms?.price ?? 0.5)) * 100).toFixed(1)}¢</span>
        </button>
        <button className={`side-btn ${kind === "sell" && side === "YES" ? "active-yes" : ""}`} onClick={() => choose("sell", "YES")}>
          <span className="side-label yes-text">Sell YES</span>
          <span className="side-price num">{((ms?.price ?? 0.5) * 100).toFixed(1)}¢</span>
        </button>
        <button className={`side-btn ${kind === "sell" && side === "NO" ? "active-no" : ""}`} onClick={() => choose("sell", "NO")}>
          <span className="side-label no-text">Sell NO</span>
          <span className="side-price num">{((1 - (ms?.price ?? 0.5)) * 100).toFixed(1)}¢</span>
        </button>
      </div>

      <div className="field">
        <label htmlFor="trade-amount"><span>{isBuy ? "Amount (mUSDC)" : `Amount (${side} tokens)`}</span><span className="field-hint">Slippage <span className="num">{(slippageBps / 100).toFixed(2)}%</span></span></label>
        <input id="trade-amount" className="input num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <input type="range" min={10} max={1000} step={10} value={slippageBps} onChange={(e) => setSlippageBps(parseInt(e.target.value))} style={{ width: "100%", marginTop: 8 }} aria-label="Slippage tolerance" />
        <div className="quick-amounts">
          {[1, 5, 10, 25].map((v) => <button key={v} className="quick-amt num" onClick={() => setQuick(v)}>{v} mUSDC</button>)}
        </div>
      </div>

      {q ? (
        <div className="quote-box">
          <div className="quote-row"><span className="q-label">{isBuy ? "Est. shares received" : "Est. USDC received"}</span><span className="q-val num">{q.outHuman.toFixed(4)} {isBuy ? side : "mUSDC"}</span></div>
          <div className="quote-row"><span className="q-label">Avg. price / share</span><span className="q-val num">{q.avg.toFixed(4)} mUSDC</span></div>
          <div className="quote-row"><span className="q-label">pm-AMM fee (2%)</span><span className="q-val num">{q.feeHuman.toFixed(4)}</span></div>
          <div className="quote-row"><span className="q-label">Price impact</span><span className="q-val num">{q.impact.toFixed(2)}%</span></div>
          <div className="quote-row"><span className="q-label">Min out (slippage)</span><span className="q-val num">{(q.minOutputMicro / 1e6).toFixed(4)}</span></div>
          <div className="quote-row" style={{ borderTop: "1px dashed var(--line)", marginTop: 6, paddingTop: 10 }}>
            <span className="q-label" style={{ color: "var(--ink)", fontWeight: 600 }}>{isBuy ? "Max payout if right" : "You receive (USDC)"}</span>
            <span className={`q-val num ${side === "YES" ? "yes-text" : "no-text"}`}>{q.outHuman.toFixed(4)} USDC</span>
          </div>
        </div>
      ) : <div className="notice info">Enter an amount to see the exact pm-AMM quote (accrual-rescaled, fee included).</div>}

      <button className={`btn btn-lg ${side === "YES" ? "btn-yes" : "btn-no"}`} disabled={busy || !canTrade || !s.anchorWallet} onClick={onTrade}>
        {busy ? "Submitting…" : `Confirm devnet ${isBuy ? "buy" : "sell"} · ${side}`}
      </button>
      {!canTrade && <div className="notice info" style={{ marginTop: 8 }}>Market resolved or expired — no swaps. Claim winnings instead.</div>}
      {canTrade && (
        <div style={{ marginTop: 12, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
          <button className="btn btn-outline btn-lg" disabled={demoBusy} onClick={demoTrade}>
            {demoBusy ? "Demo wallet trading…" : `Buy ${side} with shared demo wallet (no setup)`}
          </button>
          <p className="muted" style={{ fontSize: 11, marginTop: 6 }}>Shared devnet demo wallet (pre-funded, server-signed, max 10 mUSDC/trade). Position belongs to the shared wallet — use Burner/Connect above for your own position.</p>
          {demoErr && <div className="notice error" role="alert">{demoErr}</div>}
          {demoTx && <div className="notice success">Demo trade filled. <a href={explorerUrl(demoTx)} target="_blank" rel="noreferrer">View tx ↗</a> <span className="num">{demoTx.slice(0, 8)}…</span></div>}
        </div>
      )}
      {err && <div className="notice error" role="alert">{err}</div>}
      {tx && <div className="notice success">Order filled on PREDICT pm-AMM. <a href={explorerUrl(tx)} target="_blank" rel="noreferrer">View tx ↗</a> <span className="num">{tx.slice(0, 8)}…</span></div>}
      <details style={{ marginTop: 12 }}><summary className="muted" style={{ fontSize: 12, cursor: "pointer" }}>Honest pm-AMM limits</summary><ul className="muted" style={{ fontSize: 11, paddingLeft: 16 }}>{PM_AMM_RISKS.map((r, i) => <li key={i}>{r}</li>)}</ul></details>
    </div>
  );
}
