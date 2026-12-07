import { Keypair } from "@solana/web3.js";

/**
 * Injected demo burner — DEVNET ONLY, supplied via environment, never committed.
 *
 * - Client builds read `NEXT_PUBLIC_DEMO_BURNER_PRIVATE_KEY` (inlined at build
 *   time by Next/Webpack from Fly build-arg / Vercel env / local .env).
 * - Servers read the same key as `DEMO_BURNER_PRIVATE_KEY` (Fly secret /
 *   Vercel env) for drip refills and demo-trade signing (lib/env.ts).
 * - This is a fresh throwaway test keypair with only devnet test funds. It is
 *   NOT the builder wallet and must NEVER hold mainnet funds. Callers must
 *   gate use with isDevnet().
 * - If the env key is absent/invalid, demoBurnerKeypair() returns null and
 *   the app falls back to a per-browser persistent burner.
 */
const B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function decodeBase58Keypair(input: string): Keypair {
  const cleaned = input.trim().replace(/^"|"$/g, "").replace(/^'|'$/g, "");
  const bytes: number[] = [0];
  for (const ch of cleaned) {
    const v = B58_ALPHABET.indexOf(ch);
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

let cached: Keypair | null | undefined;
export function demoBurnerKeypair(): Keypair | null {
  if (cached !== undefined) return cached;
  try {
    // Literal member access is required: Next/Webpack inlines NEXT_PUBLIC_*
    // values at build time from this exact form.
    const secret = process.env.NEXT_PUBLIC_DEMO_BURNER_PRIVATE_KEY;
    cached = secret ? decodeBase58Keypair(secret) : null;
  } catch {
    cached = null;
  }
  return cached;
}

export const DEMO_BURNER_PUBKEY: string | null = (() => {
  try { return demoBurnerKeypair()?.publicKey.toBase58() ?? null; } catch { return null; }
})();
