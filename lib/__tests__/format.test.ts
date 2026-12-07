import { describe, it, expect } from "vitest";
import { remainingLabel, isPastEnd } from "@/lib/format";

describe("remainingLabel", () => {
  const now = 1_700_000_000;
  it("sub-hour shows minutes, never 0h", () => {
    expect(remainingLabel(now + 45 * 60, now)).toBe("45m left");
    expect(remainingLabel(now + 59, now)).toBe("59s left");
    expect(remainingLabel(now + 3599, now)).toBe("59m left");
  });
  it("hours and days", () => {
    expect(remainingLabel(now + 3661, now)).toBe("1h 1m left");
    expect(remainingLabel(now + 90061, now)).toBe("1d 1h left");
  });
  it("past end is expired", () => {
    expect(remainingLabel(now - 5, now)).toBe("expired");
    expect(isPastEnd(now - 5, now)).toBe(true);
    expect(isPastEnd(now + 5, now)).toBe(false);
  });
});
