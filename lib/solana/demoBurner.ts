// INJECTED DEMO BURNER — DEVNET ONLY.
// Fresh keypair generated for this demo; holds ONLY devnet test funds.
// It is NOT the builder wallet and must NEVER hold mainnet funds.
// Anyone can spend its devnet test balance; the app refills it on init
// (balance check -> silent faucet/drip) when it runs low.
export const DEMO_BURNER_SECRET_B58 = "3puNNg6Qoj2ZadXxYhbTorhJz1Rw8gMNwU1oUQNd2Ht2vXV7HkERuGTVJ8RjVjotGnsCQPSz5ejue5TJS18YBA5g";

const B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function decodeBase58(input: string): Uint8Array {
  const bytes: number[] = [0];
  for (const ch of input) {
    const v = B58_ALPHABET.indexOf(ch);
    if (v < 0) throw new Error("invalid base58");
    let carry = v;
    for (let i = 0; i < bytes.length; i++) { carry += bytes[i] * 58; bytes[i] = carry & 0xff; carry >>= 8; }
    while (carry) { bytes.push(carry & 0xff); carry >>= 8; }
  }
  let leading = 0;
  for (const ch of input) { if (ch === "1") leading++; else break; }
  const out = new Uint8Array(leading + bytes.length);
  for (let i = 0; i < bytes.length; i++) out[leading + i] = bytes[bytes.length - 1 - i];
  return out;
}

import { Keypair } from "@solana/web3.js";

let cached: Keypair | null = null;
export function demoBurnerKeypair(): Keypair {
  if (!cached) cached = Keypair.fromSecretKey(decodeBase58(DEMO_BURNER_SECRET_B58.trim()));
  return cached;
}
export const DEMO_BURNER_PUBKEY = demoBurnerKeypair().publicKey.toBase58();
