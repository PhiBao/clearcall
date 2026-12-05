import { NextResponse } from "next/server";
import { Connection, clusterApiUrl } from "@solana/web3.js";
import { PmAmmClient } from "@pm-amm/sdk";
import { PROGRAM_ID, DEVNET_USDC_MINT } from "@/lib/pmamm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Real on-chain traction. NEVER fabricates. Counts are raw incl. public-devnet noise; clearly labeled.
export async function GET() {
  try {
    const rpc = process.env.SOLANA_RPC_URL || clusterApiUrl("devnet");
    const conn = new Connection(rpc, { commitment: "confirmed" });
    const client = PmAmmClient.readOnly(conn, PROGRAM_ID, DEVNET_USDC_MINT);
    const all = await client.fetchAllMarkets(443);
    const now = Math.floor(Date.now() / 1000);
    let active = 0, resolved = 0, withLiquidity = 0;
    for (const m of all) { const a: any = m.account; if (a.resolved) resolved++; else if (Number(a.endTs?.toString?.() ?? a.endTs ?? 0) > now) active++; const liq = Number(a.reserveYes?.toString?.() ?? 0) + Number(a.reserveNo?.toString?.() ?? 0); if (liq > 0) withLiquidity++; }
    return NextResponse.json({ ok: true, source: "on-chain", cluster: "devnet", note: "raw counts incl. public noise; filtered in app; NOT fabricated; mainnet differs", total: all.length, active, resolved, withLiquidity, at: now });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e?.message ?? String(e), note: "RPC issue; nothing fake" }, { status: 503 }); }
}
