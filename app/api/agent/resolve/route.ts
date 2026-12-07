import { NextResponse } from "next/server";
import { Connection, PublicKey } from "@solana/web3.js";
import { PmAmmClient } from "@pm-amm/sdk";
import { buildProposal, mintEvidenceTx, submitResolution, agentCluster, mintFor, rpcFor, CLEAR_BUILDER_PUBKEY } from "@/lib/agent/resolve";
import { PROGRAM_ID } from "@/lib/pmamm";
import { serverEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Agent-native resolution for Clearcall-seeded markets.
// Safety bounds (all enforced server-side): templated price questions only,
// expired only, authority must equal agent wallet, AGENT_ALLOW_SUBMIT=true.
// Proposal/mint are separated from submit. Memo tx mints a durable evidence hash on-chain.
async function handle(req: Request) {
  const body = await req.json().catch(() => ({}));
  const action = String(body.action ?? "propose");
  const cluster = agentCluster();
  const conn = new Connection(rpcFor(cluster), { commitment: "confirmed" });

  if (action === "scan") {
    const client = PmAmmClient.readOnly(conn, PROGRAM_ID, mintFor(cluster));
    const all = await client.fetchAllMarkets(443);
    const rows: Array<Record<string, unknown>> = [];
    for (const m of all) {
      const a: any = m.account;
      if (a.authority?.toBase58?.() !== CLEAR_BUILDER_PUBKEY) continue;
      try {
        const p = await buildProposal(m.publicKey.toBase58(), cluster);
        rows.push({ market: p.bundle.market, name: p.bundle.name, expired: p.bundle.expired, resolved: p.bundle.resolved, proposedSide: p.bundle.proposedSide, canSubmit: p.bundle.canSubmit, evidenceHash: p.evidenceHash });
      } catch { /* skip unreadable */ }
    }
    return NextResponse.json({ ok: true, cluster, count: rows.length, markets: rows });
  }

  const market = String(body.market ?? "").trim();
  if (!market) return NextResponse.json({ ok: false, error: "market PDA required" }, { status: 400 });
  try { new PublicKey(market); } catch { return NextResponse.json({ ok: false, error: "invalid PDA" }, { status: 400 }); }

  const { bundle, evidenceHash, agent } = await buildProposal(market, cluster);

  if (action === "propose") {
    return NextResponse.json({ ok: true, cluster, bundle, evidenceHash, memoPreview: `clearcall-agent:${evidenceHash.slice(0, 32)}:${market.slice(0, 8)}:${bundle.proposedSide ?? "unresolved"}` });
  }

  if (!serverEnv("AGENT_ALLOW_SUBMIT") || serverEnv("AGENT_ALLOW_SUBMIT") !== "true") {
    return NextResponse.json({ ok: false, error: "AGENT_ALLOW_SUBMIT is not true on server; proposal only", bundle, evidenceHash }, { status: 403 });
  }
  if (!agent) return NextResponse.json({ ok: false, error: "agent key not configured", bundle, evidenceHash }, { status: 503 });

  if (action === "mint") {
    const { sig, memo } = await mintEvidenceTx(conn, agent, market, evidenceHash, bundle.proposedSide);
    return NextResponse.json({ ok: true, cluster, bundle, evidenceHash, memoTx: sig, memo });
  }

  if (action === "resolve") {
    if (!bundle.canSubmit || !bundle.proposedSide) {
      return NextResponse.json({ ok: false, error: `cannot submit: ${bundle.blockers.join("; ") || "no proposal"}`, bundle, evidenceHash }, { status: 409 });
    }
    const memo = await mintEvidenceTx(conn, agent, market, evidenceHash, bundle.proposedSide);
    const resolveTx = await submitResolution(conn, agent, cluster, market, bundle.proposedSide);
    return NextResponse.json({ ok: true, cluster, bundle, evidenceHash, memoTx: memo.sig, memo: memo.memo, resolveTx, side: bundle.proposedSide });
  }

  return NextResponse.json({ ok: false, error: "unknown action (propose|mint|resolve|scan)" }, { status: 400 });
}

export async function POST(req: Request) {
  try { return await handle(req); }
  catch (e: any) { return NextResponse.json({ ok: false, error: e?.message ?? String(e) }, { status: 503 }); }
}

export async function GET() {
  return NextResponse.json({ ok: true, usage: "POST {market, action: propose|mint|resolve|scan}. Agent resolves only expired templated price markets where it is authority, when AGENT_ALLOW_SUBMIT=true." });
}
