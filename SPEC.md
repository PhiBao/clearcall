# PHASE 11 — IMPLEMENTATION-READY SPEC (Clearcall)

Cover what applies. Concrete; no open decisions (see `build/DECISIONS.md`). Judgement/Fact. 

## Thesis + user
Per `PRODUCT_THESIS.md`. 

## Main journey + activation
**Discover/verify → Trade → (Create + crowd-fund) → Resolve → Claim + accuracy.** First action no-wallet burner / connect. Activation <90s first trade + tx proof. 

## Interface model + design direction
`build/DESIGN.md`. 

## Identity
`build/DESIGN.md`. 

## MVP scope + non-goals
`SCOPE.md`. 

## Architecture + backend decision
`build/ARCHITECTURE.md`. No custom backend core; no Rust own program; TS; serverless edge optional; pm-AMM existing. 

## Data model (chain + app; NOT a separate DB for core)
**On-chain (pm-AMM)**: `MarketAccount`, `GroupMarketAccount`, `LpPositionAccount`, `CommitmentVaultAccount`, `CommitPositionAccount`, `CommitmentVaultGroupAccount`, `CommitPositionGroupAccount`, `BetVaultAccount`, `BetPositionAccount` (+ `winningSide`, `resolved`, `authority`, `endTs`, `lZero`, `reserveYes/No`, `lastAccrualTs`, `totalLpShares`, `name`, `initialPriceBps`, `group`, ...) — per `@pm-amm/sdk` types; **read-only from app; not re-defined on-chain.** 
**App-side (derived, not truth)**: `ResolutionRecord` (market, question, `winningSide`, evidence[], source, resolver, resolvedAt, tx, dispute{open,until,claims[]}, method{manual|price-adapter|...}); `Accuracy` (user, market, predictionSide, outcome, correct, brierScore, claimed, txs[]); `TractionSnapshot` (users, markets, swaps, volume, fees, lp, claims, resolved, source, at); `MarketView` (pm-AMM + UI). 
**pm-AMM instruction surface** used (not redefined; @pm-amm/sdk): `initializeMarket`, `depositLiquidity`, `swap`, `withdrawLiquidity`, `accrue`, `claimLpResiduals`, `redeemPair`, `resolveMarket`, `claimWinnings`, `suggestLZero`, group ops, vault ops, bet-vault ops, `fetch*`. 

## API + contract design
**No own API contract for core.** Use pm-AMM program + SDK. **Edge endpoints (optional)**: `GET /api/proxy/...` (CoinGecko/Nansen/SoSoValue/Pyth; server key); `POST /api/keeper/resolve` (CRON_SECRET; verify oracle then `resolveMarket`); `GET /api/traction`; `POST /api/ai/draft`. **Contracts used (not modified)**: pm-AMM `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`; USDC `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` (mainnet) / `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ` (devnet mUSDC); Pyth/Chainlink feeds (optional); **PREDICT faucet**. 

## AI / agent design
**Not core.** Optional **NEAR AI Cloud** OpenAI-compatible drafting (market question from input; evidence summary; resolution *suggestion* clearly labeled); **never silently resolves; proof on-chain; no AI wrapper; no secrets client.** 

## Sponsor integrations
- **PREDICT pm-AMM (Spark)** necessary core + traction. 
- **RPC Helius/OrbitFlare/Chainstack** reliability; read-only. 
- **CoinGecko** price evidence + market data; **Nansen** on-chain proof/traction; **SoSoValue** data (optional); server-proxied. 
- **NEAR AI** optional. **OrbitFlare/Helius infra-only.** **Only paid partner PREDICT.** **No forced.** 

## Security model + abuse cases (`AGENTS.md` §16/§23` + FOUNDER §23)
- **Auth/authz**: wallet signs own txs; no server custody core; resolver-only `resolveMarket`; **authority PDA/key; server-only resolver key (optional)**; read-only client keys; **no secrets client/repo; `.env.example`.** 
- **Input validation**: market name 1..64 bytes; duration ≥300s; price bps; amounts; slippage; address; **`minOutput`; `SlippageExceeded` handling; `AccountNotInitialized` ATA both; human-vs-raw; one web3.js; Buffer.** 
- **Tx safety**: verify; confirm; idempotent ATA; retry; no blind retry on automation; `simulateTransaction`; slippage; **not real-funds demo; devnet honest.** 
- **Abuse**: front-running/sandwich (slippage + honest; pm-AMM); **resolution griefing/dispute spam** (window + caps + transparent + permissionless fallback + honest no-oracle); **oracle manipulation** (read reliable + cross-check + disclose + not core); **liquidity attacks**; **bot-vs-human honesty**; **DoS/RPC** (cache + multi + rate); **secret leakage**; **fake proof** (verify chain); **unaudited pm-AMM + single-key + PoC disclosure**; **not insurance**. 
- **Failure states** everywhere; honest partial; no mocked core. 

## Failure states
loading/empty/error/tx-pending/fail/retry; not-connected/wrong-network/insufficient/slippage; RPC down→fallback+cached+proof; oracle down→manual + no-oracle honest; resolution pending/disputed; pm-AMM `SlippageExceeded(6007)`/`AccountNotInitialized(3012)`; faucet 429; expired; sum-to-1 drift; no-liquidity. 

## Proof artifacts
`PROOF.md`. 

## Validation metrics
Real on-chain + product: **unique users; markets created; crowd-commits; swaps; volume; fees; LP; claims; resolutions; accuracy usage; tx success; <90s first win; retention; honesty.** **pm-AMM bounty traction** exactly. No vanity. 

## Demo flow
`DEMO.md`. 

## README plan (`AGENTS.md` §12`)
Above-fold: name + 1-sentence + live link + Try-in-60s + proof. Then Product/UX/Innovation/Hackathon relevance (track + partner prizes + sponsor map exact files + criteria)/**Provenance (built-during vs reused + AI used + planning files)/Architecture/Running/Demo/Verification (real vs mocked vs simulated; honest)/Security/Limitations/Roadmap.** 

## Diagram plan (`AGENTS.md` §13`; only what answers a real question; `diagram-design` skill; not Mermaid-by-default; not built in discovery)
1. **Architecture/flow**: user→app→pm-AMM→RPC→oracle/data→resolution→claim + serverless. (Q: how does it work + trust boundaries.) 
2. **Transaction/settlement sequence**: create→fund→swap→resolve→claim (+ tx). 
3. **Trust/resolution model**: pm-AMM + resolver + evidence + dispute + honest no-oracle. 
4. **Crowd-liquidity vault flow.** (Others only if they answer a real question.) 

## Submission artifacts (`AGENTS.md` §23`; `RULES.md`; no video; Gate-3)
Public repo + commits + README + `.env.example` + **live + proof + sponsor write-ups + Q&A + access check + known issues + track + partner prizes + planning files.** `submission/` at Gate 3. 

## Remaining risks
pm-AMM **no oracle + manual + not audited + LVR + sum-to-1 + single-key + PoC**; **resolution correctness + dispute**; **originality-vs-187**; **real on-chain traction in window**; **RPC/oracle reliability**; **wallet UX**; **pm-AMM SDK gotchas**; **no custom-program depth in MWP**; **external-service trust**; **not claiming audited/trustless.** Mitigations in `JUDGE_PANEL.md` + `DECISIONS.md`. 

## Key assumptions + validation
See `RECOMMENDATION.md` + `build/TASKS.md` spike T00 + live traction + novelty check + resolution safety + sponsor mentor feedback. 
