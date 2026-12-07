import { describe, it, expect } from "vitest";
import { PublicKey } from "@solana/web3.js";
import { BN } from "@anchor-lang/core";
import { CLEAR_BUILDER_PUBKEY, computeClearcallStats, isClearcallMarket } from "@/lib/traction/clearcall";

function acct(authority: string, overrides: Record<string, unknown> = {}) {
  return {
    authority: new PublicKey(authority),
    marketId: new BN(7),
    collateralMint: null, yesMint: null, noMint: null, vault: null,
    startTs: new BN(1_700_000_000),
    endTs: new BN(2_000_000_000),
    lZero: new BN("1000000000000000000"),
    reserveYes: new BN("25000000"),
    reserveNo: new BN("25000000"),
    lastAccrualTs: new BN(1_700_000_000),
    cumYesPerShare: null, cumNoPerShare: null, totalYesDistributed: null, totalNoDistributed: null,
    totalLpShares: new BN("1"),
    resolved: false,
    winningSide: 0,
    bump: 0,
    name: Array.from(Buffer.from("seeded?")),
    initialPriceBps: 5000,
    group: null,
    ...overrides,
  } as any;
}

describe("Clearcall-scoped traction", () => {
  it("orders markets soonest-expiring first", () => {
    const later = acct(CLEAR_BUILDER_PUBKEY, { endTs: new BN(2_000_100_000), marketId: new BN(9) });
    const sooner = acct(CLEAR_BUILDER_PUBKEY, { endTs: new BN(2_000_050_000), marketId: new BN(8) });
    const stats = computeClearcallStats([{ pda: "LATE", account: later }, { pda: "SOON", account: sooner }] as any, 1_700_000_500);
    expect(stats.markets.map((m) => m.pda)).toEqual(["SOON", "LATE"]);
  });
  it("only counts builder-authority markets", () => {
    const other = "11111111111111111111111111111112";
    const entries = [
      { pda: "A", account: acct(CLEAR_BUILDER_PUBKEY) },
      { pda: "B", account: acct(other) },
    ];
    const stats = computeClearcallStats(entries as any, 1_700_000_500);
    expect(stats.total).toBe(1);
    expect(stats.markets[0].pda).toBe("A");
    expect(isClearcallMarket(entries[1].account as any)).toBe(false);
  });
});
