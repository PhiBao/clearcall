# PHASE 8 — PROOF

**Core claim must run for real** (AGENTS.md §15); proof artifacts independently checkable (§23 + FOUNDER §22). No mocked core. Labels Judgement/Fact. 

## Claims → artifact

| Claim | Artifact a judge can check WITHOUT trusting us |
|---|---|
| **Built on pm-AMM core (not mock)** | public repo + calls to **`@pm-amm/sdk`**; on-chain program **`GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`**; **created/swapped/claimed txs** on explorer (devnet+mainnet); pm-AMM **not reimplemented**. |
| **Verifiable markets** | on-chain market accounts; name/endTs/initialPrice; **resolution `winningSide` + tx**; evidence links; transparent resolver + (optional) dispute; **no hidden off-chain state**. |
| **Crowd-bootstrapped liquidity** | on-chain **commitment-vault** commits + launch + committer-claim/refund txs; LP shares; reserves; LP payouts (`claimLpResiduals` + `claimWinnings`). |
| **Fair trading / pm-AMM pricing** | **on-chain swap txs**; exact-quote math shown vs `@pm-amm/sdk/math`; **2% fee split** visible; **solvency invariant** on-chain; price impact shown; no mocked fills. |
| **Verifiable resolution** | resolution **evidence + source**; `resolveMarket` tx by authoritative resolver; (optional adapter reads Pyth/Chainlink/CoinGecko; oracle feed id + read); dispute records; **`winningSide` on-chain**; **1 winning token = 1 USDC** claim tx. **Honest: pm-AMM itself has no oracle; Clearcall adds transparency/optional adapter; disclosed.** |
| **Real traction (pm-AMM bounty)** | **on-chain numbers**: unique users; # markets; # swaps; volume; fees; LP; claims; resolution count; **a traction page reading chain + Nansen + CoinGecko**; **not plans/projections**. |
| **No mocked core / demo fixtures honest** | fixtures labeled; core runs live; README "mocked vs real"; `AGENTS.md` §15. |
| **Solana reason** | atomic on-chain settlement + solvency + transparency + speed/cost; not a gimmick; disclosed. |
| **Security** | no secrets in repo; `.env.example`; server-only key handling; read-only client keys; pm-AMM risk disclosure; review (§16). |

## What runs live vs deterministic vs fixtures (AGENTS.md §15)
- **Live**: pm-AMM on-chain create/fund/swap/resolve/claim; RPC reads; oracle READS (Pyth/Chainlink/CoinGecko read-only); on-chain traction numbers; resolution records. 
- **Deterministic**: pm-AMM pricing math (reproducible; matches `simulateTransaction`; kit); quote computation; settlement (1=1 USDC); dispute timing. 
- **Demo fixtures (labeled, not fake core)**: seeded devnet markets; pre-funded burner; cached slow third-party read; **no mocked pm-AMM**; **devnet mock USDC** (PREDICT) clearly labeled vs mainnet USDC. 
- **Optional AI (not core)**: NEAR-AI drafting for market creation / resolution *evidence summary*; clearly labeled; **never decides resolution silently**; proof remains on-chain. 

## Proof artifacts to ship (§23)
Public repo; meaningful commits; README §12; `.env.example`; **program ID + deployed app + explorer tx links**; **resolution record**; **traction snapshot**; sponsor write-ups; **no secrets**; access check logged-out. 
