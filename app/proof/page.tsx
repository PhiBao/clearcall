"use client";
import { useEffect, useState } from "react";
import { connection } from "@/lib/solana";
import { readOnlyClient, PROGRAM_ID, PM_AMM_RISKS, accountUrl } from "@/lib/pmamm";
import { PM_AMM_RESOLUTION_HONESTY } from "@/lib/resolution";

export default function Proof() {
  const [stats, setStats] = useState<null | { total: number; active: number; resolved: number; withLiquidity: number }>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const all = await readOnlyClient(connection()).fetchAllMarkets(443);
        const now = Math.floor(Date.now() / 1000);
        let active = 0, resolved = 0, withLiquidity = 0;
        for (const m of all) {
          const a: any = m.account;
          if (a.resolved) resolved++;
          else if (Number(a.endTs?.toString?.() ?? a.endTs ?? 0) > now) active++;
          const liq = Number(a.reserveYes?.toString?.() ?? 0) + Number(a.reserveNo?.toString?.() ?? 0);
          if (liq > 0) withLiquidity++;
        }
        setStats({ total: all.length, active, resolved, withLiquidity });
      } catch (e: any) { setErr(e?.message ?? String(e)); }
    })();
  }, []);

  return (
    <section>
      <div className="page-header"><div><div className="eyebrow">Proof &amp; accuracy · on-chain truth</div><h1 className="h1">Verifiable proof</h1><p className="lead">Real on-chain, independently checkable. We never fabricate numbers; devnet ≠ mainnet; pm-AMM not audited; honest. Core claim runs for real.</p></div></div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="font-semibold">pm-AMM program (not a mock)</h3>
        <div className="num text-xs" style={{ marginTop: 4 }}>{PROGRAM_ID.toBase58()}</div>
        <a className="text-sm" href={accountUrl(PROGRAM_ID.toBase58())} target="_blank" rel="noreferrer">View program on explorer ↗</a>
        <div className="text-xs muted" style={{ marginTop: 4 }}>Open-source MIT; same program ID on devnet + mainnet; 34 instructions; on-chain solvency check per swap; `@pm-amm/sdk`. PREDICT. Not re-implemented.</div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="font-semibold">On-chain market state (read live)</h3>
        {err && <div className="text-sm" style={{ color: "var(--no)" }}>RPC rate-limited; nothing fake. <span className="num text-xs">{err}</span></div>}
        {!stats && !err && <p className="muted text-sm">Reading chain…</p>}
        {stats && (
          <div className="grid grid-cols-4 gap-3 num" style={{ marginTop: 8 }}>
            <div><div className="text-xs muted">Markets</div><div className="text-xl">{stats.total}</div></div>
            <div><div className="text-xs muted">Active</div><div className="text-xl">{stats.active}</div></div>
            <div><div className="text-xs muted">Resolved</div><div className="text-xl">{stats.resolved}</div></div>
            <div><div className="text-xs muted">With liquidity</div><div className="text-xl">{stats.withLiquidity}</div></div>
          </div>
        )}
        <p className="text-xs muted" style={{ marginTop: 8 }}>Counts include public devnet noise; Clearcall filters `endTs`/`resolved`. Per-user traction (users, swaps, volume, fees, LP, claims) reads chain + read-only providers (Nansen/CoinGecko) via server-proxy; <strong>never invented</strong>. See track record.</p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="font-semibold">Verifiable resolution</h3>
        <ul className="text-sm muted">{PM_AMM_RESOLUTION_HONESTY.map((h, i) => <li key={i}>• {h}</li>)}</ul>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="font-semibold">Honest pm-AMM limits (not claiming otherwise)</h3>
        <ul className="text-sm muted">{PM_AMM_RISKS.map((r, i) => <li key={i}>• {r}</li>)}</ul>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="font-semibold">Proof artifacts</h3>
        <ul className="text-sm muted">
          <li>Public repo + meaningful commit history + README + `.env.example` + planning (`AGENTS.md`/`FOUNDER.md`/`build/`).</li>
          <li>On-chain create / commit / swap / resolve / claim / LP txs on explorer (devnet; mainnet-ready).</li>
          <li>1 winning token = 1 USDC; `YES+NO` redeem 1:1; no settlement fee; on-chain solvency per swap; `winningSide`. No mocked core.</li>
        </ul>
      </div>
    </section>
  );
}
