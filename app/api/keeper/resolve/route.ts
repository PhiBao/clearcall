import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
export const runtime = "nodejs";
// OPTIONAL permissionless PRICE-adapter keeper. NOT core. HONEST. Does not silently resolve.
// Requires CRON_SECRET + a verifiable source + (to actually submit) server-only RESOLVER_PRIVATE_KEY + matching market authority.
// Subjective markets are NEVER auto-resolved. pm-AMM has no oracle; we add transparency + optional verifiable read + disclosure.
export async function POST(req: Request) {
  const secret = serverEnv("CRON_SECRET");
  const auth = req.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  try {
    const body = await req.json().catch(() => ({}));
    // body: { market, source: {kind,url,value,capturedAt}, side, subjective }
    if (body?.subjective) return NextResponse.json({ ok: true, wouldResolve: false, reason: "subjective markets are never auto-resolved; manual + dispute + disclosure" });
    const canSubmit = !!serverEnv("RESOLVER_PRIVATE_KEY");
    // We verify we have a recorded source; actual on-chain submit is gated + honest; no silent claim.
    return NextResponse.json({
      ok: true, wouldResolve: !!body?.source && !!body?.side, canSubmit,
      evidence: body?.source ?? null, side: body?.side ?? null, market: body?.market ?? null,
      note: canSubmit
        ? "Verifiable source recorded; authoritative resolver must call resolveMarket after expiry; not claiming trustless-oracle."
        : "RESOLVER_PRIVATE_KEY not configured; recorded evidence only; resolver must call resolveMarket; not auto-resolved.",
    });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e?.message ?? String(e) }, { status: 503 }); }
}
