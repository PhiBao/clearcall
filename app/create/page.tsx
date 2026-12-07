"use client";
import { useState } from "react";
import Link from "next/link";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient, explorerUrl } from "@/lib/pmamm";

export default function Create() {
  const s = useSigner();
  const [name, setName] = useState("");
  const [durationHrs, setDurationHrs] = useState("24");
  const [initialPrice, setInitialPrice] = useState("50");
  const [liquidity, setLiquidity] = useState("50");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ marketId: number; marketPda: string; signature: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [draftBusy, setDraftBusy] = useState(false);
  const [draftMsg, setDraftMsg] = useState<string | null>(null);
  async function draftWithAi() {
    setDraftMsg(null); setDraftBusy(true);
    try {
      const res = await fetch("/api/ai/draft", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: name.trim() || "a clear Solana price question resolving this week", kind: "market-question" }) });
      const json = await res.json().catch(() => null);
      const draft = typeof json?.draft === "string" ? json.draft.trim() : null;
      if (!res.ok || !draft) { setDraftMsg("AI drafting unavailable here; type the question manually — nothing is required."); return; }
      setName(draft.split("\n")[0].slice(0, 64));
      setDraftMsg("Draft applied. Edit to a checkable question before creating.");
    } catch { setDraftMsg("AI drafting unavailable; type manually."); }
    finally { setDraftBusy(false); }
  }
  async function create() {
    setErr(null); setRes(null);
    if (!s.anchorWallet) { setErr(s.mode === "wallet" ? "Select and connect a wallet in the header, or switch to Burner." : "A burner session is being prepared; retry in a moment."); return; }
    if (!name.trim() || name.length > 64) { setErr("Question required, 1–64 bytes."); return; }
    const dur = Math.max(300, Math.floor(parseFloat(durationHrs || "24") * 3600));
    const bps = Math.min(9900, Math.max(100, Math.round(parseFloat(initialPrice || "50") * 100)));
    const dep = parseFloat(liquidity || "0");
    setBusy(true);
    try {
      const out = await makeClient(s.connection, s.anchorWallet).send.createMarket({ name: name.trim(), durationSecs: dur, initialPriceBps: bps, depositUsdc: dep });
      setRes(out);
    } catch (e: any) {
      const m = e?.message ?? String(e);
      if (/insufficient|0x1/i.test(m)) setErr("Insufficient mUSDC for seed liquidity. Claim free devnet funds in the header, then retry.");
      else if (/6012|InvalidDuration/i.test(m)) setErr("Duration too short — minimum is 5 minutes (300s). Increase the duration.");
      else setErr(m.slice(0, 220));
    } finally { setBusy(false); }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Community creation · PREDICT pm-AMM</div>
          <h1 className="h1">Create a verifiable market</h1>
          <p className="lead">Ask a checkable question. You become the market resolver; the pm-AMM prices it and anyone can trade or fund it.</p>
        </div>
        <Link className="btn btn-outline" href="/crowd-fund">Crowd-fund it instead ↗</Link>
      </div>

      <div className="workspace">
        <div className="card">
          <div className="eyebrow">Step 01 · Market brief</div>
          <div className="field" style={{ marginTop: 14 }}>
            <label htmlFor="q"><span>Question</span><span className="field-hint num">{name.length}/64</span></label>
            <input id="q" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={64} placeholder="Will SOL close above $70 on Dec 31?" />
          </div>
          <div className="field">
            <label htmlFor="dur"><span>Duration</span><span className="field-hint">hours · min 5 minutes</span></label>
            <input id="dur" className="input num" inputMode="decimal" value={durationHrs} onChange={(e) => setDurationHrs(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="price"><span>Initial YES price</span><span className="field-hint num">{initialPrice}%</span></label>
            <input id="price" className="input num" inputMode="decimal" value={initialPrice} onChange={(e) => setInitialPrice(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="liq"><span>Seed liquidity</span><span className="field-hint">mUSDC · you provide it</span></label>
            <input id="liq" className="input num" inputMode="decimal" value={liquidity} onChange={(e) => setLiquidity(e.target.value)} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <button className="btn btn-outline btn-sm" disabled={draftBusy} onClick={draftWithAi}>{draftBusy ? "Drafting…" : "Draft with AI (optional)"}</button>
            {draftMsg && <span className="muted" style={{ fontSize: 12, marginLeft: 8 }}>{draftMsg}</span>}
          </div>
          <div className="quote-box" aria-live="polite">
            <div className="quote-row"><span className="q-label">Ends</span><span className="q-val num">{new Date(Date.now() + Math.max(300, Math.floor(parseFloat(durationHrs || "24") * 3600)) * 1000).toLocaleString()}</span></div>
            <div className="quote-row"><span className="q-label">Seed liquidity</span><span className="q-val num">{liquidity || "0"} mUSDC</span></div>
            <div className="quote-row"><span className="q-label">Starts at</span><span className="q-val num">{initialPrice || "50"}% YES</span></div>
          </div>
          <button className="btn btn-primary btn-lg" disabled={busy || !s.anchorWallet} onClick={create}>{busy ? "Creating on devnet…" : "Create market on pm-AMM"}</button>
          {err && <div className="notice error" role="alert">{err}</div>}
          {res && (
            <div className="notice success" style={{ marginTop: 14 }}>
              Market created. <Link href={`/market/${res.marketId}`}>Open market #{res.marketId} ↗</Link> · <a href={explorerUrl(res.signature)} target="_blank" rel="noreferrer">tx ↗</a>
              <div className="num muted" style={{ fontSize: 11, marginTop: 6 }}>{res.marketPda}</div>
            </div>
          )}
        </div>

        <div>
          <div className="card card-dark">
            <div className="eyebrow">Step 02 · Before you create</div>
            <ul className="quick-steps" style={{ marginTop: 10 }}>
              <li><span className="step-num num">01</span><span>Write an outcome anyone can verify later.</span></li>
              <li><span className="step-num num">02</span><span>Seed liquidity or use a <Link href="/crowd-fund" style={{ color: "var(--accent)" }}>commitment vault</Link>.</span></li>
              <li><span className="step-num num">03</span><span>Resolve after expiry with evidence + a dispute window.</span></li>
            </ul>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <div className="eyebrow">Honest limits</div>
            <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>pm-AMM is open-source but <strong>not audited</strong>; it has <strong>no oracle</strong> and manual authority resolution. Clearcall adds evidence + optional verifiable adapter + dispute disclosure, not trustless settlement. Devnet test funds only.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
