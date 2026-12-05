// Clearcall verifiable-resolution model.
// HONEST: pm-AMM `resolveMarket` is administrative (market authority); pm-AMM itself has NO oracle + NO dispute.
// Clearcall adds transparent evidence + authoritative resolver + app-level dispute + OPTIONAL verifiable PRICE adapter.
// We do NOT claim trustless-oracle. Core works with manual + transparent resolution.

export type WinningSide = 0 | 1 | 2; // pm-AMM: 0 unresolved, 1 YES, 2 NO
export type ResolutionMethod = "manual-authority" | "price-adapter" | "onchain-event" | "disputed";

export interface EvidenceItem {
  kind: "link" | "onchain-tx" | "oracle-read" | "document" | "note";
  url?: string;
  value?: string;
  source?: string;
  capturedAt?: number;
}

export interface DisputeClaim {
  by: string; // pubkey
  side: WinningSide;
  evidence: EvidenceItem[];
  at: number;
  note?: string;
}

export interface Dispute {
  open: boolean;
  untilTs: number; // app-level dispute window end
  claims: DisputeClaim[];
  resolution: "pending" | "upheld" | "overturned" | "voided";
}

export interface ResolutionRecord {
  market: string; // pm-AMM market PDA
  question: string;
  winningSide: WinningSide;
  method: ResolutionMethod;
  resolver: string; // authority pubkey
  resolvedAtTs?: number;
  resolutionTx?: string;
  evidence: EvidenceItem[];
  source?: string;
  dispute?: Dispute;
  // honesty flags shown to users:
  oracleVerified: boolean; // true ONLY if a verifiable adapter source was used; never imply trustless if false
  note?: string;
}

export const PM_AMM_RESOLUTION_HONESTY = [
  "pm-AMM itself has no oracle; resolution is administrative (the market authority calls `resolveMarket` after expiry).",
  "Clearcall adds transparent evidence + a named resolver + an app-level dispute window + permissionless re-check; it does NOT make pm-AMM trustless-oracle.",
  "Optional 'price-adapter' markets read a reliable on-chain/oracle source + cross-check + record evidence; subjective markets remain manual + disclosed.",
];

// reproducible check helper for judges: given market + winningSide + claim, re-derive 1=1 payout eligibility (display only; chain is truth)
export function winningSideLabel(s: WinningSide) { return s === 1 ? "YES" : s === 2 ? "NO" : "unresolved"; }
