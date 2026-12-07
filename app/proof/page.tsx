"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PROGRAM_ID, PM_AMM_RISKS, accountUrl, explorerUrl } from "@/lib/pmamm";
import { PM_AMM_RESOLUTION_HONESTY } from "@/lib/resolution";
import { shortAddr } from "@/lib/solana";

interface Traction {
  ok: boolean;
  clearcall?: {
    builder: string; total: number; active: number; resolved: number; withLiquidity: number; depthUsdc: number;
    recentTxCount: number;
    markets: Array<{ id: string; pda: string; name: string; active: boolean; resolved: boolean; winningSide: number; endTs: number; depthUsdc: number }>;
    recentTxs: Array<{ sig: string; market: string; slot: number; time: number | null; err: boolean }>;
  };
  global?: { total: number; active: number; resolved: number };
  error?: string;
  note?: string;
  at?: number;
}

export default function Proof() {
  const [data, setData] = useState<Traction | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [cluster, setCluster] = useState<"devnet" | "mainnet-beta">("devnet");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/traction?cluster=${cluster}`, { cache: "no-store" });
        const json = (await res.json()) as Traction;
        if (!cancelled) {
          if (!res.ok || !json.ok) setErr(json.error ?? `HTTP ${res.status}`);
          else setData(json);
        }
      } catch (e: any) { if (!cancelled) setErr(e?.message ?? String(e)); }
    })();
    return () => { cancelled = true; };
  }, [cluster]);

  const c = data?.clearcall;

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Proof &amp; accuracy · on-chain truth</div>
          <h1 className="h1">Verifiable proof</h1>
          <p className="lead">Real on-chain results, independently checkable. Clearcall numbers count only markets created by the Clearcall builder wallet — never global devnet noise passed off as ours.</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }} role="tablist" aria-label="Cluster proof">
        <button className={`btn btn-sm ${cluster === "devnet" ? "btn-primary" : "btn-outline"}`} onClick={() => { setCluster("devnet"); setData(null); }}>Devnet · seeded activity</button>
        <button className={`btn btn-sm ${cluster === "mainnet-beta" ? "btn-primary" : "btn-outline"}`} onClick={() => { setCluster("mainnet-beta"); setData(null); }}>Mainnet · read proof (real USDC)</button>
      </div>

      <div className="card">
        <h3 className="font-semibold">pm-AMM program (not a mock)</h3>
        <div className="num" style={{ fontSize: 12, marginTop: 4 }}>{PROGRAM_ID.toBase58()}</div>
        <a className="text-sm" href={accountUrl(PROGRAM_ID.toBase58())} target="_blank" rel="noreferrer">View program on explorer ↗</a>
        <div className="text-xs muted" style={{ marginTop: 4 }}>Open-source MIT; same program ID on devnet + mainnet; 34 instructions; on-chain solvency check per swap; <code className="num">@pm-amm/sdk</code>. PREDICT. Not re-implemented.</div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="eyebrow">{cluster === "mainnet-beta" ? "Mainnet read proof · same program, real USDC" : "Clearcall traction · builder markets (devnet)"}</div>
        {err && <div className="notice error">Traction read failed: {err.slice(0, 160)}. Nothing is shown as a substitute.</div>}
        {!data && !err && <div className="skeleton-line" style={{ width: "60%" }} />}
        {c && (
          <>
            <div className="stat-strip" style={{ marginTop: 12 }}>
              <div className="stat-cell"><div className="stat-label">Clearcall markets</div><div className="stat-value num">{c.total}</div></div>
              <div className="stat-cell"><div className="stat-label">Active</div><div className="stat-value num">{c.active}</div></div>
              <div className="stat-cell"><div className="stat-label">Resolved</div><div className="stat-value num">{c.resolved}</div></div>
              <div className="stat-cell"><div className="stat-label">Recent seeded txs</div><div className="stat-value num">{c.recentTxCount}</div></div>
            </div>
            <p className="text-xs muted">
              Builder <span className="num">{shortAddr(c.builder, 6)}</span> · active depth <span className="num">{c.depthUsdc.toFixed(2)} mUSDC</span> (rescaled pm-AMM x+y) · with liquidity <span className="num">{c.withLiquidity}</span>.
              {" "}Global {cluster === "mainnet-beta" ? "mainnet" : "devnet"} (shown only for context): <span className="num">{data?.global?.total ?? "—"}</span> markets, <span className="num">{data?.global?.active ?? "—"}</span> active, <span className="num">{data?.global?.resolved ?? "—"}</span> resolved.
            </p>
            <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
              {c.markets.filter((m) => m.name.startsWith("Clearcall")).map((m) => (
                <div key={m.pda} style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: 10 }}>
                  <Link href={`/market/${m.id || m.pda}`} className="font-semibold" style={{ textDecoration: "none" }}>{m.name || m.pda}</Link>
                  <span className="muted num" style={{ fontSize: 12 }}>{m.resolved ? `resolved ${m.winningSide === 1 ? "YES" : m.winningSide === 2 ? "NO" : "?"}` : "active"} · depth {m.depthUsdc.toFixed(2)} · <a href={accountUrl(m.pda)} target="_blank" rel="noreferrer">account ↗</a></span>
                </div>
              ))}
              {c.markets.filter((m) => m.name.startsWith("Clearcall")).length === 0 && <p className="muted text-sm">No named Clearcall markets found on this cluster yet.</p>}
              <p className="muted" style={{ fontSize: 11 }}>Showing Clearcall-seeded names; header counts include earlier builder test markets (spike/vault tests) for honesty.</p>
            </div>
            {c.recentTxs.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div className="eyebrow">Recent signatures on Clearcall markets</div>
                <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
                  {c.recentTxs.map((t) => (
                    <div key={t.sig} className="num" style={{ fontSize: 12 }}>
                      <a href={explorerUrl(t.sig)} target="_blank" rel="noreferrer">{shortAddr(t.sig, 8)} ↗</a>
                      <span className="muted"> · slot {t.slot}{t.err ? " · errored tx" : ""}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        <p className="text-xs muted" style={{ marginTop: 10 }}>{data?.note ?? "Devnet ≠ mainnet. Devnet mUSDC has no cash value; volume/fees are test activity and labeled as seeded where applicable."}</p>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="eyebrow">Verifiable resolution</div>
        <ul className="text-sm muted" style={{ paddingLeft: 16 }}>{PM_AMM_RESOLUTION_HONESTY.map((h, i) => <li key={i} style={{ marginBottom: 6 }}>{h}</li>)}</ul>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="eyebrow">Honest pm-AMM limits</div>
        <ul className="text-sm muted" style={{ paddingLeft: 16 }}>{PM_AMM_RISKS.map((r, i) => <li key={i} style={{ marginBottom: 6 }}>{r}</li>)}</ul>
      </div>
    </section>
  );
}
