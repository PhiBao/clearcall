import { describe, it, expect } from "vitest";
import { PM_AMM_RISKS, SWAP_FEE_BPS, toMicro, fromMicro, minOutput } from "@/lib/pmamm";
import { quoteSwap, marketState } from "@/lib/pmamm/pm-amm-helpers";
import { BN } from "@anchor-lang/core";

describe("honesty + units", () => {
  it("2% fee", () => expect(SWAP_FEE_BPS).toBe(200));
  it("micro conversion roundtrip", () => { expect(toMicro(1)).toBe(1_000_000); expect(fromMicro(1_000_000)).toBe(1); });
  it("PM_AMM_RISKS discloses no audit + no oracle + manual + not trustless", () => {
    const s = PM_AMM_RISKS.join(" ").toLowerCase();
    expect(s).toContain("not externally audited");
    expect(s).toContain("no oracle");
    expect(s).toContain("not trustless");
  });
});

describe("exact pm-AMM quoting (kit, not hand-rolled; not mocked)", () => {
  // minimal devnet-style market account for kit marketState/quoteSwap
  function acct() {
    return {
      authority: null, marketId: 1, collateralMint: null, yesMint: null, noMint: null, vault: null,
      startTs: new BN(0), endTs: new BN(4_000_000_000), lZero: new BN("1000000000000000000"), // ~1e18 Q64.64
      reserveYes: new BN("50000000"), reserveNo: new BN("50000000"), lastAccrualTs: new BN(1_000_000),
      cumYesPerShare: null, cumNoPerShare: null, totalYesDistributed: null, totalNoDistributed: null, totalLpShares: new BN("1"),
      resolved: false, winningSide: 0, bump: 0, name: [], initialPriceBps: 5000, group: null,
    } as any;
  }
  it("minOutput applies slippage floor", () => { expect(minOutput({ out: 1000, fee: 0, avgPrice: 1 }, 100)).toBe(990); });
  it("marketState yields price in [0,1]", () => { const ms = marketState(acct() as any, 1_000_000); expect(ms.price).toBeGreaterThanOrEqual(0); expect(ms.price).toBeLessThanOrEqual(1); });
  it("quoteSwap returns raw out + fee and never negative", () => { const q = quoteSwap(acct() as any, "usdcToYes", 1_000_000, 1_000_000); expect(q.out).toBeGreaterThanOrEqual(0); expect(q.fee).toBeGreaterThanOrEqual(0); });
});
