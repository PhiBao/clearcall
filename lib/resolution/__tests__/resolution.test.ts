import { describe, it, expect } from "vitest";
import { winningSideLabel, PM_AMM_RESOLUTION_HONESTY } from "@/lib/resolution";

describe("resolution honesty", () => {
  it("winningSide mapping", () => { expect(winningSideLabel(0)).toBe("unresolved"); expect(winningSideLabel(1)).toBe("YES"); expect(winningSideLabel(2)).toBe("NO"); });
  it("does not claim trustless oracle; pm-AMM manual; clearcall adds transparency", () => {
    const s = PM_AMM_RESOLUTION_HONESTY.join(" ").toLowerCase();
    expect(s).toContain("no oracle");
    expect(s).toContain("administrative");
    expect(s).not.toContain("trustless-oracle;"); // never asserts trustless
    expect(s).toContain("does not make pm-amm trustless-oracle");
  });
});
