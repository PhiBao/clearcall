import { NextResponse } from "next/server";
import { Connection, Keypair, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, getOrCreateAssociatedTokenAccount, transferChecked } from "@solana/spl-token";
import { serverEnv } from "@/lib/env";
import { agentKeypair, rpcFor, mintFor } from "@/lib/agent/resolve";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Clearcall demo drip (devnet test money only).
// Why: the PREDICT faucet is daily-capped/429-prone; judges need a working burner.
// Bounds: devnet only, fixed tiny amounts, builder reserve floors, in-memory caps.
const SOL_AMOUNT = 20_000_000; // 0.02 SOL (fees + ATA rent buffer)
const USDC_AMOUNT = 10_000_000; // 10 mUSDC raw 6dp
const MIN_BUILDER_SOL = 1_000_000_000; // keep >1 SOL reserve
const MIN_BUILDER_USDC = 200_000_000; // keep >200 mUSDC reserve

const hitsByIp = new Map<string, number[]>();
const globalHits: number[] = [];
function recent(list: number[], windowMs: number) {
  const cut = Date.now() - windowMs;
  return list.filter((t) => t > cut);
}
function rateLimited(ip: string): string | null {
  const now = Date.now();
  const perIp = recent(hitsByIp.get(ip) ?? [], 60 * 60 * 1000);
  hitsByIp.set(ip, perIp);
  if (perIp.length >= 2) return "demo drip limit for this network (2/hour). Your wallet is saved; try again later or connect your own wallet.";
  const g = recent(globalHits.splice(0), 60 * 60 * 1000);
  globalHits.push(...g);
  if (g.length >= 30) return "demo drip is busy (30/hour cap). Try again shortly or claim from the PREDICT faucet.";
  return null;
}

export async function POST(req: Request) {
  const wantsMainnet = (serverEnv("SOLANA_CLUSTER") || "devnet") === "mainnet-beta";
  if (wantsMainnet) return NextResponse.json({ ok: false, error: "drip is devnet-only" }, { status: 403 });
  const agent = agentKeypair();
  if (!agent) return NextResponse.json({ ok: false, error: "drip wallet not configured on server" }, { status: 503 });
  let address = "";
  try { address = String((await req.json())?.address ?? ""); } catch { address = ""; }
  let dest: PublicKey;
  try { dest = new PublicKey(address); } catch { return NextResponse.json({ ok: false, error: "invalid address" }, { status: 400 }); }
  if (dest.equals(agent.publicKey)) return NextResponse.json({ ok: false, error: "builder wallet needs no drip" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("fly-client-ip") || "unknown";
  const limited = rateLimited(ip);
  if (limited) return NextResponse.json({ ok: false, error: limited, status: 429 }, { status: 429 });

  const conn = new Connection(rpcFor("devnet"), { commitment: "confirmed" });
  const mint = mintFor("devnet");
  try {
    const [builderSol, destSol] = await Promise.all([conn.getBalance(agent.publicKey), conn.getBalance(dest)]);
    if (builderSol < MIN_BUILDER_SOL + SOL_AMOUNT) return NextResponse.json({ ok: false, error: "demo drip reserve low; faucet fallback available" }, { status: 503 });
    const sourceAta = getAssociatedTokenAddressSync(mint, agent.publicKey);
    let builderUsdc = 0;
    try { const b = await conn.getTokenAccountBalance(sourceAta); builderUsdc = Number(b.value.amount); } catch { builderUsdc = 0; }
    if (builderUsdc < MIN_BUILDER_USDC + USDC_AMOUNT) return NextResponse.json({ ok: false, error: "demo drip mUSDC reserve low; faucet fallback available" }, { status: 503 });

    // SOL transfer (skip if dest already has >=0.02 SOL)
    let solTx: string | null = null;
    if (destSol < SOL_AMOUNT) {
      const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: agent.publicKey, toPubkey: dest, lamports: SOL_AMOUNT - Math.min(destSol, SOL_AMOUNT) + 5_000_000 }));
      // top up to ~0.025 SOL total
      solTx = await conn.sendTransaction(tx, [agent]);
      await conn.confirmTransaction(solTx, "confirmed");
    }
    // mUSDC transfer (create dest ATA if needed, paid by builder)
    const destAta = await getOrCreateAssociatedTokenAccount(conn, agent, mint, dest);
    let destUsdc = 0;
    try { const b = await conn.getTokenAccountBalance(destAta.address); destUsdc = Number(b.value.amount); } catch { destUsdc = 0; }
    let usdcTx: string | null = null;
    if (destUsdc < USDC_AMOUNT) {
      usdcTx = await transferChecked(conn, agent, sourceAta, mint, destAta.address, agent.publicKey, USDC_AMOUNT, 6);
      await conn.confirmTransaction(usdcTx, "confirmed");
    }
    hitsByIp.set(ip, [...(hitsByIp.get(ip) ?? []), Date.now()]);
    globalHits.push(Date.now());
    return NextResponse.json({ ok: true, solTx, usdcTx, amountSol: 0.02, amountUsdc: 10, note: "devnet test funds from Clearcall builder wallet (demo drip); no cash value" });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: (e?.message ?? String(e)).slice(0, 200) }, { status: 503 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, usage: "POST {address} -> devnet demo drip 0.02 SOL + 10 mUSDC (rate-capped). Devnet only." });
}
