import { describe, it, expect } from "vitest";
import bs58 from "bs58";
import { Keypair } from "@solana/web3.js";
import { DEMO_BURNER_PUBKEY, demoBurnerKeypair, decodeBase58Keypair } from "@/lib/solana/demoBurner";

describe("env-injected demo burner (devnet only, no committed secret)", () => {
  it("decodes a supplied 64-byte key", () => {
    const kp = Keypair.generate();
    expect(decodeBase58Keypair(bs58.encode(kp.secretKey)).publicKey.toBase58()).toBe(kp.publicKey.toBase58());
  });
  it("pubkey matches keypair when env key is configured at build/test time", () => {
    const kp = demoBurnerKeypair();
    if (DEMO_BURNER_PUBKEY === null) {
      expect(kp).toBeNull();
    } else {
      expect(kp?.publicKey.toBase58()).toBe(DEMO_BURNER_PUBKEY);
    }
  });
});
