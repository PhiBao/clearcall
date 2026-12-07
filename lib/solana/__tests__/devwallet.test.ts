import { describe, it, expect } from "vitest";
import bs58 from "bs58";
import { Keypair } from "@solana/web3.js";
import { decodeBase58Keypair } from "@/lib/solana";

describe("decodeBase58Keypair (local dev-wallet import)", () => {
  it("round-trips a 64-byte secret", () => {
    const kp = Keypair.generate();
    const encoded = bs58.encode(kp.secretKey);
    const decoded = decodeBase58Keypair(encoded);
    expect(decoded.publicKey.toBase58()).toBe(kp.publicKey.toBase58());
  });
  it("rejects garbage and short keys", () => {
    expect(() => decodeBase58Keypair("not base58!!!")).toThrow();
    expect(() => decodeBase58Keypair(bs58.encode(new Uint8Array(32)))).toThrow(/64-byte/);
  });
});
