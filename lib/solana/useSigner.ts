"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import { Wallet } from "@anchor-lang/core";
import type { AnchorWallet } from "@/lib/pmamm";
import { burnerKeypair, claimFaucet, storedDevKeypair, isDevnet } from "@/lib/solana";
import { DEMO_BURNER_PUBKEY } from "@/lib/solana/demoBurner";

export type SignerMode = "wallet" | "burner" | "dev";

/**
 * Effective signer, inpriority order:
 * 1. Connected wallet-adapter wallet (only when actually connected — opening
 *    the modal or cancelling never breaks the session or shows "no session").
 * 2. Imported dev wallet stored locally in this browser (if any).
 * 3. Persistent burner (generated once per browser, reused forever).
 * Burner/dev paths NEVER touch the wallet adapter, so WalletNotSelectedError
 * cannot occur on the no-wallet path.
 */
export function useSigner() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [burner, setBurner] = useState<Keypair | null>(null);
  const [devWallet, setDevWallet] = useState<Keypair | null>(null);
  const [walletWanted, setWalletWanted] = useState(false);

  useEffect(() => {
    setBurner((b) => b ?? burnerKeypair());
    setDevWallet(storedDevKeypair());
  }, []);

  const walletConnected = Boolean(wallet.connected && wallet.publicKey && wallet.signTransaction);
  const localSigner: Keypair | null = devWallet ?? burner;
  const isDevWallet = Boolean(devWallet && !walletConnected);

  const anchorWallet: AnchorWallet | null = useMemo(() => {
    if (walletConnected) {
      return {
        publicKey: wallet.publicKey!,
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
    return localSigner ? new Wallet(localSigner) : null;
  }, [walletConnected, wallet, localSigner]);

  const pubkey: PublicKey | null = walletConnected ? wallet.publicKey ?? null : localSigner?.publicKey ?? null;
  const isDemoBurner = Boolean(pubkey && pubkey.toBase58() === DEMO_BURNER_PUBKEY);
  const mode: SignerMode = walletConnected ? "wallet" : isDevWallet ? "dev" : "burner";

  const refreshDevWallet = useCallback(() => setDevWallet(storedDevKeypair()), []);
  const chooseWallet = useCallback(() => setWalletWanted(true), []);
  const useLocal = useCallback(() => {
    setWalletWanted(false);
    setBurner((b) => b ?? burnerKeypair());
    setDevWallet(storedDevKeypair());
  }, []);
  const fundBurner = useCallback(async () => {
    const kp = devWallet ?? burner ?? burnerKeypair();
    return claimFaucet(kp.publicKey.toBase58());
  }, [burner, devWallet]);

  return {
    connection, mode, walletWanted, anchorWallet, pubkey, wallet,
    connected: Boolean(anchorWallet),
    isDevnet: isDevnet(), isDevWallet, isDemoBurner,
    chooseWallet, useBurner: useLocal, useLocal, fundBurner, refreshDevWallet,
    connectWallet: chooseWallet,
  };
}
