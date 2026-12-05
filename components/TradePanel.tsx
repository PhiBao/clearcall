"use client";
import { useMemo, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient, quote, toMicro, explorerUrl, type SwapDirection, PM_AMM_RISKS } from "@/lib/pmamm";

export function TradePanel({ market, marketState }: { market: PublicKey; marketState: any }) {
  const s = useSigner();
  const [amount, setAmount] = useState("1");
  const [direction, setDirection] = useState<SwapDirection>("usdcToYes");
  const [slippageBps, setSlippageBps] = useState(100);
  const [busy, setBusy] = useState(false);
  const [tx, setTx] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const q = useMemo(() => {
    try {
      const amt = parseFloat(amount || "0");
      if (!amt || amt <= 0) return null;
      // USDC legs raw 6dp; outcome legs raw 6dp (approx human->micro for token legs in this UI; exactness via kit at send time uses raw)
      const amountInRaw = toMicro(amt);
      return quote(marketState, direction, amountInRaw, slippageBps);
    } catch { return null; }
  }, [amount, direction, marketState, slippageBps]);

  const canTrade = marketState && !marketState.resolved && marketState.secondsLeft > 0;

  async function onTrade() {
    setErr(null); setTx(null);
    if (!s.anchorWallet) { setErr("No signer. Use a burner or connect a wallet."); return; }
    const amt = parseFloat(amount || "0");
    if (!amt || amt <= 0) { setErr("Enter a positive amount."); return; }
    setBusy(true);
    try {
      const client = makeClient(s.connection, s.anchorWallet);
      const amountInMicro = toMicro(amt);
      const minOut = q?.minOutputMicro ?? 0;
      const sig = await client.send.swap(market, direction, amountInMicro, minOut);
      setTx(sig);
    } catch (e: any) {
      const m = e?.message ?? String(e);
      if (/6007|Slippage/i.test(m)) setErr("Slippage exceeded — price moved past your limit. Re-quote and retry, or raise slippage. (No partial mocked fill.)");
      else if (/3012|AccountNotInitialized/i.test(m)) setErr("Missing token account — the app prepares YES/NO accounts; retry.");
      else if (/0x1|insufficient/i.test(m)) setErr("Insufficient funds. On devnet, claim free test funds first.");
      else setErr(m.slice(0, 300));
    } finally { setBusy(false); }
  }

  return (
    <div className="card">
      <h3 className="font-semibold">Trade</h3>
      {!canTrade && <p className="text-sm muted" style={{ marginTop: 8 }}>Market resolved or expired — no swaps. Claim winnings on the resolution section.</p>}
      <div className="grid gap-3" style={{ marginTop: 12 }}>
        <label className="text-sm">Direction
          <select className="card" style={{ width: "100%", padding: 8, marginTop: 4 }} value={direction} onChange={(e) => setDirection(e.target.value as SwapDirection)}>
            <option value="usdcToYes">Buy YES (USDC→YES)</option>
            <option value="usdcToNo">Buy NO (USDC→NO)</option>
            <option value="yesToUsdc">Sell YES (YES→USDC)</option>
            <option value="noToUsdc">Sell NO (NO→USDC)</option>
            <option value="yesToNo">YES→NO</option>
            <option value="noToYes">NO→YES</option>
          </select>
        </label>
        <label className="text-sm">Amount <span className="muted">(USDC or outcome tokens)</span>
          <input className="card num" style={{ width: "100%", padding: 8, marginTop: 4 }} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="text-sm">Slippage: <span className="num">{(slippageBps / 100).toFixed(2)}%</span>
          <input type="range" min={10} max={1000} step={10} value={slippageBps} onChange={(e) => setSlippageBps(parseInt(e.target.value))} style={{ width: "100%" }} />
        </label>
        {q ? (
          <div className="text-sm num card" style={{ background: "var(--paper)" }}>
            <div className="flex justify-between"><span>You receive (est.)</span><span>{q.outHuman.toFixed(4)}</span></div>
            <div className="flex justify-between"><span>Fee (2% USDC leg)</span><span>{q.feeHuman.toFixed(4)}</span></div>
            <div className="flex justify-between"><span>Min out (slippage)</span><span>{(q.minOutputMicro / 1e6).toFixed(4)}</span></div>
            <div className="muted text-xs" style={{ marginTop: 4 }}>Exact pm-AMM quote (accrual-rescaled, fee incl.). Verify against `simulateTransaction`. Not a guaranteed fill.</div>
          </div>
        ) : <p className="text-sm muted">Enter amount for an exact pm-AMM quote.</p>}
        <button className={`btn ${direction.startsWith("usdcToNo") || direction === "noToUsdc" || direction === "noToYes" ? "btn-no" : "btn-yes"}`} disabled={busy || !canTrade || !s.anchorWallet} onClick={onTrade}>
          {busy ? "Submitting…" : "Trade on pm-AMM"}
        </button>
        {err && <div className="text-sm" style={{ color: "var(--no)" }}>{err}</div>}
        {tx && <div className="text-sm"><a href={explorerUrl(tx)} target="_blank" rel="noreferrer">View transaction on explorer ↗</a> <span className="num text-xs muted">{tx.slice(0, 8)}…</span></div>}
      </div>
      <details style={{ marginTop: 12 }}><summary className="text-xs muted">Honest pm-AMM risks</summary><ul className="text-xs muted">{PM_AMM_RISKS.map((r, i) => <li key={i}>{r}</li>)}</ul></details>
    </div>
  );
}
