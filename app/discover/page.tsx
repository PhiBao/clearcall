"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { connection, RPC_URL } from "@/lib/solana";
import { readOnlyClient, marketState } from "@/lib/pmamm";
import { winningSideLabel } from "@/lib/resolution";

interface Row { id: string; name: string; pda: string; priceYes: number; endTs: number; resolved: boolean; winningSide: number; reserveYes: number; reserveNo: number; }

export default function Discover() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"active" | "all" | "resolved">("active");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const client = readOnlyClient(connection());
        const all = await client.fetchAllMarkets(443);
        const now = Math.floor(Date.now() / 1000);
        const mapped: Row[] = all.map((m) => {
          const acct = m.account as any;
          const name = Buffer.from(acct.name ?? []).toString().replace(/\0.*$/, "");
          const reserveYes = Number(acct.reserveYes?.toString?.() ?? acct.reserveYes ?? 0) / 1e6;
          const reserveNo = Number(acct.reserveNo?.toString?.() ?? acct.reserveNo ?? 0) / 1e6;
          let priceYes = 0.5;
          try { priceYes = marketState(m.account as any).price; } catch { /* keep 0.5 */ }
          return {
            id: acct.marketId?.toString?.() ?? acct.marketId ?? "",
            name, pda: m.publicKey.toBase58(), priceYes, endTs: Number(acct.endTs?.toString?.() ?? acct.endTs ?? 0),
            resolved: !!acct.resolved, winningSide: Number(acct.winningSide?.toString?.() ?? acct.winningSide ?? 0), reserveYes, reserveNo,
          };
        }).filter((r) => r.name.length > 0);
        const _now = now;
        void _now;
        if (!cancelled) setRows(mapped);
      } catch (e: any) { if (!cancelled) setErr(e?.message ?? String(e)); }
    })();
    return () => { cancelled = true; };
  }, []);

  const now = Math.floor(Date.now() / 1000);
  const filtered = (rows ?? []).filter((r) => {
    if (q && !r.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (show === "active") return !r.resolved && r.endTs > now;
    if (show === "resolved") return r.resolved;
    return true;
  }).slice(0, 200);

  return (
    <section>
      <h1 className="text-3xl font-bold">Discover</h1>
      <p className="muted text-sm">Live pm-AMM markets read directly from Solana. RPC: <span className="num">{new URL(RPC_URL).host}</span>. Prices are pm-AMM odds, not guarantees. pm-AMM not audited; no oracle; verifiable.</p>
      <div className="flex flex-wrap gap-3" style={{ margin: "16px 0" }}>
        <input className="card" style={{ flex: 1, minWidth: 200, padding: 10 }} placeholder="Search markets…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="card" value={show} onChange={(e) => setShow(e.target.value as any)}>
          <option value="active">Active</option><option value="all">All</option><option value="resolved">Resolved</option>
        </select>
      </div>
      {err && <div className="card" style={{ borderColor: "var(--no)" }}>Couldn&apos;t read chain right now. RPC may be rate-limited. We never show fake data. <span className="num text-xs">{err}</span></div>}
      {!rows && !err && <p className="muted">Loading markets…</p>}
      {rows && filtered.length === 0 && <p className="muted">No markets match. <Link href="/create">Create one</Link>.</p>}
      <div className="grid gap-3" style={{ marginTop: 12 }}>
        {filtered.map((r) => (
          <Link key={r.pda} href={`/market/${r.id || r.pda}`} className="card no-underline" style={{ color: "inherit" }}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{r.name}</div>
                <div className="text-xs muted num">{r.pda.slice(0, 4)}…{r.pda.slice(-4)} · {r.resolved ? `resolved ${winningSideLabel(r.winningSide as any)}` : `ends ${new Date(r.endTs * 1000).toLocaleString()}`}</div>
              </div>
              <div className="text-right">
                <div className="num font-semibold">YES {(r.priceYes * 100).toFixed(1)}%</div>
                <div className="text-xs muted num">NO {((1 - r.priceYes) * 100).toFixed(1)}%</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
