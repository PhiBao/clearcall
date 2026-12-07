// Solana connection + burner wallet. No secrets exposed to client for real wallets.
// Burner keypairs are generated in-browser, funded on devnet, CLEARLY labeled test-only. NOT production.
import { Connection, Keypair, PublicKey, clusterApiUrl, type Cluster } from "@solana/web3.js";
import { demoBurnerKeypair } from "./demoBurner";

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
  // Injected, pre-funded demo burner (devnet only): same specific wallet for
  // every visitor, prepared in advance. On non-devnet, fall back to the
  // per-browser persistent burner so this key is never used with real funds.
  if (isDevnet()) {
    try { return demoBurnerKeypair(); } catch { /* fall through */ }
  }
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
  const res = await fetch(FAUCET_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallet: walletPubkey, role: "player" }) });
  const body = await res.text();
  return { ok: res.ok, status: res.status, body: body.slice(0, 400), retryAfter: res.headers.get("retry-after") };
}


// ---- imported dev wallet (local-only; NEVER bundled, never sent to any server) ----
// The same keypair also controls mainnet funds, so it must never ship in client
// code. The owner imports it once in their own browser; it persists in
// localStorage and becomes the default signer for that browser only.
const DEV_WALLET_STORAGE_KEY = "clearcall.devwallet.v1";
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function decodeBase58Keypair(input: string): Keypair {
  const cleaned = input.trim().replace(/^"|"$/g, "").replace(/^'|'$/g, "");
  const bytes: number[] = [0];
  for (const ch of cleaned) {
    const v = B58.indexOf(ch);
    if (v < 0) throw new Error("not valid base58");
    let carry = v;
    for (let i = 0; i < bytes.length; i++) { carry += bytes[i] * 58; bytes[i] = carry & 0xff; carry >>= 8; }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  let leading = 0;
  for (const ch of cleaned) { if (ch === "1") leading++; else break; }
  const out = new Uint8Array(leading + bytes.length);
  for (let i = 0; i < bytes.length; i++) out[leading + i] = bytes[bytes.length - 1 - i];
  if (out.length !== 64) throw new Error(`expected 64-byte secret key, got ${out.length} bytes`);
  return Keypair.fromSecretKey(out);
}
export function storedDevKeypair(): Keypair | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEV_WALLET_STORAGE_KEY);
    if (!raw) return null;
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
  } catch { return null; }
}
export function importDevWallet(input: string): Keypair {
  const kp = decodeBase58Keypair(input);
  if (typeof window !== "undefined") window.localStorage.setItem(DEV_WALLET_STORAGE_KEY, JSON.stringify(Array.from(kp.secretKey)));
  return kp;
}
export function clearDevWallet() { if (typeof window !== "undefined") window.localStorage.removeItem(DEV_WALLET_STORAGE_KEY); }
export function hasDevWallet(): boolean { return storedDevKeypair() !== null; }

export function shortAddr(a: string, n = 4) { return a.length <= n * 2 + 3 ? a : `${a.slice(0, n)}…${a.slice(-n)}`; }
export async function solBalance(conn: Connection, pubkey: PublicKey) { return (await conn.getBalance(pubkey)) / 1e9; }
