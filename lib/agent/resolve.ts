import { createHash } from "crypto";
import { Connection, Keypair, PublicKey, Transaction, clusterApiUrl } from "@solana/web3.js";
import { AnchorProvider, Wallet } from "@anchor-lang/core";
import { PmAmmClient } from "@pm-amm/sdk";
import { PROGRAM_ID, DEVNET_USDC_MINT, MAINNET_USDC_MINT } from "@/lib/pmamm";
import { CLEAR_BUILDER_PUBKEY } from "@/lib/traction/clearcall";
import { serverEnv } from "@/lib/env";

export type AgentCluster = "devnet" | "mainnet-beta";

export function agentCluster(): AgentCluster {
  const c = serverEnv("SOLANA_CLUSTER") || "devnet";
  return c === "mainnet-beta" || c === "mainnet" ? "mainnet-beta" : "devnet";
}
export function mintFor(cluster: AgentCluster) {
  return cluster === "mainnet-beta" ? MAINNET_USDC_MINT : DEVNET_USDC_MINT;
}
export function rpcFor(cluster: AgentCluster): string {
  if (cluster === "mainnet-beta") return serverEnv("SOLANA_MAINNET_RPC_URL") || clusterApiUrl("mainnet-beta");
  return serverEnv("SOLANA_RPC_URL") || clusterApiUrl("devnet");
}

const B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function decodeBase58(input: string): Uint8Array {
  const bytes: number[] = [0];
  for (const ch of input) {
    const value = B58_ALPHABET.indexOf(ch);
    if (value < 0) throw new Error("invalid base58");
    let carry = value;
    for (let i = 0; i < bytes.length; i++) { carry += bytes[i] * 58; bytes[i] = carry & 0xff; carry >>= 8; }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  let leading = 0;
  for (const ch of input) { if (ch === "1") leading++; else break; }
  const out = new Uint8Array(leading + bytes.length);
  for (let i = 0; i < bytes.length; i++) out[leading + i] = bytes[bytes.length - 1 - i];
  return out;
}

export function agentKeypair(): Keypair | null {
  const key = serverEnv("RESOLVER_PRIVATE_KEY");
  if (!key) return null;
  try {
    const raw = decodeBase58(key.trim());
    if (raw.length !== 64) return null;
    return Keypair.fromSecretKey(raw);
  } catch { return null; }
}

export interface ParsedQuestion { asset: "SOL" | "BTC" | "ETH"; strike: number; coinId: string }
export function parseQuestion(name: string): ParsedQuestion | null {
  const m = name.match(/\b(SOL|BTC|ETH)\b[^\d$]{0,24}\$\s*([\d,]+(?:\.\d+)?)/i);
  if (!m) return null;
  const asset = m[1].toUpperCase() as ParsedQuestion["asset"];
  const strike = Number(m[2].replace(/,/g, ""));
  if (!Number.isFinite(strike) || strike <= 0) return null;
  return { asset, strike, coinId: asset === "SOL" ? "solana" : asset === "BTC" ? "bitcoin" : "ethereum" };
}

export async function fetchCoinPrice(coinId: string): Promise<{ usd: number; at: number; source: string } | null> {
  const key = serverEnv("COINGECKO_API_KEY");
  const urls = key
    ? [`https://pro-api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`, `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`]
    : [`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`];
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: key ? { "x-cg-pro-api-key": key } : {}, cache: "no-store" });
      if (!res.ok) continue;
      const j = await res.json();
      const usd = j?.[coinId]?.usd;
      if (typeof usd === "number") return { usd, at: Math.floor(Date.now() / 1000), source: key ? "coingecko-pro" : "coingecko-public" };
    } catch { /* try next */ }
  }
  return null;
}

export interface EvidenceBundle {
  kind: "clearcall-agent-resolution";
  version: 1;
  cluster: AgentCluster;
  market: string;
  name: string;
  authority: string;
  endTs: number;
  expired: boolean;
  resolved: boolean;
  winningSide: number;
  parsed: ParsedQuestion | null;
  price: { usd: number; at: number; source: string } | null;
  proposedSide: "yes" | "no" | null;
  rationale: string;
  payoutModel: string;
  agentPubkey: string | null;
  canSubmit: boolean;
  blockers: string[];
}

export function hashBundle(b: Omit<EvidenceBundle, "rationale">, rationale: string): string {
  return createHash("sha256").update(JSON.stringify({ ...b, rationale })).digest("hex");
}

import { createMemoInstruction } from "@solana/spl-memo";

export async function buildProposal(marketPdaStr: string, cluster: AgentCluster = agentCluster()) {
  const conn = new Connection(rpcFor(cluster), { commitment: "confirmed" });
  const client = PmAmmClient.readOnly(conn, PROGRAM_ID, mintFor(cluster));
  const pda = new PublicKey(marketPdaStr);
  const acct: any = await client.fetchMarket(pda);
  if (!acct) throw new Error("market not found");
  const name = Buffer.from(acct.name ?? []).toString().replace(/\0.*$/, "").trim();
  const authority = acct.authority?.toBase58?.() ?? "";
  const endTs = Number(acct.endTs?.toNumber?.() ?? acct.endTs ?? 0);
  const now = Math.floor(Date.now() / 1000);
  const expired = endTs > 0 && endTs <= now;
  const resolved = Boolean(acct.resolved);
  const parsed = parseQuestion(name);
  const price = parsed ? await fetchCoinPrice(parsed.coinId) : null;
  const proposedSide = parsed && price ? (price.usd >= parsed.strike ? "yes" : "no") : null;
  const agent = agentKeypair();
  const agentPubkey = agent?.publicKey.toBase58() ?? null;
  const allowSubmit = serverEnv("AGENT_ALLOW_SUBMIT") === "true";
  const blockers: string[] = [];
  if (resolved) blockers.push("already resolved on-chain");
  if (!expired) blockers.push("not expired yet");
  if (!parsed) blockers.push("question does not match templated price pattern (ASSET above $STRIKE)");
  if (parsed && !price) blockers.push("price source unavailable");
  if (!agent) blockers.push("RESOLVER_PRIVATE_KEY not configured on server");
  else if (authority !== agentPubkey) blockers.push("agent wallet is not this market authority (only authority can resolve)");
  if (!allowSubmit) blockers.push("AGENT_ALLOW_SUBMIT is not true");
  const rationale = proposedSide && parsed && price
    ? `${parsed.asset} $${price.usd} (${price.source}, ${new Date(price.at * 1000).toISOString()}) vs strike $${parsed.strike} => ${proposedSide.toUpperCase()}`
    : "no price-derived proposal; manual resolution required";
  const base: Omit<EvidenceBundle, "rationale"> = {
    kind: "clearcall-agent-resolution", version: 1, cluster, market: pda.toBase58(), name, authority,
    endTs, expired, resolved, winningSide: Number(acct.winningSide?.toString?.() ?? acct.winningSide ?? 0),
    parsed, price, proposedSide, payoutModel: "No separate resolution reward in pm-AMM. For seeded markets the agent/builder is market creator and accrues the creator half of the 2% swap fee (50% protocol / 50% creator) automatically on trades.",
    agentPubkey, canSubmit: blockers.length === 0, blockers,
  };
  const evidenceHash = hashBundle(base, rationale);
  return { bundle: { ...base, rationale }, evidenceHash, conn, client, agent };
}

export async function mintEvidenceTx(conn: Connection, agent: Keypair, market: string, hash: string, side: string | null) {
  const memo = `clearcall-agent:${hash.slice(0, 32)}:${market.slice(0, 8)}:${side ?? "unresolved"}`;
  const ix = createMemoInstruction(memo, [agent.publicKey]);
  const tx = new Transaction().add(ix);
  const sig = await conn.sendTransaction(tx, [agent]);
  await conn.confirmTransaction(sig, "confirmed");
  return { sig, memo };
}

export async function submitResolution(conn: Connection, agent: Keypair, cluster: AgentCluster, market: string, side: "yes" | "no") {
  const provider = new AnchorProvider(conn, new Wallet(agent), { commitment: "confirmed" });
  const client = PmAmmClient.fromProvider(provider, PROGRAM_ID, mintFor(cluster));
  return client.send.resolveMarket(new PublicKey(market), side);
}

export { CLEAR_BUILDER_PUBKEY };
