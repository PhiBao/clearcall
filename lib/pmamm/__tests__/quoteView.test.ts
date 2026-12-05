import { describe, it, expect } from "vitest";
import { quoteView } from "@/lib/pmamm/quoteView";

describe("quote display does not mislead", () => {
  it("buy YES at 13.8c: avg is mUSDC per share, impact small, not inverted", () => {
    const q = { outRaw: 7_094_800, feeRaw: 20_000, minOutRaw: 7_023_852 };
    const v = quoteView(q, "usdcToYes", 1_000_000, 0.138);
    expect(v.avg).toBeGreaterThan(0.1);
    expect(v.avg).toBeLessThan(0.2);
    expect(v.impact).toBeGreaterThan(0);
    expect(v.impact).toBeLessThan(10);
  });
  it("sell YES: avg is USDC received per token", () => {
    const q = { outRaw: 900_000, feeRaw: 0, minOutRaw: 891_000 };
    const v = quoteView(q, "yesToUsdc", 1_000_000, 0.9);
    expect(v.avg).toBeCloseTo(0.9, 2);
    expect(v.impact).toBeLessThan(10);
  });
});
