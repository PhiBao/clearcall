"use client";
import type { ReactNode } from "react";
import { CLUSTER } from "@/lib/solana";

// No wallet-adapter providers: Clearcall connects wallets by directly probing
// Phantom/Solflare providers at click time (lib/solana/directWallet.ts).
// This avoids cached readyState detection and any EVM/WalletConnect code in
// the bundle, which conflict when multiple wallet extensions are installed.
export function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
export const cluster = CLUSTER;
