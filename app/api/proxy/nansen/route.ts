import { NextResponse } from "next/server";
export const runtime = "nodejs";
// read-only Nansen proxy for on-chain proof/traction; key server-only; not core; honest.
export async function POST(req: Request) {
  const key = process.env.NANSEN_API_KEY;
  if (!key) return NextResponse.json({ ok: false, error: "NANSEN_API_KEY not configured" }, { status: 503 });
  try {
    const body = await req.json().catch(() => ({}));
    const res = await fetch("https://api.nansen.ai/api/v1/token-screener", { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ chains: ["solana"], ...body }) });
    const data = await res.json();
    return NextResponse.json({ ok: res.ok, source: "nansen", readOnly: true, data });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e?.message ?? String(e) }, { status: 503 }); }
}
