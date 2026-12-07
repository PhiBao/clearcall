"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { detectProviders, providerLabel, WALLET_INSTALL_URLS, type WalletKind } from "@/lib/solana/directWallet";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useSigner } from "@/lib/solana/useSigner";
import { shortAddr } from "@/lib/solana";
import { DEVNET_USDC_MINT, MAINNET_USDC_MINT } from "@/lib/pmamm";

const TABS = [
  { href: "/", label: "Markets" },
  { href: "/create", label: "Create" },
  { href: "/crowd-fund", label: "Crowd-fund" },
  { href: "/resolve", label: "Resolution" },
  { href: "/proof", label: "Proof" },
  { href: "/track-record", label: "Track record" },
];

const FAUCET_AT_KEY = "clearcall.faucetAt.v1";
const FAUCET_COOLDOWN_MS = 55 * 60 * 1000;

function Mark() {
  return (<svg width="30" height="30" viewBox="0 0 34 34" fill="none" aria-hidden="true">
    <circle cx="17" cy="17" r="15.5" stroke="#666666" strokeWidth="1.5"/>
    <path d="M11 11.5L22.5 11.5L11.5 22.5L23 22.5" stroke="#090909" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>);
}

function SessionBar({ onAction, toast = true }: { onAction?: () => void; toast?: boolean }) {
  const s = useSigner();
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [detected, setDetected] = useState<Record<WalletKind, boolean>>({ phantom: false, solflare: false });
  useEffect(() => {
    if (!walletMenuOpen) return;
    const found = detectProviders();
    setDetected({ phantom: Boolean(found.phantom), solflare: Boolean(found.solflare) });
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".wallet-menu-wrap")) setWalletMenuOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setWalletMenuOpen(false); };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", esc); };
  }, [walletMenuOpen]);

  async function doConnect(kind: WalletKind) {
    setWalletMenuOpen(false);
    try {
      await s.connectKind(kind);
      setFaucetMsg(`${providerLabel(kind)} connected.`);
      onAction?.();
    } catch (e: any) {
      const m = e?.message ?? String(e);
      setFaucetMsg(/reject|4001|cancel/i.test(m) ? `Connection cancelled in ${providerLabel(kind)}.` : m.slice(0, 160));
    }
  }
  const [sol, setSol] = useState<number | null>(null);
  const [usdc, setUsdc] = useState<string | null>(null);
  const [faucetMsg, setFaucetMsg] = useState<string | null>(null);
  const [funding, setFunding] = useState(false);
  const autoTried = useRef<string | null>(null);

  const loadBalances = useCallback(async () => {
    if (!s.pubkey) return;
    try {
      const lamports = await s.connection.getBalance(s.pubkey);
      setSol(lamports / 1e9);
      try {
        const mint = s.isDevnet ? DEVNET_USDC_MINT : MAINNET_USDC_MINT;
        const ata = getAssociatedTokenAddressSync(mint, s.pubkey);
        const b = await s.connection.getTokenAccountBalance(ata);
        setUsdc(b.value.uiAmountString ?? "0");
      } catch { setUsdc("0"); }
    } catch { /* balances advisory in header */ }
  }, [s.pubkey, s.connection, s.isDevnet]);

  useEffect(() => { loadBalances(); }, [loadBalances, s.mode]);

  const fund = useCallback(async (announce: boolean) => {
    if (!s.pubkey) return;
    const addr = s.pubkey.toBase58();
    const minSol = s.isDemoBurner ? 0.05 : 0.02;
    const minUsdc = s.isDemoBurner ? 50 : 10;
    // Balance-aware init check: prepared wallet needs no claim while funded.
    if (sol !== null && usdc !== null && sol >= minSol && Number(usdc) >= minUsdc) {
      if (announce) setFaucetMsg(`Already funded: ${sol.toFixed(2)} SOL · ${usdc} ${s.isDevnet ? "mUSDC" : "USDC"}. No claim needed.`);
      return;
    }
    setFunding(true);
    try {
      // 1) Silent faucet first (PREDICT devnet faucet, role=player drips SOL + mUSDC).
      const r = await s.fundBurner();
      if (r.ok) {
        try { window.localStorage.setItem(FAUCET_AT_KEY, String(Date.now())); } catch { /* ignore */ }
        if (announce) setFaucetMsg("Test funds claimed from faucet. Balances updating…");
        setTimeout(loadBalances, 3000);
        return;
      }
      // 2) Demo drip fallback (devnet builder wallet tops up this burner).
      try {
        const res = await fetch("/api/drip", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ address: addr }) });
        const j = await res.json().catch(() => null);
        if (res.ok && j?.ok) {
          if (announce) setFaucetMsg(j.alreadyFunded ? "Demo burner already funded. No top-up needed." : "Demo burner topped up (devnet SOL + mUSDC). Balances updating…");
          loadBalances();
          setTimeout(loadBalances, 3000);
          return;
        }
      } catch { /* fall through to message */ }
      if (announce) {
        setFaucetMsg(r.status === 429
          ? "Faucet is rate-limited right now and the demo drip is busy. Your wallet is saved — retry in a few minutes, or connect your own devnet wallet."
          : "Funding unavailable right now. Your wallet is saved; retry shortly or connect your own devnet wallet.");
      }
    } catch {
      if (announce) setFaucetMsg("Funding request failed (network). Try again shortly.");
    } finally { setFunding(false); }
  }, [s, sol, usdc, loadBalances]);

  // Auto-fund a brand-new or empty local signer once (balance-checked, cooldown-guarded).
  useEffect(() => {
    if (!s.pubkey || s.mode === "wallet") return;
    const key = s.pubkey.toBase58();
    if (autoTried.current === key) return;
    if (sol === null || usdc === null) return; // wait for both balances before deciding to fund
    autoTried.current = key;
    const minSol = s.isDemoBurner ? 0.05 : 0.02;
    const minUsdc = s.isDemoBurner ? 50 : 10;
    if (sol < minSol || Number(usdc ?? "0") < minUsdc) fund(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.pubkey, sol, usdc]);

  useEffect(() => {
    if (!faucetMsg) return;
    const id = window.setTimeout(() => setFaucetMsg(null), 8000);
    return () => window.clearTimeout(id);
  }, [faucetMsg]);

  const modeLabel = s.mode === "wallet" ? "wallet" : s.isDevWallet ? "dev wallet (local)" : s.isDemoBurner ? "demo wallet · pre-funded devnet (shared)" : "burner · test-only";

  return (
    <div className="session-bar">
      <div className="burner-pill" title={`${modeLabel} · ${s.pubkey?.toBase58() ?? "preparing"}`}>
        <span className="burner-dot" />
        <span className="num">{s.pubkey ? shortAddr(s.pubkey.toBase58(), 4) : "preparing…"}</span>
        <span className="num muted">{sol === null ? "— SOL" : `${sol.toFixed(2)} SOL`}</span>
      </div>
      <div className="wallet-menu-wrap" style={{ position: "relative" }}>
        <button className="btn btn-outline btn-sm session-connect" style={{ minWidth: 112, height: 32 }} aria-haspopup="menu" aria-expanded={walletMenuOpen} onClick={() => setWalletMenuOpen((v) => !v)}>
          {s.wallet.connected && s.wallet.publicKey ? shortAddr(s.wallet.publicKey.toBase58(), 4) : "Connect wallet"}
        </button>
        {walletMenuOpen && (
          <div className="wallet-menu" role="menu" aria-label="Connect wallet">
            {(["phantom", "solflare"] as WalletKind[]).map((kind) => (
              <div key={kind} className="wallet-menu-row">
                {detected[kind] ? (
                  <button className="btn btn-outline btn-sm wallet-menu-btn" onClick={() => doConnect(kind)}>Connect {providerLabel(kind)}</button>
                ) : (
                  <a className="btn btn-outline btn-sm wallet-menu-btn" href={WALLET_INSTALL_URLS[kind]} target="_blank" rel="noreferrer">Install {providerLabel(kind)} ↗</a>
                )}
                <span className="muted" style={{ fontSize: 11 }}>{detected[kind] ? "detected" : "not detected"}</span>
              </div>
            ))}
            {s.wallet.connected && (
              <button className="btn btn-outline btn-sm wallet-menu-btn" onClick={async () => { await s.disconnectWallet(); setWalletMenuOpen(false); onAction?.(); }}>Disconnect wallet</button>
            )}
            <p className="muted" style={{ fontSize: 11, margin: "6px 2px 0" }}>No wallet? The demo burner stays active — connect only if you want your own wallet.</p>
          </div>
        )}
      </div>
      <button className={`btn btn-sm ${s.mode !== "wallet" ? "btn-teal" : "btn-outline"}`} title={s.isDevWallet ? "Imported dev wallet in this browser (default signer)" : "Prepared demo wallet (same pre-funded wallet for every visitor; devnet only)"} onClick={() => { s.useLocal(); onAction?.(); }}>
        {s.isDevWallet ? "Dev wallet" : s.isDemoBurner ? "Demo wallet" : "Burner"}
      </button>
      {s.isDevnet && <button className="btn btn-outline btn-sm" disabled={funding} onClick={() => fund(true)}>{funding ? "Claiming…" : "+ Test USDC/SOL"}</button>}
      {!toast && faucetMsg && <span className="muted faucet-msg" style={{ fontSize: 11 }}>{faucetMsg}</span>}
      {toast && faucetMsg && <div className="faucet-toast" role="status">{faucetMsg}</div>}
    </div>
  );
}

function MiniSession() {
  const s = useSigner();
  return (
    <div className="mini-session" aria-label={`Current session: ${s.mode}`} title={`${s.mode} · ${s.pubkey?.toBase58() ?? ""}`}>
      <span className="burner-dot" />
      <span className="num">{s.pubkey ? shortAddr(s.pubkey.toBase58(), 4) : "…"}</span>
    </div>
  );
}

export function AppChrome() {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [path]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  const active = (t: { href: string; match?: string }) => t.match ? path?.startsWith(t.match) : path === t.href;

  return (<>
    <div className="accent-bar" aria-hidden="true" />
    <header className="app-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Clearcall home"><Mark /><span className="brand-wordmark">Clearcall</span><span className="env-tag">Devnet</span></Link>
        <nav className="nav-tabs" aria-label="Primary">
          {TABS.map((t, i) => <Link key={`${t.label}-${i}`} href={t.href} className={`nav-tab ${active(t) ? "active" : ""}`}>{t.label}</Link>)}
        </nav>
        <SessionBar />
        <div className="mobile-controls">
          <MiniSession />
          <button
            className="menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className={`menu-glyph ${menuOpen ? "open" : ""}`} aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-panel" role="dialog" aria-label="Navigation and session">
          <nav className="mobile-nav" aria-label="Mobile primary">
            {TABS.map((t, i) => (
              <Link key={`${t.label}-${i}`} href={t.href} className={`mobile-nav-link ${active(t) ? "active" : ""}`} onClick={() => setMenuOpen(false)}>{t.label}</Link>
            ))}
          </nav>
          <SessionBar toast={false} onAction={() => setMenuOpen(false)} />
          <p className="mobile-note">Devnet · test funds only · no real funds.</p>
        </div>
      )}
    </header>
  </>);
}
