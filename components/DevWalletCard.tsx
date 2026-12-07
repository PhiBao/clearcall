"use client";
import { useState } from "react";
import { useSigner } from "@/lib/solana/useSigner";
import { importDevWallet, clearDevWallet, shortAddr } from "@/lib/solana";

/**
 * Import a devnet key locally. The key is stored ONLY in this browser's
 * localStorage and used as the default signer here. It is never sent to any
 * server and never shipped in the bundle. The same keypair may also hold
 * mainnet funds — only import keys you are comfortable using in this browser.
 */
export function DevWalletCard() {
  const s = useSigner();
  const [input, setInput] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  function doImport() {
    setErr(null); setMsg(null);
    try {
      const kp = importDevWallet(input);
      setInput("");
      s.refreshDevWallet();
      setMsg(`Dev wallet active: ${shortAddr(kp.publicKey.toBase58(), 6)} — now the default signer in this browser.`);
    } catch (e: any) {
      setErr(e?.message === "not valid base58" ? "That does not look like a base58 secret key (64 bytes). Paste the full key." : (e?.message ?? "Could not import that key.").slice(0, 160));
    }
  }
  function doClear() {
    clearDevWallet();
    s.refreshDevWallet();
    setMsg("Dev wallet removed from this browser. Back to the demo wallet.");
    setErr(null);
  }

  return (
    <div className="card">
      <div className="eyebrow">Default signer in this browser</div>
      <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
        Current: <span className="num">{s.pubkey ? shortAddr(s.pubkey.toBase58(), 6) : "preparing…"}</span> ·{" "}
        {s.mode === "wallet" ? "connected wallet" : s.isDevWallet ? "imported dev wallet (pre-funded, reused every visit)" : s.isDemoBurner ? "injected demo wallet — one pre-funded devnet wallet prepared for every visitor, auto-refilled when low" : "persistent wallet in this browser (same wallet every visit; auto-funded once)"}.
      </p>
      <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>
        To sign with your own pre-funded dev wallet instead of the shared demo wallet, paste its base58 secret key below. It stays in this browser&apos;s localStorage only — never sent anywhere, never in code. Only import devnet demo keys.
      </p>
      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <input className="input num" style={{ flex: "1 1 280px" }} type="password" autoComplete="off" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste devnet base58 secret key (local only)" aria-label="Dev wallet secret key (local only)" />
        <button className="btn btn-primary btn-sm" disabled={!input.trim()} onClick={doImport}>Use as default signer</button>
        {s.isDevWallet && <button className="btn btn-outline btn-sm" onClick={doClear}>Remove dev wallet</button>}
      </div>
      {msg && <div className="notice success" role="status">{msg}</div>}
      {err && <div className="notice error" role="alert">{err}</div>}
    </div>
  );
}
