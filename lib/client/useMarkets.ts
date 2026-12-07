"use client";
import { useEffect, useState } from "react";
import { connection } from "@/lib/solana";
import { marketState, readOnlyClient } from "@/lib/pmamm";

export interface MarketRow {
  id: string; pda: string; name: string; price: number; secondsLeft: number;
  resolved: boolean; winningSide: number; liquidityUsdc: number; endTs: number;
}

export function useMarkets() {
  const [rows, setRows] = useState<MarketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = await readOnlyClient(connection()).fetchAllMarkets(443);
        const now = Math.floor(Date.now() / 1000);
        const out: MarketRow[] = [];
        for (const m of all) {
          const a: any = m.account;
          const name = Buffer.from(a.name ?? []).toString().replace(/\0.*$/, "").trim();
          if (!name) continue;
          const endTs = Number(a.endTs?.toString?.() ?? a.endTs ?? 0);
          const resolved = !!a.resolved;
          if (resolved || endTs <= now) continue; // active only; resolved shown in proof/track
          let price = 0.5;
          let liquidityUsdc = 0;
          try { const state = marketState(a as any, now); price = state.price; liquidityUsdc = (state.x + state.y) / 1e6; } catch { /* keep display neutral */ }
          out.push({ id: a.marketId?.toString?.() ?? a.marketId ?? "", pda: m.publicKey.toBase58(), name, price, secondsLeft: Math.max(0, endTs - now), resolved, winningSide: Number(a.winningSide?.toString?.() ?? 0), liquidityUsdc, endTs });
        }
        // Default order: soonest expiring first (ascending remaining time), liquidity as tiebreak.
        out.sort((x, y) => x.secondsLeft - y.secondsLeft || y.liquidityUsdc - x.liquidityUsdc);
        if (!cancelled) { setRows(out); setLoading(false); }
      } catch (e: any) { if (!cancelled) { setError(e?.message ?? String(e)); setLoading(false); } }
    })();
    return () => { cancelled = true; };
  }, []);

  return { rows, loading, error };
}
