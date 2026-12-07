"use client";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";
import { PublicKey } from "@solana/web3.js";
import { useSigner } from "@/lib/solana/useSigner";
import { makeClient, explorerUrl } from "@/lib/pmamm";
import { PM_AMM_RESOLUTION_HONESTY } from "@/lib/resolution";
import { AgentEvidence } from "@/components/AgentEvidence";
import { listResolutionRecords, saveResolutionRecord, type SavedResolution } from "@/lib/resolution/store";
import { useEffect } from "react";

function Inner() {
  const sp = useSearchParams();
  const [market, setMarket] = useState(sp.get("market") ?? "");
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [evidence, setEvidence] = useState("");
  const [busy, setBusy] = useState(false);
  const [tx, setTx] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [records, setRecords] = useState<SavedResolution[]>([]);
  const [strike, setStrike] = useState("70");
  const [priceInfo, setPriceInfo] = useState<string | null>(null);
  const [priceBusy, setPriceBusy] = useState(false);
  useEffect(() => { setRecords(listResolutionRecords()); }, []);
  // Persist evidence draft per market so a refresh does not lose work.
  useEffect(() => {
    try {
      const key = `clearcall.evidenceDraft:${market.trim() || "new"}`;
      const saved = window.localStorage.getItem(key);
      if (saved && saved !== evidence) setEvidence(saved);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    } catch { /* storage unavailable */ }
  }, [market]);
  useEffect(() => {
    try { window.localStorage.setItem(`clearcall.evidenceDraft:${market.trim() || "new"}`, evidence); } catch { /* ignore */ }
  }, [evidence, market]);
  const s = useSigner();

  async function resolve() {
    setErr(null); setTx(null);
    if (!s.anchorWallet) { setErr("Use the burner or connect the market-authority wallet in the header."); return; }
    if (!market.trim()) { setErr("Market PDA required."); return; }
    try { new PublicKey(market.trim()); } catch { setErr("That is not a valid Solana address. Paste the full market PDA from the market page."); return; }
    setBusy(true);
    try {
      const sig = await makeClient(s.connection, s.anchorWallet).send.resolveMarket(new PublicKey(market.trim()), side);
      setTx(sig);
      const rec: SavedResolution = { market: market.trim(), side, evidence: evidence.trim(), tx: sig, resolver: s.pubkey?.toBase58() ?? "unknown", at: Date.now() };
      setRecords(saveResolutionRecord(rec));
    } catch (e: any) {
      const m = e?.message ?? String(e);
      if (/authority|ConstraintAddress/i.test(m)) setErr("Not the market authority — only the resolver can call resolveMarket.");
      else if (/end|expiry|notended/i.test(m)) setErr("Market has not ended yet; resolve after its end time.");
      else setErr(m.slice(0, 220));
    } finally { setBusy(false); }
  }

  async function checkPrice() {
    setPriceBusy(true); setPriceInfo(null);
    try {
      const res = await fetch("/api/proxy/coingecko?ids=solana&vs_currencies=usd", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      const usd = json?.data?.solana?.usd;
      if (!res.ok || typeof usd !== "number") { setPriceInfo("Live CoinGecko read unavailable here (server key/proxy). Enter the observed price manually below — evidence stays manual + disclosed."); return; }
      const k = parseFloat(strike || "0");
      const suggestion = usd >= k ? "YES (>= strike)" : "NO (< strike)";
      const line = `CoinGecko SOL $${usd} at ${new Date().toISOString()} vs strike $${k} => ${suggestion} (suggestion only; verify source before resolving)`;
      setPriceInfo(line);
      setEvidence((e) => (e ? e + "\n" + line : line));
    } catch { setPriceInfo("Price read failed; manual evidence only."); }
    finally { setPriceBusy(false); }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Verifiable settlement · public evidence</div>
          <h1 className="h1">Resolution &amp; evidence</h1>
          <p className="lead">On-chain truth is <code className="num">winningSide</code> plus the resolve transaction. Clearcall adds transparent evidence, a named resolver and a dispute window.</p>
        </div>
        <Link className="btn btn-outline" href="/proof">Proof &amp; limits ↗</Link>
      </div>

      <div className="workspace">
        <div>
          <div className="card">
            <div className="eyebrow">Authority action</div>
            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="mkt"><span>Market PDA</span><span className="field-hint">on-chain address</span></label>
              <input id="mkt" className="input num" value={market} onChange={(e) => setMarket(e.target.value)} placeholder="market address" />
            </div>
            <div className="side-toggle">
              <button className={`side-btn ${side === "yes" ? "active-yes" : ""}`} onClick={() => setSide("yes")}><span className="side-label yes-text">Resolve YES</span><span className="side-price num">winningSide = 1</span></button>
              <button className={`side-btn ${side === "no" ? "active-no" : ""}`} onClick={() => setSide("no")}><span className="side-label no-text">Resolve NO</span><span className="side-price num">winningSide = 2</span></button>
            </div>
            <div className="field">
              <label htmlFor="ev"><span>Evidence</span><span className="field-hint">links / tx / oracle read / note</span></label>
              <textarea id="ev" className="input" style={{ minHeight: 92 }} value={evidence} onChange={(e) => setEvidence(e.target.value)} placeholder="Source URL, on-chain tx, oracle value…" />
            </div>
            <div className="quote-box">
              <div className="eyebrow">Price check (optional, advisory)</div>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <input className="input num" style={{ flex: "1 1 160px" }} inputMode="decimal" value={strike} onChange={(e) => setStrike(e.target.value)} aria-label="Strike price in USD" placeholder="Strike USD" />
                <button className="btn btn-outline btn-sm" disabled={priceBusy} onClick={checkPrice}>{priceBusy ? "Reading…" : "Check SOL price"}</button>
              </div>
              {priceInfo && <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>{priceInfo}</p>}
              <p className="muted" style={{ fontSize: 11, marginTop: 6 }}>Appends a timestamped read to evidence. It never auto-resolves; the authority still calls resolveMarket.</p>
            </div>
            <button className="btn btn-primary btn-lg" disabled={busy || !s.anchorWallet} onClick={resolve}>{busy ? "Resolving…" : "Resolve market (authority)"}</button>
            {err && <div className="notice error" role="alert">{err}</div>}
            {tx && <div className="notice success">Resolved and saved in this browser. <a href={explorerUrl(tx)} target="_blank" rel="noreferrer">View tx ↗</a> <span className="num">{tx.slice(0, 8)}…</span></div>}
            {records.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div className="eyebrow">Saved resolution records (this browser)</div>
                <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                  {records.slice(0, 5).map((r) => (
                    <div key={r.tx} style={{ fontSize: 12, borderTop: "1px solid var(--line)", paddingTop: 8 }}>
                      <span className="num">{r.market.slice(0, 6)}…{r.market.slice(-4)}</span> · {r.side.toUpperCase()} · <a href={explorerUrl(r.tx)} target="_blank" rel="noreferrer">tx ↗</a>
                      <div className="muted" style={{ marginTop: 2 }}>{new Date(r.at).toLocaleString()} · resolver <span className="num">{r.resolver.slice(0, 6)}…</span></div>
                      {r.evidence && <div className="muted" style={{ marginTop: 2, whiteSpace: "pre-wrap" }}>{r.evidence.slice(0, 240)}</div>}
                    </div>
                  ))}
                </div>
                <p className="muted" style={{ fontSize: 11, marginTop: 6 }}>Stored locally for transparency in this browser; on-chain winningSide + tx remain the source of truth.</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card card-dark">
            <div className="eyebrow">What settlement means</div>
            <div className="h3" style={{ marginTop: 8, color: "#fff" }}>1 winning token = 1 USDC</div>
            <p style={{ fontSize: 13, color: "var(--ink-on-dark-muted)", marginTop: 8 }}>No settlement fee. YES + NO always redeem 1:1. Anyone can check the outcome against the recorded evidence.</p>
            <ul className="quick-steps" style={{ marginTop: 12 }}>
              <li><span className="step-num num">01</span><span>Market expires.</span></li>
              <li><span className="step-num num">02</span><span>Authority records evidence + resolves.</span></li>
              <li><span className="step-num num">03</span><span>Dispute window; claim winnings.</span></li>
            </ul>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <div className="eyebrow">Honest limits</div>
            <ul className="muted" style={{ fontSize: 13, paddingLeft: 16, marginTop: 8 }}>
              {PM_AMM_RESOLUTION_HONESTY.map((h, i) => <li key={i} style={{ marginBottom: 6 }}>{h}</li>)}
            </ul>
          </div>
        </div>
      </div>
      <AgentEvidence defaultMarket={sp.get("market") ?? ""} />
    </section>
  );
}

export default function Resolve() { return <Suspense fallback={<div className="card"><div className="skeleton-line" /></div>}><Inner /></Suspense>; }
