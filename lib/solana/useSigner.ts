"use client";
import { useCallback, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import { Wallet } from "@anchor-lang/core";
import type { AnchorWallet } from "@/lib/pmamm";
import { burnerKeypair, claimFaucet, clearBurner, isDevnet } from "@/lib/solana";

export type SignerMode = "wallet" | "burner";

export function useSigner() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [mode, setMode] = useState<SignerMode>("burner");
  const [burner, setBurner] = useState<Keypair | null>(null);

  const ensureBurner = useCallback(() => {
    setBurner((b) => b ?? burnerKeypair());
  }, []);

  const anchorWallet: AnchorWallet | null = useMemo(() => {
    if (mode === "wallet" && wallet.publicKey && wallet.signTransaction) {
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
    if (mode === "burner") {
      const kp = burner ?? burnerKeypair();
      return new Wallet(kp);
    }
    return null;
  }, [mode, wallet, burner]);

  const pubkey: PublicKey | null = useMemo(() => {
    if (mode === "wallet") return wallet.publicKey ?? null;
    return (anchorWallet?.publicKey as PublicKey) ?? null;
  }, [mode, wallet.publicKey, anchorWallet]);

  const connectWallet = useCallback(async () => { setMode("wallet"); await wallet.connect?.(); }, [wallet]);
  const useBurner = useCallback(() => { setMode("burner"); ensureBurner(); }, [ensureBurner]);
  const fundBurner = useCallback(async () => {
    const kp = burner ?? burnerKeypair(); setBurner(kp);
    return claimFaucet(kp.publicKey.toBase58());
  }, [burner]);
  const resetBurner = useCallback(() => { clearBurner(); setBurner(null); }, []);

  return {
    connection, mode, setMode, anchorWallet, pubkey, wallet,
    connected: mode === "wallet" ? !!wallet.publicKey : !!anchorWallet,
    isDevnet: isDevnet(), connectWallet, useBurner, fundBurner, resetBurner, ensureBurner,
  };
}
