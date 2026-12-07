import { NextResponse } from "next/server";
import { Connection, PublicKey } from "@solana/web3.js";
import { AnchorProvider, Wallet } from "@anchor-lang/core";
import { PmAmmClient } from "@pm-amm/sdk";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { serverEnv } from "@/lib/env";
import { agentKeypair, rpcFor, mintFor } from "@/lib/agent/resolve";
import { PROGRAM_ID } from "@/lib/pmamm";
import { decodeBase58Keypair } from "@/lib/solana/demoBurner";
import { marketState, quoteSwap, minOutput } from "@/lib/pmamm/pm-amm-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Shared DEMO wallet trade (devnet test money only).
// The builder/dev wallet key lives ONLY in server env (Fly/Vercel secrets) and
// is never sent to or embedded in the browser. Judges get a one-click trade
// with pre-funded test money; positions belong to the shared demo wallet.
// Bounds: devnet only, buy YES/NO only, 0.1-10 mUSDC, per-IP + global caps,
// builder reserve floors. Your own burner/connected wallet remains the
// self-custody path in the main trade ticket.

const perIp = new Map<string, number[]>();
const globalHits: number[] = [];
function recent(list: number[], windowMs: number) { const cut = Date.now() - windowMs; return list.filter((t) => t > cut); }

export async function POST(req: Request) {
  if ((serverEnv("SOLANA_CLUSTER") || "devnet") !== "devnet") {
    return NextResponse.json({ ok: false, error: "demo wallet is devnet-only" }, { status: 403 });
  }
  const demoKey = (() => { try { const k = serverEnv("DEMO_BURNER_PRIVATE_KEY"); return k ? decodeBase58Keypair(k) : null; } catch { return null; } })();
  const agent = demoKey ?? agentKeypair();
  if (!agent) return NextResponse.json({ ok: false, error: "demo wallet not configured on server" }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const sideRaw = String(body?.side ?? "").toLowerCase();
  const side = sideRaw === "yes" || sideRaw === "no" ? sideRaw : null;
  const amount = Number(body?.amount ?? 0);
  if (!side) return NextResponse.json({ ok: false, error: "side must be yes|no" }, { status: 400 });
  if (!Number.isFinite(amount) || amount < 0.1 || amount > 10) return NextResponse.json({ ok: false, error: "amount must be 0.1-10 mUSDC" }, { status: 400 });
  let market: PublicKey;
  try { market = new PublicKey(String(body?.market ?? "")); } catch { return NextResponse.json({ ok: false, error: "invalid market PDA" }, { status: 400 }); }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("fly-client-ip") || "unknown";
  const mine = recent(perIp.get(ip) ?? [], 60 * 60 * 1000);
  perIp.set(ip, mine);
  if (mine.length >= 5) return NextResponse.json({ ok: false, error: "demo wallet limit for this network (5/hour). Use your burner wallet instead.", status: 429 }, { status: 429 });
  const g = recent(globalHits.splice(0), 60 * 60 * 1000); globalHits.push(...g);
  if (g.length >= 60) return NextResponse.json({ ok: false, error: "demo wallet busy (60/hour cap). Use your burner wallet.", status: 429 }, { status: 429 });

  const conn = new Connection(rpcFor("devnet"), { commitment: "confirmed" });
  const mint = mintFor("devnet");
  try {
    const [builderSol] = await Promise.all([conn.getBalance(agent.publicKey)]);
    if (builderSol < 1_000_000_000) return NextResponse.json({ ok: false, error: "demo reserve low; use your burner wallet" }, { status: 503 });
    const provider = new AnchorProvider(conn, new Wallet(agent), { commitment: "confirmed" });
    const client = PmAmmClient.fromProvider(provider, PROGRAM_ID, mint);
    const acct: any = await client.fetchMarket(market);
    if (!acct) return NextResponse.json({ ok: false, error: "market not found" }, { status: 404 });
    const st = marketState(acct);
    if (st.resolved || st.expired) return NextResponse.json({ ok: false, error: "market resolved or expired" }, { status: 409 });
    const ata = getAssociatedTokenAddressSync(mint, agent.publicKey);
    let usdcRaw = 0;
    try { const b = await conn.getTokenAccountBalance(ata); usdcRaw = Number(b.value.amount); } catch { usdcRaw = 0; }
    const amountRaw = Math.round(amount * 1_000_000);
    if (usdcRaw < amountRaw + 100_000_000) return NextResponse.json({ ok: false, error: "demo mUSDC reserve low; use your burner wallet" }, { status: 503 });
    const direction = side === "yes" ? "usdcToYes" : "usdcToNo";
    const q = quoteSwap(acct, direction as never, amountRaw);
    const minOut = minOutput(q, 100);
    const sig = await client.send.swap(market, direction as never, amountRaw, minOut);
    perIp.set(ip, [...(perIp.get(ip) ?? []), Date.now()]);
    globalHits.push(Date.now());
    return NextResponse.json({
      ok: true, sig, market: market.toBase58(), side, amount, direction,
      wallet: agent.publicKey.toBase58(),
      note: "Shared demo wallet (devnet test funds, server-signed with env demo key). Position belongs to this shared wallet; use your own wallet for a private position.",
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: (e?.message ?? String(e)).slice(0, 200) }, { status: 503 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, usage: "POST {market, side:'yes'|'no', amount:0.1-10} -> devnet demo-wallet buy (server-signed, capped). Devnet only." });
}
