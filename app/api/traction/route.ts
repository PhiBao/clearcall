import { NextResponse } from "next/server";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";
import { PmAmmClient } from "@pm-amm/sdk";
import { PROGRAM_ID, DEVNET_USDC_MINT, MAINNET_USDC_MINT } from "@/lib/pmamm";
import { computeClearcallStats } from "@/lib/traction/clearcall";
import { serverEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Real on-chain traction, scoped honestly.
// - clearcall: only markets whose authority is the Clearcall builder wallet
//   (seeded markets). Recent txs = real signatures touching those PDAs.
// - global: whole-program devnet counts, labeled raw/noisy. Never merged.
// RPC failover: try candidates in order until one answers.
function rpcCandidates(cluster: string): string[] {
  if (cluster === "mainnet-beta") return [serverEnv("SOLANA_MAINNET_RPC_URL") || clusterApiUrl("mainnet-beta")];
  const env = serverEnv("SOLANA_RPC_URL");
  const pub = clusterApiUrl("devnet");
  const list = [env, pub].filter(Boolean) as string[];
  return [...new Set(list)];
}

export async function GET(req: Request) {
  const clusterParam = new URL(req.url).searchParams.get("cluster");
  const cluster = clusterParam === "mainnet-beta" || clusterParam === "mainnet" ? "mainnet-beta" : "devnet";
  const mint = cluster === "mainnet-beta" ? MAINNET_USDC_MINT : DEVNET_USDC_MINT;
  const candidates = rpcCandidates(cluster);
  let lastError: unknown = null;
  for (const rpc of candidates) {
    try {
      const conn = new Connection(rpc, { commitment: "confirmed" });
      const client = PmAmmClient.readOnly(conn, PROGRAM_ID, mint);
      const all = await client.fetchAllMarkets(443);
      const now = Math.floor(Date.now() / 1000);
      let active = 0, resolved = 0;
      for (const m of all) {
        const a: any = m.account;
        if (a.resolved) resolved++;
        else if (Number(a.endTs?.toString?.() ?? a.endTs ?? 0) > now) active++;
      }
      const entries = all.map((m) => ({ pda: m.publicKey.toBase58(), account: m.account as never }));
      const clear = computeClearcallStats(entries, now);

      // Recent real signatures touching seeded (Clearcall) market PDAs. Capped, honest.
      const recentTxs: Array<{ sig: string; market: string; slot: number; time: number | null; err: boolean }> = [];
      for (const row of clear.markets.filter((m) => m.name.startsWith("Clearcall")).slice(0, 6)) {
        try {
          const sigs = await conn.getSignaturesForAddress(new PublicKey(row.pda), { limit: 10 });
          for (const s of sigs) recentTxs.push({ sig: s.signature, market: row.pda, slot: s.slot, time: s.blockTime ?? null, err: !!s.err });
        } catch { /* per-market RPC miss does not invalidate counts */ }
      }
      recentTxs.sort((a, b) => (b.time ?? 0) - (a.time ?? 0));

      return NextResponse.json({
        ok: true,
        source: "on-chain",
        cluster,
        rpc: (() => { try { return new URL(rpc).host; } catch { return "devnet"; } })(),
        clearcall: { ...clear, recentTxCount: recentTxs.length, recentTxs: recentTxs.slice(0, 10) },
        global: { total: all.length, active, resolved, note: "raw whole-program counts incl. public noise; NOT Clearcall traction" },
        note: cluster === "mainnet-beta" ? "MAINNET READ PROOF: same pm-AMM program, real USDC markets. Clearcall scope still builder-authority only (likely 0 seeded on mainnet). No fabricated users/volume/fees." : "Clearcall scope = builder-authority markets only. Depth = rescaled pm-AMM x+y for active markets. No fabricated users/volume/fees.",
        at: now,
      });
    } catch (e) {
      lastError = e;
      continue;
    }
  }
  return NextResponse.json({ ok: false, error: lastError instanceof Error ? lastError.message : String(lastError), note: "all RPC candidates failed; nothing fake" }, { status: 503 });
}
