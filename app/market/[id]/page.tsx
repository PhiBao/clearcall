"use client";
import { useEffect, useState, use } from "react";
import { PublicKey } from "@solana/web3.js";
import { connection } from "@/lib/solana";
import { readOnlyClient, marketState, accountUrl, PM_AMM_RISKS, type MarketAccount } from "@/lib/pmamm";
import { SignerBar } from "@/components/SignerBar";
import { TradePanel } from "@/components/TradePanel";
import { winningSideLabel } from "@/lib/resolution";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient } from "@/lib/pmamm";

export default function MarketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [acct, setAcct] = useState<MarketAccount | null>(null);
  const [pda, setPda] = useState<PublicKey | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const s = useSigner();
  const [claimTx, setClaimTx] = useState<string | null>(null);
  const [claimErr, setClaimErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const client = readOnlyClient(connection());
        let p: PublicKey; let mid: number | null = null;
        if (/^\d+$/.test(id)) { mid = Number(id); p = client.marketPda(mid); } else { p = new PublicKey(id); }
        const m = await client.fetchMarket(p);
        if (!cancelled) { setAcct(m); setPda(p); }
      } catch (e: any) { if (!cancelled) setErr(e?.message ?? String(e)); }
    })();
    return () => { cancelled = true; };
  }, [id]);

  const ms = acct ? marketState(acct as any) : null;
  const name = acct ? Buffer.from((acct as any).name ?? []).toString().replace(/\0.*$/, "") : "";
  const winningSide = Number((acct as any)?.winningSide?.toString?.() ?? (acct as any)?.winningSide ?? 0);
  const resolved = !!(acct as any)?.resolved;

  async function claimWinnings() {
    setClaimErr(null); setClaimTx(null);
    if (!s.anchorWallet || !pda) return;
    try { const sig = await makeClient(s.connection, s.anchorWallet).send.claimWinnings(pda); setClaimTx(sig); }
    catch (e: any) { setClaimErr((e?.message ?? String(e)).slice(0, 300)); }
  }

  return (
    <section>
      <a href="/discover" className="text-sm">← Discover</a>
      {err && <div className="card" style={{ borderColor: "var(--no)", marginTop: 12 }}>Couldn&apos;t load market. No fake data. <span className="num text-xs">{err}</span></div>}
      {!acct && !err && <p className="muted" style={{ marginTop: 12 }}>Loading market…</p>}
      {acct && ms && pda && (
        <div className="grid gap-4" style={{ marginTop: 12 }}>
          <div>
            <h1 className="text-2xl font-bold">{name}</h1>
            <div className="text-sm muted num">market {pda.toBase58()}</div>
            <a className="text-sm" href={accountUrl(pda.toBase58())} target="_blank" rel="noreferrer">View market account on explorer ↗</a>
          </div>
          <div className="grid md:grid-cols-4 gap-3">
            <div className="card"><div className="text-xs muted">YES price</div><div className="num text-xl font-semibold pill-yes" style={{ padding: 4 }}>{(ms.price * 100).toFixed(1)}%</div></div>
            <div className="card"><div className="text-xs muted">NO price</div><div className="num text-xl font-semibold">{((1 - ms.price) * 100).toFixed(1)}%</div></div>
            <div className="card"><div className="text-xs muted">Time left</div><div className="num text-sm">{ms.expired ? "expired" : `${Math.floor(ms.secondsLeft / 3600)}h ${Math.floor((ms.secondsLeft % 3600) / 60)}m`}</div></div>
            <div className="card"><div className="text-xs muted">Status</div><div className="text-sm">{resolved ? `resolved ${winningSideLabel(winningSide as any)}` : "open"}</div></div>
          </div>

          <SignerBar />
          <TradePanel market={pda} marketState={acct} />

          <div className="card">
            <h3 className="font-semibold">Resolution + claim</h3>
            <p className="text-sm muted" style={{ marginTop: 8 }}>
              pm-AMM resolution is administrative (authority calls `resolveMarket` after expiry). Clearcall adds transparent evidence + optional verifiable adapter; <strong>not trustless-oracle</strong>. `winningSide`: {winningSideLabel(winningSide as any)}. Resolved markets pay <strong>1 winning token = 1 USDC</strong>; no fee on settlement; `YES + NO` redeem 1:1.
            </p>
            <div className="flex gap-3" style={{ marginTop: 12 }}>
              <button className="btn btn-primary" disabled={!resolved || !s.anchorWallet} onClick={claimWinnings}>Claim winnings</button>
              <a className="btn btn-ghost" href={`/resolve?market=${pda.toBase58()}`}>Resolution record</a>
            </div>
            {claimTx && <div className="text-sm" style={{ marginTop: 8 }}><a href={`https://solscan.io/tx/${claimTx}?cluster=devnet`} target="_blank" rel="noreferrer">View claim tx ↗</a></div>}
            {claimErr && <div className="text-sm" style={{ color: "var(--no)", marginTop: 8 }}>{claimErr}</div>}
          </div>

          <details className="card"><summary className="font-semibold">Honest pm-AMM limits</summary><ul className="text-sm muted">{PM_AMM_RISKS.map((r, i) => <li key={i}>{r}</li>)}</ul></details>
        </div>
      )}
    </section>
  );
}
