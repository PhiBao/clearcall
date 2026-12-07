import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
export const runtime = "nodejs";
// read-only, server-proxied, key never reaches client. Not core trust.
export async function GET(req: Request) {
  const key = serverEnv("COINGECKO_API_KEY");
  if (!key) return NextResponse.json({ ok: false, error: "COINGECKO_API_KEY not configured" }, { status: 503 });
  const { searchParams } = new URL(req.url);
  const ids = searchParams.get("ids") ?? "solana";
  const vs = searchParams.get("vs_currencies") ?? "usd";
  try {
    const res = await fetch(`https://pro-api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=${encodeURIComponent(vs)}`, { headers: { "x-cg-pro-api-key": key }, cache: "no-store" });
    const data = await res.json();
    return NextResponse.json({ ok: res.ok, source: "coingecko", readOnly: true, data });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e?.message ?? String(e) }, { status: 503 }); }
}
