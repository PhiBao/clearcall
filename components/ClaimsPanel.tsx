"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient, readOnlyClient, toMicro, explorerUrl, type MarketAccount } from "@/lib/pmamm";
import { connection } from "@/lib/solana";

export function ClaimsPanel({ market, acct }: { market: PublicKey; acct: MarketAccount }) {
  const s = useSigner();
  const [yesBal, setYesBal] = useState<string | null>(null);
  const [noBal, setNoBal] = useState<string | null>(null);
  const [lpShares, setLpShares] = useState<string | null>(null);
  const [redeemAmt, setRedeemAmt] = useState("1");
  const [busy, setBusy] = useState<string | null>(null);
  const [tx, setTx] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const cancelledRef = useRef(false);

  const resolved = Boolean((acct as unknown as { resolved?: boolean }).resolved);

  const refresh = useCallback(async () => {
    if (!s.pubkey) return;
    try {
      const ro = readOnlyClient(connection());
      const yesMint = ro.yesMint(market);
      const noMint = ro.noMint(market);
      const conn = connection();
      const getBal = async (mint: PublicKey) => {
        try {
          const ata = getAssociatedTokenAddressSync(mint, s.pubkey!);
          const b = await conn.getTokenAccountBalance(ata);
          return b.value.uiAmountString ?? "0";
        } catch { return "0"; }
      };
      const [y, n] = await Promise.all([getBal(yesMint), getBal(noMint)]);
      if (!cancelledRef.current) { setYesBal(y); setNoBal(n); }
      try {
        const lp = await ro.fetchLpPosition(market, s.pubkey);
        if (!cancelledRef.current) setLpShares(lp ? (lp as unknown as { shares?: { toString(): string } }).shares?.toString() ?? null : null);
      } catch { /* no LP position */ }
    } catch { /* balances are advisory; chain is truth */ }
  }, [market, s.pubkey]);

  useEffect(() => {
    cancelledRef.current = false;
    refresh();
    return () => { cancelledRef.current = true; };
  }, [refresh, tick]);

  async function run(label: string, fn: () => Promise<string>) {
    setErr(null); setTx(null);
    if (!s.anchorWallet) { setErr("Use the burner or connect a wallet in the header."); return; }
    setBusy(label);
    try {
      const sig = await fn();
      setTx(sig);
      setTick((t) => t + 1);
    } catch (e: any) {
      const m = e?.message ?? String(e);
      if (/0x|SPL|insufficient|Constraint|not resolved|Unresolved/i.test(m)) setErr("Could not complete: condition not met yet (e.g. market unresolved, zero balance, or insufficient shares). No partial action was simulated.");
      else setErr(m.slice(0, 220));
    } finally { setBusy(null); }
  }

  const client = () => (s.anchorWallet ? makeClient(s.connection, s.anchorWallet) : null);

  return (
    <div className="card" aria-label="Positions and claims">
      <div className="eyebrow">Positions &amp; claims</div>
      <div className="quote-box" style={{ marginTop: 12 }}>
        <div className="quote-row"><span className="q-label">YES balance</span><span className="q-val num">{yesBal ?? "—"}</span></div>
        <div className="quote-row"><span className="q-label">NO balance</span><span className="q-val num">{noBal ?? "—"}</span></div>
        <div className="quote-row"><span className="q-label">LP shares</span><span className="q-val num">{lpShares ?? "0"}</span></div>
        <div className="quote-row"><span className="q-label">Market</span><span className="q-val num">{resolved ? "resolved" : "open"}</span></div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <button className="btn btn-primary" disabled={busy !== null || !resolved || !s.anchorWallet} onClick={() => { const c = client(); if (c) run("claim", () => c.send.claimWinnings(market)); }}>
          {busy === "claim" ? "Claiming…" : "Claim winnings (1 winning = 1 USDC)"}
        </button>
        <div>
          <label htmlFor="redeem-amt" style={{ fontSize: 12, fontWeight: 600 }}>Redeem YES+NO pair (burn 1+1 → 1 USDC)</label>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <input id="redeem-amt" className="input num" inputMode="decimal" value={redeemAmt} onChange={(e) => setRedeemAmt(e.target.value)} style={{ flex: 1 }} />
            <button className="btn btn-outline" disabled={busy !== null || !s.anchorWallet} onClick={() => { const c = client(); const amt = parseFloat(redeemAmt || "0"); if (c && amt > 0) run("redeem", () => c.send.redeemPair(market, toMicro(amt))); }}>
              {busy === "redeem" ? "…" : "Redeem"}
            </button>
          </div>
        </div>
        <button className="btn btn-outline" disabled={busy !== null || !s.anchorWallet} onClick={() => { const c = client(); if (c) run("lp", () => c.send.claimLpResiduals(market)); }}>
          {busy === "lp" ? "Claiming…" : "Claim LP residuals"}
        </button>
      </div>

      {err && <div className="notice error" role="alert">{err}</div>}
      {tx && <div className="notice success">Done. <a href={explorerUrl(tx)} target="_blank" rel="noreferrer">View tx ↗</a> <span className="num">{tx.slice(0, 8)}…</span></div>}
      <p className="muted" style={{ fontSize: 11, marginTop: 10 }}>Balances read from token accounts for this signer. Claim pays only winning tokens after resolution; redeem burns equal YES+NO.</p>
    </div>
  );
}
