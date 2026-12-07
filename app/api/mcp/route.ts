import { NextResponse } from "next/server";
import { Connection, PublicKey } from "@solana/web3.js";
import { PmAmmClient } from "@pm-amm/sdk";
import { PROGRAM_ID } from "@/lib/pmamm";
import { serverEnv } from "@/lib/env";
import { buildProposal, mintEvidenceTx, submitResolution, agentCluster, mintFor, rpcFor, agentKeypair, type AgentCluster } from "@/lib/agent/resolve";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stateless JSON-RPC MCP endpoint (subset: initialize, ping, tools/list, tools/call).
// Tools delegate to the same bounded agent logic as /api/agent/resolve.
// Write tools (mint/submit) remain gated server-side by AGENT_ALLOW_SUBMIT + authority checks.

const TOOLS = [
  {
    name: "list_markets",
    description: "List active pm-AMM markets via Clearcall, soonest expiring first (ascending remaining time).",
    inputSchema: { type: "object", properties: { limit: { type: "integer", minimum: 1, maximum: 100, default: 20 }, cluster: { type: "string", enum: ["devnet", "mainnet-beta"] } } },
  },
  {
    name: "get_market",
    description: "Fetch one pm-AMM market by PDA (or numeric market id) with rescaled pm-AMM state.",
    inputSchema: { type: "object", required: ["market"], properties: { market: { type: "string" }, cluster: { type: "string", enum: ["devnet", "mainnet-beta"] } } },
  },
  {
    name: "propose_resolution",
    description: "Build a verifiable evidence bundle for a market: parse templated price question, fetch CoinGecko price, propose YES/NO, hash bundle. Read-only, no tx.",
    inputSchema: { type: "object", required: ["market"], properties: { market: { type: "string" } } },
  },
  {
    name: "mint_evidence",
    description: "Mint the evidence hash on-chain as a Solana memo tx. Requires AGENT_ALLOW_SUBMIT=true on server and agent key configured.",
    inputSchema: { type: "object", required: ["market"], properties: { market: { type: "string" } } },
  },
  {
    name: "submit_resolution",
    description: "Mint evidence then submit resolveMarket. Only for expired templated price markets where the agent wallet is authority. Requires AGENT_ALLOW_SUBMIT=true.",
    inputSchema: { type: "object", required: ["market"], properties: { market: { type: "string" } } },
  },
  {
    name: "agent_scan",
    description: "Scan all Clearcall builder-authority markets with agent proposals (expired/resolved/proposed side). Read-only.",
    inputSchema: { type: "object", properties: {} },
  },
];

function rpcResult(id: unknown, result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, result });
}
function rpcError(id: unknown, code: number, message: string) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
}
function toolText(payload: unknown, isError = false) {
  return { content: [{ type: "text", text: typeof payload === "string" ? payload : JSON.stringify(payload) }], ...(isError ? { isError: true } : {}) };
}
function clusterOf(v: unknown): AgentCluster {
  return v === "mainnet-beta" || v === "mainnet" ? "mainnet-beta" : agentCluster();
}

async function callTool(name: string, args: Record<string, unknown>) {
  const cluster = clusterOf(args.cluster);
  const conn = new Connection(rpcFor(cluster), { commitment: "confirmed" });
  const readClient = PmAmmClient.readOnly(conn, PROGRAM_ID, mintFor(cluster));

  if (name === "list_markets") {
    const limit = Math.min(100, Math.max(1, Number(args.limit ?? 20) || 20));
    const all = await readClient.fetchAllMarkets(443);
    const now = Math.floor(Date.now() / 1000);
    const rows: Array<Record<string, unknown>> = [];
    for (const m of all) {
      const a: any = m.account;
      const endTs = Number(a.endTs?.toNumber?.() ?? a.endTs ?? 0);
      if (a.resolved || endTs <= now) continue;
      const q = Buffer.from(a.name ?? []).toString().replace(/\0.*$/, "").trim();
      if (!q) continue;
      rows.push({ id: String(a.marketId?.toString?.() ?? a.marketId ?? ""), pda: m.publicKey.toBase58(), name: q, endTs, secondsLeft: endTs - now });
    }
    rows.sort((x: any, y: any) => x.secondsLeft - y.secondsLeft);
    return toolText({ cluster, count: rows.length, markets: rows.slice(0, limit), order: "ascending remaining time (soonest first)" });
  }

  if (name === "get_market") {
    const raw = String(args.market ?? "").trim();
    if (!raw) return toolText("market required", true);
    const pda = /^\d+$/.test(raw) ? readClient.marketPda(Number(raw)) : new PublicKey(raw);
    const acct: any = await readClient.fetchMarket(pda);
    if (!acct) return toolText("market not found", true);
    return toolText({
      cluster, pda: pda.toBase58(), name: Buffer.from(acct.name ?? []).toString().replace(/\0.*$/, ""),
      authority: acct.authority?.toBase58?.() ?? null, endTs: Number(acct.endTs?.toNumber?.() ?? acct.endTs ?? 0),
      resolved: Boolean(acct.resolved), winningSide: Number(acct.winningSide?.toString?.() ?? acct.winningSide ?? 0),
    });
  }

  if (name === "agent_scan") {
    const all = await readClient.fetchAllMarkets(443);
    const { CLEAR_BUILDER_PUBKEY } = await import("@/lib/traction/clearcall");
    const rows: Array<Record<string, unknown>> = [];
    for (const m of all) {
      const a: any = m.account;
      if (a.authority?.toBase58?.() !== CLEAR_BUILDER_PUBKEY) continue;
      try {
        const p = await buildProposal(m.publicKey.toBase58(), cluster);
        rows.push({ market: p.bundle.market, name: p.bundle.name, expired: p.bundle.expired, resolved: p.bundle.resolved, proposedSide: p.bundle.proposedSide, canSubmit: p.bundle.canSubmit, evidenceHash: p.evidenceHash });
      } catch { /* skip unreadable */ }
    }
    rows.sort((x: any, y: any) => String(x.market).localeCompare(String(y.market)));
    return toolText({ cluster, count: rows.length, markets: rows });
  }

  const market = String(args.market ?? "").trim();
  if (!market) return toolText("market required", true);

  if (name === "propose_resolution") {
    const p = await buildProposal(market, cluster);
    return toolText({ cluster, bundle: p.bundle, evidenceHash: p.evidenceHash });
  }

  if (name === "mint_evidence" || name === "submit_resolution") {
    if (serverEnv("AGENT_ALLOW_SUBMIT") !== "true") return toolText("AGENT_ALLOW_SUBMIT is not true on server; proposal only", true);
    const agent = agentKeypair();
    if (!agent) return toolText("agent key not configured on server", true);
    const p = await buildProposal(market, cluster);
    const memo = await mintEvidenceTx(conn, agent, market, p.evidenceHash, p.bundle.proposedSide);
    if (name === "mint_evidence") return toolText({ cluster, evidenceHash: p.evidenceHash, memoTx: memo.sig, memo: memo.memo, bundle: p.bundle });
    if (!p.bundle.canSubmit || !p.bundle.proposedSide) return toolText({ error: `cannot submit: ${p.bundle.blockers.join("; ")}`, bundle: p.bundle, evidenceHash: p.evidenceHash, memoTx: memo.sig }, true);
    const resolveTx = await submitResolution(conn, agent, cluster, market, p.bundle.proposedSide);
    return toolText({ cluster, side: p.bundle.proposedSide, evidenceHash: p.evidenceHash, memoTx: memo.sig, resolveTx, bundle: p.bundle });
  }

  return toolText(`unknown tool ${name}`, true);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || body.jsonrpc !== "2.0" || typeof body.method !== "string") return rpcError(body?.id ?? null, -32600, "Invalid Request");
  const { id, method, params } = body as { id?: unknown; method: string; params?: Record<string, unknown> };
  try {
    if (method === "initialize") {
      return rpcResult(id, { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "clearcall", version: "1.0.0" } });
    }
    if (method === "ping") return rpcResult(id, {});
    if (method === "notifications/initialized" || method === "notifications/cancelled") return new Response(null, { status: 202 });
    if (method === "tools/list") return rpcResult(id, { tools: TOOLS });
    if (method === "tools/call") {
      const name = String(params?.name ?? "");
      const args = (params?.arguments ?? {}) as Record<string, unknown>;
      if (!TOOLS.some((t) => t.name === name)) return rpcError(id, -32602, `unknown tool ${name}`);
      const result = await callTool(name, args);
      return rpcResult(id, result);
    }
    return rpcError(id, -32601, `Method not found: ${method}`);
  } catch (e: any) {
    return rpcError(id, -32603, e?.message ?? String(e));
  }
}

export async function GET() {
  return NextResponse.json({ name: "clearcall", transport: "streamable-http (stateless JSON-RPC subset: initialize, ping, tools/list, tools/call)", guide: "/llms.txt", agentRest: "/api/agent/resolve", tools: TOOLS.map((t) => t.name) });
}
