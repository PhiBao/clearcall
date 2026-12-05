"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useSigner } from "@/lib/solana/useSigner";
import { shortAddr } from "@/lib/solana";

const TABS = [
  { href: "/", label: "Markets" },
  { href: "/", label: "Trade", match: "/market" },
  { href: "/create", label: "Create" },
  { href: "/crowd-fund", label: "Crowd-fund" },
  { href: "/resolve", label: "Resolution" },
  { href: "/proof", label: "Proof" },
  { href: "/track-record", label: "Track record" },
];

function Mark() {
  return (<svg width="30" height="30" viewBox="0 0 34 34" fill="none" aria-hidden="true">
    <circle cx="17" cy="17" r="15.5" stroke="#666666" strokeWidth="1.5"/>
    <path d="M11 11.5L22.5 11.5L11.5 22.5L23 22.5" stroke="#090909" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>);
}

function SessionBar() {
  const s = useSigner();
  const { setVisible } = useWalletModal();
  const [sol, setSol] = useState<number | null>(null);
  const [faucetMsg, setFaucetMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!s.pubkey) return;
    s.connection.getBalance(s.pubkey).then((lamports) => { if (!cancelled) setSol(lamports / 1e9); }).catch(() => { if (!cancelled) setSol(null); });
    return () => { cancelled = true; };
  }, [s.pubkey, s.connection, s.mode]);

  async function fund() {
    setFaucetMsg(null);
    const r = await s.fundBurner();
    setFaucetMsg(r.ok ? "Test funds claimed. Refresh in a moment." : r.status === 429 ? "Faucet limit: 1 per wallet per hour." : "Faucet unavailable; nothing fake. Try later.");
  }

  return (
    <div className="session-bar">
      <div className="burner-pill" title={s.mode === "burner" ? "Instant test-only burner session — no wallet required" : "Connected wallet"}>
        <span className="burner-dot" />
        <span className="num">{s.pubkey ? shortAddr(s.pubkey.toBase58(), 4) : "no session"}</span>
        <span className="num muted">{sol === null ? "—" : `${sol.toFixed(2)} SOL`}</span>
      </div>
      {/* Stable control: never swap DOM on click. Modal opens via provider; width fixed so header cannot reflow. */}
      <button
        className="btn btn-outline btn-sm"
        style={{ minWidth: 112, height: 32 }}
        onClick={() => { s.chooseWallet(); setVisible(true); }}
      >
        {s.wallet.connected && s.wallet.publicKey ? shortAddr(s.wallet.publicKey.toBase58(), 4) : "Connect wallet"}
      </button>
      <button className={`btn btn-sm ${s.mode === "burner" ? "btn-teal" : "btn-outline"}`} onClick={s.useBurner}>Burner</button>
      {s.isDevnet && <button className="btn btn-outline btn-sm" onClick={fund}>+ Test USDC/SOL</button>}
      {faucetMsg && <span className="muted" style={{ fontSize: 11 }}>{faucetMsg}</span>}
    </div>
  );
}

export function AppChrome() {
  const path = usePathname();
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
      </div>
    </header>
  </>);
}
