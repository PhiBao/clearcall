// Solana connection + burner wallet. No secrets exposed to client for real wallets.
// Burner keypairs are generated in-browser, funded on devnet, CLEARLY labeled test-only. NOT production.
import { Connection, Keypair, PublicKey, clusterApiUrl, type Cluster } from "@solana/web3.js";

export const CLUSTER = (process.env.NEXT_PUBLIC_SOLANA_CLUSTER || "devnet") as Cluster | "devnet" | "mainnet-beta";
export const RPC_URL = process.env.SOLANA_RPC_URL || process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl(CLUSTER === ("mainnet" as any) ? "mainnet-beta" : (CLUSTER as Cluster));
export const RPC_FALLBACK = process.env.SOLANA_RPC_URL_FALLBACK || clusterApiUrl(CLUSTER === ("mainnet" as any) ? "mainnet-beta" : (CLUSTER as Cluster));
export const FAUCET_URL = process.env.PM_AMM_FAUCET_URL || "https://pm-amm-devnet.vercel.app/api/faucet";

let _conn: Connection | null = null;
export function connection(commitment: "confirmed" | "processed" | "finalized" = "confirmed") {
  if (_conn) return _conn;
  _conn = new Connection(RPC_URL, { commitment, wsEndpoint: undefined });
  return _conn;
}
export function fallbackConnection() {
  return new Connection(RPC_FALLBACK, { commitment: "confirmed" });
}

export function isDevnet() {
  return CLUSTER === "devnet" || CLUSTER === "testnet" || /devnet|testnet/.test(RPC_URL);
}

// ---- burner wallet (no-wallet consumer; devnet test-only; clearly labeled) ----
const BURNER_STORAGE_KEY = "clearcall.burner.v1";
export function burnerKeypair(): Keypair {
  if (typeof window === "undefined") return Keypair.generate();
  const existing = window.localStorage.getItem(BURNER_STORAGE_KEY);
  if (existing) {
    try {
      const secret = Uint8Array.from(JSON.parse(existing));
      return Keypair.fromSecretKey(secret);
    } catch { /* fall through */ }
  }
  const kp = Keypair.generate();
  window.localStorage.setItem(BURNER_STORAGE_KEY, JSON.stringify(Array.from(kp.secretKey)));
  return kp;
}
export function clearBurner() { if (typeof window !== "undefined") window.localStorage.removeItem(BURNER_STORAGE_KEY); }

// PREDICT devnet faucet: 1000 mUSDC (+ devnet SOL when low); 1/hr; no real funds. Not core trust.
export async function claimFaucet(walletPubkey: string) {
  const res = await fetch(FAUCET_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: walletPubkey }) });
  const body = await res.text();
  return { ok: res.ok, status: res.status, body: body.slice(0, 400) };
}

export function shortAddr(a: string, n = 4) { return a.length <= n * 2 + 3 ? a : `${a.slice(0, n)}…${a.slice(-n)}`; }
export async function solBalance(conn: Connection, pubkey: PublicKey) { return (await conn.getBalance(pubkey)) / 1e9; }
