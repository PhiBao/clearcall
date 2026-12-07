"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keypair, PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import { Wallet } from "@anchor-lang/core";
import type { AnchorWallet } from "@/lib/pmamm";
import { burnerKeypair, claimFaucet, storedDevKeypair, isDevnet, connection as getConnection } from "@/lib/solana";
import { connectDirect, silentReconnect, anchorWalletFromProvider, rememberWalletKind, rememberedWalletKind, forgetWalletKind, type SolanaProvider, type WalletKind } from "@/lib/solana/directWallet";
import { DEMO_BURNER_PUBKEY } from "@/lib/solana/demoBurner";

export type SignerMode = "wallet" | "burner" | "dev";

/**
 * Effective signer priority:
 * 1. Directly connected wallet (Phantom/Solflare via provider probe at click
 *    time — no wallet-adapter, no window.ethereum involvement).
 * 2. Imported dev wallet stored locally in this browser (if any).
 * 3. Injected pre-funded demo burner / persistent burner (lib/solana).
 * Opening a connect prompt or cancelling it never breaks the local signer.
 */
export function useSigner() {
  const connection = useMemo(() => getConnection(), []);
  const [burner, setBurner] = useState<Keypair | null>(null);
  const [devWallet, setDevWallet] = useState<Keypair | null>(null);
  const [walletProvider, setWalletProvider] = useState<SolanaProvider | null>(null);
  const [walletKind, setWalletKind] = useState<WalletKind | null>(null);
  const [walletPubkey, setWalletPubkey] = useState<PublicKey | null>(null);
  const silentTried = useRef(false);

  useEffect(() => {
    setBurner((b) => b ?? burnerKeypair());
    setDevWallet(storedDevKeypair());
    if (!silentTried.current) {
      silentTried.current = true;
      const kind = rememberedWalletKind();
      if (kind) {
        silentReconnect(kind).then((r) => {
          if (r) { setWalletProvider(r.provider); setWalletKind(r.kind); setWalletPubkey(r.pubkey); }
        }).catch(() => { /* stay on local signer */ });
      }
    }
  }, []);

  // Wallet account switch / disconnect events (best-effort).
  useEffect(() => {
    const provider = walletProvider as (SolanaProvider & { on?: (e: string, cb: (a: unknown) => void) => void }) | null;
    if (!provider?.on) return;
    const onAccount = (arg: unknown) => {
      const pk = (arg as { publicKey?: PublicKey } | null)?.publicKey ?? (arg as PublicKey | null) ?? null;
      if (pk instanceof PublicKey) setWalletPubkey(pk);
    };
    const onDisconnect = () => { setWalletProvider(null); setWalletKind(null); setWalletPubkey(null); forgetWalletKind(); };
    try {
      provider.on("accountChanged", onAccount as never);
      provider.on("disconnect", onDisconnect as never);
    } catch { /* provider without events */ }
    return () => { /* no reliable off across providers; state overwritten on next connect */ };
  }, [walletProvider]);

  const localSigner: Keypair | null = devWallet ?? burner;
  const walletConnected = Boolean(walletProvider && walletPubkey);
  const isDevWallet = Boolean(devWallet && !walletConnected);

  const anchorWallet: AnchorWallet | null = useMemo(() => {
    if (walletConnected && walletProvider && walletPubkey) return anchorWalletFromProvider(walletProvider, walletPubkey);
    return localSigner ? new Wallet(localSigner) : null;
  }, [walletConnected, walletProvider, walletPubkey, localSigner]);

  const pubkey: PublicKey | null = walletConnected ? walletPubkey : localSigner?.publicKey ?? null;
  const isDemoBurner = Boolean(pubkey && pubkey.toBase58() === DEMO_BURNER_PUBKEY && !walletConnected && !isDevWallet);
  const mode: SignerMode = walletConnected ? "wallet" : isDevWallet ? "dev" : "burner";

  const refreshDevWallet = useCallback(() => setDevWallet(storedDevKeypair()), []);

  const connectKind = useCallback(async (kind: WalletKind) => {
    const r = await connectDirect(kind);
    setWalletProvider(r.provider);
    setWalletKind(r.kind);
    setWalletPubkey(r.pubkey);
    rememberWalletKind(r.kind);
    return r.pubkey;
  }, []);

  const disconnectWallet = useCallback(async () => {
    try { await walletProvider?.disconnect?.(); } catch { /* ignore */ }
    setWalletProvider(null); setWalletKind(null); setWalletPubkey(null);
    forgetWalletKind();
  }, [walletProvider]);

  const useLocal = useCallback(() => {
    setBurner((b) => b ?? burnerKeypair());
    setDevWallet(storedDevKeypair());
  }, []);

  const fundBurner = useCallback(async () => {
    const kp = devWallet ?? burner ?? burnerKeypair();
    return claimFaucet(kp.publicKey.toBase58());
  }, [burner, devWallet]);

  // Back-compat surface for existing components.
  const walletStub = useMemo(() => ({
    connected: walletConnected,
    publicKey: walletConnected ? walletPubkey : null,
    connecting: false,
    disconnect: disconnectWallet,
  }), [walletConnected, walletPubkey, disconnectWallet]);

  return {
    connection, mode, anchorWallet, pubkey,
    wallet: walletStub, walletKind, walletConnected,
    connected: Boolean(anchorWallet),
    isDevnet: isDevnet(), isDevWallet, isDemoBurner,
    connectKind, disconnectWallet, useLocal, useBurner: useLocal, fundBurner, refreshDevWallet,
    connectWallet: useCallback(async (kind?: WalletKind) => { if (kind) await connectKind(kind); }, [connectKind]),
    chooseWallet: useCallback(() => { /* direct-connect flow opens its own menu in AppChrome */ }, []),
  };
}
