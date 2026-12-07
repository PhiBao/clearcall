"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useSigner } from "@/lib/solana/useSigner";
import { DEVNET_USDC_MINT, MAINNET_USDC_MINT, explorerUrl } from "@/lib/pmamm";
import { shortAddr } from "@/lib/solana";
import { DevWalletCard } from "@/components/DevWalletCard";

interface SigRow { sig: string; slot: number; time: number | null; err: boolean }

export default function TrackRecord() {
  const s = useSigner();
  const [solBal, setSolBal] = useState<string | null>(null);
  const [usdcBal, setUsdcBal] = useState<string | null>(null);
  const [sigs, setSigs] = useState<SigRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!s.pubkey) { setLoading(false); return; }
    setLoading(true); setErr(null);
    try {
      const conn = s.connection;
      const [lamports, sigList] = await Promise.all([
        conn.getBalance(s.pubkey),
        conn.getSignaturesForAddress(s.pubkey, { limit: 25 }),
      ]);
      setSolBal((lamports / 1e9).toFixed(4));
      setSigs(sigList.map((x) => ({ sig: x.signature, slot: x.slot, time: x.blockTime ?? null, err: !!x.err })));
      const mint = s.isDevnet ? DEVNET_USDC_MINT : MAINNET_USDC_MINT;
      try {
        const ata = getAssociatedTokenAddressSync(mint, s.pubkey);
        const b = await conn.getTokenAccountBalance(ata);
        setUsdcBal(b.value.uiAmountString ?? "0");
      } catch { setUsdcBal("0"); }
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally { setLoading(false); }
  }, [s.pubkey, s.connection, s.isDevnet]);

  useEffect(() => { load(); }, [load]);

  return (
    <section>
      <div className="page-header">
        <div>
          <div className="eyebrow">Proof &amp; accuracy · this session</div>
          <h1 className="h1">Track record</h1>
          <p className="lead">Your real activity for this signer: balances and recent signatures, read live from Solana. Accuracy is only claimable from resolved positions — we never invent scores.</p>
        </div>
        <button className="btn btn-outline" onClick={load} disabled={loading}>{loading ? "Refreshing…" : "Refresh"}</button>
      </div>

      <div className="stat-strip">
        <div className="stat-cell"><div className="stat-label">Signer</div><div className="stat-value num" style={{ fontSize: 16, paddingTop: 6 }}>{s.pubkey ? shortAddr(s.pubkey.toBase58(), 6) : "—"}</div><div className="muted" style={{ fontSize: 11 }}>{s.mode === "wallet" ? "wallet" : s.isDevWallet ? "dev wallet · local" : s.isDemoBurner ? "demo wallet · pre-funded" : "burner · test-only"}</div></div>
        <div className="stat-cell"><div className="stat-label">SOL balance</div><div className="stat-value num">{solBal ?? "—"}</div></div>
        <div className="stat-cell"><div className="stat-label">{s.isDevnet ? "mUSDC balance" : "USDC balance"}</div><div className="stat-value num">{usdcBal ?? "—"}</div></div>
        <div className="stat-cell"><div className="stat-label">Recent signatures</div><div className="stat-value num">{sigs.length}</div></div>
      </div>

      <div style={{ display: "grid", gap: 16 }}>
        <DevWalletCard />
        {err && <div className="notice error" style={{ marginTop: 0 }}>Could not read activity: {err.slice(0, 160)}. Nothing is fabricated as a substitute.</div>}
        {loading && sigs.length === 0 && (
          <div className="card" aria-busy="true">
            <div className="eyebrow">Reading your on-chain activity…</div>
            <div className="skeleton-line" style={{ width: "70%" }} />
            <div className="skeleton-line" style={{ width: "45%", marginBottom: 0 }} />
          </div>
        )}
        {!loading && !err && sigs.length === 0 && (
          <div className="card">
            <div className="h3">No recent activity for this signer yet</div>
            <p className="muted" style={{ marginTop: 6 }}>The demo wallet is pre-funded in the header — make one devnet trade and signatures will appear here with explorer links.</p>
            <Link className="btn btn-primary btn-sm" href="/" style={{ marginTop: 12 }}>Browse markets ↗</Link>
          </div>
        )}
      </div>
      {sigs.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="eyebrow">Recent signatures (this signer)</div>
          <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
            {sigs.map((t) => (
              <div key={t.sig} className="num" style={{ fontSize: 12, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <a href={explorerUrl(t.sig)} target="_blank" rel="noreferrer">{shortAddr(t.sig, 8)} ↗</a>
                <span className="muted">slot {t.slot}{t.time ? ` · ${new Date(t.time * 1000).toLocaleString()}` : ""}{t.err ? " · errored" : ""}</span>
              </div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 11, marginTop: 10 }}>Accuracy/LP retention requires resolved-market positions and claims on the market page. This list is activity evidence, not a score.</p>
        </div>
      )}
    </section>
  );
}
