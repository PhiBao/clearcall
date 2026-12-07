import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
export const runtime = "nodejs";
// OPTIONAL NEAR-AI drafting. NOT core. Never silently resolves. Key server-only. Works without it.
export async function POST(req: Request) {
  const key = serverEnv("NEAR_AI_API_KEY");
  if (!key) return NextResponse.json({ ok: false, error: "NEAR_AI_API_KEY not configured; app works without AI" }, { status: 503 });
  try {
    const { text, kind = "market-question" } = await req.json().catch(() => ({}));
    const res = await fetch("https://cloud-api.near.ai/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "z-ai/glm-5.2", messages: [{ role: "system", content: `You draft a clear, verifiable prediction-market ${kind}. Do NOT resolve anything. Keep it short + checkable.` }, { role: "user", content: String(text ?? "").slice(0, 2000) }], temperature: 0.3 }),
    });
    const data = await res.json();
    return NextResponse.json({ ok: res.ok, source: "near-ai", note: "DRAFT ONLY; not resolution; verify; clearly labeled", draft: data?.choices?.[0]?.message?.content ?? null, raw: undefined });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e?.message ?? String(e) }, { status: 503 }); }
}
