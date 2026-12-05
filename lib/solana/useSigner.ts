"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import { Wallet } from "@anchor-lang/core";
import type { AnchorWallet } from "@/lib/pmamm";
import { burnerKeypair, claimFaucet, clearBurner, isDevnet } from "@/lib/solana";

export type SignerMode = "wallet" | "burner";

/**
 * Two explicit signing modes. Burner is the default and NEVER calls wallet-adapter's
 * connect/sign, so WalletNotSelectedError cannot occur on the no-wallet path.
 * A "wallet" mode only produces a signer after the adapter is selected AND connected;
 * selection/connection is handled by <WalletMultiButton />, never by connect() here.
 */
export function useSigner() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [mode, setMode] = useState<SignerMode>("burner");
  const [burner, setBurner] = useState<Keypair | null>(null);

  // Create the browser-local burner once on mount; pure client-side test key, devnet only.
  useEffect(() => { setBurner((b) => b ?? burnerKeypair()); }, []);

  const ensureBurner = useCallback(() => {
    setBurner((b) => b ?? burnerKeypair());
  }, []);

  const anchorWallet: AnchorWallet | null = useMemo(() => {
    if (mode === "wallet") {
      // Only after a wallet is actually selected + connected; never call adapter methods otherwise.
      if (!wallet.connected || !wallet.publicKey || !wallet.signTransaction) return null;
      const pubkey = wallet.publicKey;
      return {
        publicKey: pubkey,
        signTransaction: async <T extends Transaction | VersionedTransaction>(tx: T): Promise<T> => {
          return (await wallet.signTransaction!(tx)) as T;
        },
        signAllTransactions: async <T extends Transaction | VersionedTransaction>(txs: T[]): Promise<T[]> => {
          if (wallet.signAllTransactions) return (await wallet.signAllTransactions(txs as any)) as T[];
          const out: T[] = [];
          for (const tx of txs) out.push(await (wallet.signTransaction as any)(tx));
          return out;
        },
      };
    }
    return burner ? new Wallet(burner) : null;
  }, [mode, wallet, burner]);

  const pubkey: PublicKey | null = useMemo(
    () => (mode === "wallet" ? wallet.publicKey ?? null : burner?.publicKey ?? null),
    [mode, wallet.publicKey, burner],
  );

  // Does NOT call wallet.connect(). The WalletMultiButton owns wallet selection/connection.
  const chooseWallet = useCallback(() => setMode("wallet"), []);
  const useBurner = useCallback(() => { ensureBurner(); setMode("burner"); }, [ensureBurner]);
  const fundBurner = useCallback(async () => {
    const kp = burner ?? burnerKeypair();
    setBurner(kp);
    return claimFaucet(kp.publicKey.toBase58());
  }, [burner]);
  const resetBurner = useCallback(() => { clearBurner(); setBurner(null); }, []);

  return {
    connection, mode, setMode, anchorWallet, pubkey, wallet,
    connected: mode === "wallet" ? !!wallet.connected && !!wallet.publicKey : !!burner,
    isDevnet: isDevnet(),
    chooseWallet, useBurner, fundBurner, resetBurner, ensureBurner,
    // backwards-compatible alias used by older components; no wallet.connect call
    connectWallet: chooseWallet,
  };
}
