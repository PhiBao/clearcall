import { describe, it, expect } from "vitest";
import { DEMO_BURNER_PUBKEY, demoBurnerKeypair, DEMO_BURNER_SECRET_B58 } from "@/lib/solana/demoBurner";

describe("injected demo burner (devnet only)", () => {
  it("decodes to the funded pubkey", () => {
    expect(DEMO_BURNER_PUBKEY).toBe("4MzdT97dtQh2z4yppWCoARXZGkCp3iStSX8PuAZmV7eS");
    expect(demoBurnerKeypair().publicKey.toBase58()).toBe(DEMO_BURNER_PUBKEY);
    expect(DEMO_BURNER_SECRET_B58.length).toBeGreaterThan(80);
  });
});
