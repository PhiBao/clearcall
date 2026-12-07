import { PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import type { AnchorWallet } from "@/lib/pmamm";

/**
 * Direct wallet-provider access (Phantom / Solflare), probed at click time.
 *
 * Why not wallet-adapter: cached readyState detection + modal bundles that
 * pull in EVM/WalletConnect code break/mislead when several wallet
 * extensions coexist (e.g. Phantom + Rabby both racing for window.ethereum).
 * Solana providers are independent of window.ethereum: we probe
 * window.phantom.solana / window.solflare only when the user clicks Connect,
 * then call connect() on that provider directly. Nothing in Clearcall ever
 * reads or defines window.ethereum.
 */
export interface SolanaProvider {
  publicKey: PublicKey | null;
  isPhantom?: boolean;
  isSolflare?: boolean;
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey: PublicKey }>;
  disconnect?: () => Promise<void>;
  signTransaction?: <T extends Transaction | VersionedTransaction>(tx: T) => Promise<T>;
  signAllTransactions?: <T extends Transaction | VersionedTransaction>(txs: T[]) => Promise<T[]>;
  on?: (event: string, cb: (...args: unknown[]) => void) => void;
  off?: (event: string, cb: (...args: unknown[]) => void) => void;
}

export type WalletKind = "phantom" | "solflare";

interface WalletWindow {
  phantom?: { solana?: SolanaProvider; ethereum?: unknown };
  solana?: SolanaProvider;
  solflare?: SolanaProvider;
}

export function detectProviders(): Record<WalletKind, SolanaProvider | null> {
  if (typeof window === "undefined") return { phantom: null, solflare: null };
  const w = window as unknown as WalletWindow;
  const phantom = w.phantom?.solana ?? (w.solana?.isPhantom ? w.solana : undefined) ?? null;
  const solflare = w.solflare ?? null;
  return { phantom, solflare };
}

export function providerLabel(kind: WalletKind): string {
  return kind === "phantom" ? "Phantom" : "Solflare";
}
export const WALLET_INSTALL_URLS: Record<WalletKind, string> = {
  phantom: "https://phantom.app/download",
  solflare: "https://solflare.com/download",
};

export async function connectDirect(kind: WalletKind): Promise<{ kind: WalletKind; provider: SolanaProvider; pubkey: PublicKey }> {
  const provider = detectProviders()[kind];
  if (!provider) throw new Error(`${providerLabel(kind)} not detected in this browser. Install it, or use the demo burner.`);
  const res = await provider.connect();
  const pubkey = res.publicKey ?? provider.publicKey;
  if (!pubkey) throw new Error(`${providerLabel(kind)} connected without a public key.`);
  return { kind, provider, pubkey };
}

export async function silentReconnect(kind: WalletKind): Promise<{ kind: WalletKind; provider: SolanaProvider; pubkey: PublicKey } | null> {
  const provider = detectProviders()[kind];
  if (!provider) return null;
  try {
    const res = await provider.connect({ onlyIfTrusted: true });
    const pubkey = res.publicKey ?? provider.publicKey;
    return pubkey ? { kind, provider, pubkey } : null;
  } catch { return null; }
}

export function anchorWalletFromProvider(provider: SolanaProvider, pubkey: PublicKey): AnchorWallet {
  return {
    publicKey: pubkey,
    signTransaction: async <T extends Transaction | VersionedTransaction>(tx: T): Promise<T> => {
      if (!provider.signTransaction) throw new Error("connected wallet cannot sign transactions");
      return provider.signTransaction(tx);
    },
    signAllTransactions: async <T extends Transaction | VersionedTransaction>(txs: T[]): Promise<T[]> => {
      if (provider.signAllTransactions) return provider.signAllTransactions(txs);
      const out: T[] = [];
      for (const tx of txs) {
        if (!provider.signTransaction) throw new Error("connected wallet cannot sign transactions");
        out.push(await provider.signTransaction(tx));
      }
      return out;
    },
  } as AnchorWallet;
}

const KIND_KEY = "clearcall.walletKind.v1";
export function rememberWalletKind(kind: WalletKind) {
  try { window.localStorage.setItem(KIND_KEY, kind); } catch { /* ignore */ }
}
export function rememberedWalletKind(): WalletKind | null {
  try {
    const v = window.localStorage.getItem(KIND_KEY);
    return v === "phantom" || v === "solflare" ? v : null;
  } catch { return null; }
}
export function forgetWalletKind() {
  try { window.localStorage.removeItem(KIND_KEY); } catch { /* ignore */ }
}
