import type { SwapDirection } from "@pm-amm/sdk";

/** Display-only view of a pm-AMM quote. Chain quote is truth; this only avoids misleading labels. */
export function quoteView(
  q: { outRaw: number; feeRaw: number; minOutRaw: number },
  direction: SwapDirection,
  amountInRaw: number,
  yesPrice: number,
) {
  const isBuy = direction === "usdcToYes" || direction === "usdcToNo";
  const expectedPrice = direction === "usdcToYes" || direction === "yesToUsdc" ? yesPrice : 1 - yesPrice;
  const avg = isBuy
    ? (q.outRaw > 0 ? amountInRaw / q.outRaw : expectedPrice)
    : (amountInRaw > 0 ? q.outRaw / amountInRaw : expectedPrice);
  const impact = expectedPrice > 0 ? Math.abs((avg / expectedPrice - 1) * 100) : 0;
  return { avg, impact };
}
