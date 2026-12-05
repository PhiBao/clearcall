// Clearcall pm-AMM adapter. Wraps @pm-amm/sdk. NEVER re-implements the curve.
// Uses kit `quoteSwap` + accrual-rescale + `minOutput`. Human vs raw units care.
import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js";
import { AnchorProvider, Wallet } from "@anchor-lang/core";
export type AnchorWallet = ConstructorParameters<typeof AnchorProvider>[1];
import { PmAmmClient, type SwapDirection, type Side, type MarketAccount } from "@pm-amm/sdk";
import { quoteSwap, marketState, minOutput, fetchMarkets, type MarketState } from "./pm-amm-helpers";

export const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_PM_AMM_PROGRAM_ID || "GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y",
);
export const DEVNET_USDC_MINT = new PublicKey("3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ");
export const MAINNET_USDC_MINT = new PublicKey("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
export const CLUSTER = process.env.NEXT_PUBLIC_SOLANA_CLUSTER || "devnet";
export const USDC_MINT = CLUSTER === "mainnet-beta" || CLUSTER === "mainnet" ? MAINNET_USDC_MINT : DEVNET_USDC_MINT;
export const USDC_DECIMALS = 6;
export const SWAP_FEE_BPS = 200; // 2% on USDC leg, split 50/50; YES<->NO free

export function makeClient(connection: Connection, wallet: AnchorWallet, programId = PROGRAM_ID, collateral = USDC_MINT) {
  const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });
  return PmAmmClient.fromProvider(provider, programId, collateral);
}

export function readOnlyClient(connection: Connection, programId = PROGRAM_ID, collateral = USDC_MINT) {
  return PmAmmClient.readOnly(connection, programId, collateral);
}

export function anchorWallet(kp: Keypair): AnchorWallet {
  return new Wallet(kp);
}

// raw 6-dp micro-units helpers
export const toMicro = (human: number) => Math.round(human * 10 ** USDC_DECIMALS);
export const fromMicro = (micro: number | bigint) => Number(micro) / 10 ** USDC_DECIMALS;

// exact quote using kit quoteSwap (fee included); amountIn raw 6-dp; returns raw 6-dp
export function quote(
  m: MarketAccount,
  direction: SwapDirection,
  amountInRaw: number,
  slippageBps = 100,
): { outRaw: number; feeRaw: number; minOutRaw: number; outHuman: number; feeHuman: number; minOutputMicro: number } {
  const q = quoteSwap(m, direction, amountInRaw);
  const minOut = minOutput(q, slippageBps);
  return { outRaw: q.out, feeRaw: q.fee, minOutRaw: minOut, outHuman: q.out / 1e6, feeHuman: q.fee / 1e6, minOutputMicro: minOut };
}

export type { SwapDirection, Side, MarketState, MarketAccount };
export { quoteSwap, marketState, minOutput, fetchMarkets };

export function explorerUrl(sig: string, cluster = CLUSTER) {
  const c = cluster === "mainnet-beta" || cluster === "mainnet" ? "" : `?cluster=${cluster}`;
  return `https://solscan.io/tx/${sig}${c}`;
}
export function accountUrl(addr: string, cluster = CLUSTER) {
  const c = cluster === "mainnet-beta" || cluster === "mainnet" ? "" : `?cluster=${cluster}`;
  return `https://solscan.io/account/${addr}${c}`;
}

export async function sendAndConfirm(connection: Connection, wallet: AnchorWallet, tx: Transaction) {
  // sign + send + confirm; no blind retry
  const signed = await wallet.signTransaction(tx);
  const sig = await connection.sendRawTransaction(signed.serialize(), { skipPreflight: false });
  await connection.confirmTransaction(sig, "confirmed");
  return sig;
}

// honest disclosure constant for UI + README
export const PM_AMM_RISKS = [
  "pm-AMM is an open-source proof-of-concept; NOT externally audited.",
  "Resolution is administrative (market authority); pm-AMM itself has NO oracle and NO dispute. Clearcall adds transparency + an optional verifiable adapter; not trustless-oracle.",
  "pm-AMM model is optimal for random-walk-style markets; less so for one-off surprises.",
  "Uniform LVR reduces but does not eliminate LP loss; expected terminal wealth for LPs is ~half in the model; verify.",
  "Outcome probabilities sum to 1 only at seeding + resolution; drift possible between trades (arbitrage).",
  "On mainnet, collateral is real USDC; smart-contract + operational risk. We default judges to devnet + no real funds.",
];
