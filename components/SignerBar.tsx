"use client";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useSigner } from "@/lib/solana/useSigner";
import { shortAddr } from "@/lib/solana";

export function SignerBar() {
  const s = useSigner();
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="flex flex-wrap items-center gap-3">
        {s.mode === "wallet" ? (
          <WalletMultiButton />
        ) : (
          <button className="btn btn-ghost" onClick={s.connectWallet}>Connect wallet</button>
        )}
        <button className={`btn ${s.mode === "burner" ? "btn-primary" : "btn-ghost"}`} onClick={s.useBurner}>
          {s.mode === "burner" ? "Burner (test-only)" : "Use burner"}
        </button>
        {s.mode === "burner" && s.pubkey && (
          <>
            <span className="num text-xs muted">{shortAddr(s.pubkey.toBase58(), 4)}</span>
            {s.isDevnet && <button className="btn btn-ghost text-sm" onClick={s.fundBurner}>Get devnet mUSDC + SOL (free faucet)</button>}
            <button className="btn btn-ghost text-sm" onClick={s.resetBurner}>Reset burner</button>
          </>
        )}
      </div>
      <p className="text-xs muted" style={{ marginTop: 8 }}>
        {s.isDevnet ? "Devnet · test funds only · no real funds · nothing here is mainnet." : "Mainnet · real USDC risk · not the judge path."}
        {" "}Burner wallets are generated in your browser for testing and are clearly test-only. No private key leaves your device.
      </p>
    </div>
  );
}
