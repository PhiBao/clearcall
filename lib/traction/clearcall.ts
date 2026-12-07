import type { MarketAccount } from "@pm-amm/sdk";
import { marketState } from "@/lib/pmamm/pm-amm-helpers";

/**
 * Clearcall-scoped traction.
 * Scope = markets whose on-chain authority is the Clearcall builder wallet
 * (seeded markets created through Clearcall). This is deliberately NOT global
 * devnet volume: global counts include unrelated public noise and are shown
 * separately, labeled as such. No metric here is estimated volume/fees;
 * depth is rescaled pm-AMM state (x+y), recent txs are real signatures
 * touching seeded market PDAs.
 */
export const CLEAR_BUILDER_PUBKEY = "AMM372nYWnkZ32qtiVrFfakFX2ZJm6g3EtCUkEGr8sBJ";

export interface ClearMarketRow {
  id: string;
  pda: string;
  name: string;
  active: boolean;
  resolved: boolean;
  winningSide: number;
  endTs: number;
  depthUsdc: number;
}

export interface ClearcallStats {
  builder: string;
  total: number;
  active: number;
  resolved: number;
  withLiquidity: number;
  depthUsdc: number;
  markets: ClearMarketRow[];
}

function bnToNum(v: unknown): number {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "bigint") return Number(v);
  const anyV = v as { toNumber?: () => number; toString?: () => string };
  if (typeof anyV.toNumber === "function") return anyV.toNumber();
  return Number(anyV.toString?.() ?? 0);
}

export function isClearcallMarket(acct: MarketAccount, builder = CLEAR_BUILDER_PUBKEY): boolean {
  const authority = (acct as unknown as { authority?: { toBase58?: () => string } }).authority;
  return authority?.toBase58?.() === builder;
}

export function computeClearcallStats(
  entries: Array<{ pda: string; account: MarketAccount }>,
  now = Math.floor(Date.now() / 1000),
  builder = CLEAR_BUILDER_PUBKEY,
): ClearcallStats {
  const rows: ClearMarketRow[] = [];
  let depthUsdc = 0;
  let withLiquidity = 0;
  for (const { pda, account } of entries) {
    if (!isClearcallMarket(account, builder)) continue;
    const a = account as unknown as Record<string, unknown>;
    const nameBytes = (a.name as number[] | undefined) ?? [];
    const name = Buffer.from(nameBytes).toString().replace(/\0.*$/, "").trim();
    const endTs = bnToNum(a.endTs);
    const resolved = Boolean(a.resolved);
    const active = !resolved && endTs > now;
    let depth = 0;
    try {
      const st = marketState(account, now);
      depth = (st.x + st.y) / 1e6;
    } catch {
      depth = 0;
    }
    if (depth > 0) withLiquidity += 1;
    if (active) depthUsdc += depth;
    rows.push({
      id: String(bnToNum(a.marketId) || ""),
      pda,
      name,
      active,
      resolved,
      winningSide: bnToNum(a.winningSide),
      endTs,
      depthUsdc: Math.round(depth * 100) / 100,
    });
  }
  // Soonest-expiring first, matching the market list default order.
  rows.sort((x, y) => x.endTs - y.endTs);
  return {
    builder,
    total: rows.length,
    active: rows.filter((r) => r.active).length,
    resolved: rows.filter((r) => r.resolved).length,
    withLiquidity,
    depthUsdc: Math.round(depthUsdc * 100) / 100,
    markets: rows,
  };
}
