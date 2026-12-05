// Real on-chain + read-only provider traction. Never fabricates. Not a marketing dashboard.
export interface TractionSnapshot { users: number; markets: number; swaps: number; volumeUsdc: number; feesUsdc: number; lpUsdc: number; claims: number; resolutions: number; source: string[]; at: number; note: string; }
export const TRACTION_HONESTY = "Counts read from chain + read-only providers; raw; may include public-devnet noise; filtered; NOT invented; mainnet differs; not a vanity dashboard.";
