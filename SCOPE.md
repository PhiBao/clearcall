# PHASE 9 — MINIMUM WINNING PRODUCT + NON-GOALS

Scope = everything strongest version needs to prove thesis + satisfy every rule + partner req + feel complete + survive Q&A. **Not cut for time** (no time-based cutting; `AGENTS.md`). Non-goals excluded because dilute one-sentence identity / not needed. Judgement. 

## MVP scope (all built; ordered in `build/TASKS.md`)

**Core consumer flow on PREDICT pm-AMM (Solana devnet first; mainnet-ready):**
1. **App shell + identity + intentional design + favicon**; no-wallet **burner** + real **wallet adapter**; network select (devnet/mainnet); clear honest "devnet/test mUSDC vs mainnet USDC". 
2. **Discover**: list pm-AMM markets (fetchAllMarkets; filter active/expired/resolved); market detail: question, end, price/odds, reserves, LP, fee, resolver, status; **proof links**. 
3. **Trade**: buy YES/NO; sell; **exact quote + price impact + 2% fee + min-out + slippage**; ATAs auto; submit + confirm; **tx link**; position view; claim winnings; redeem pair. 
4. **Create**: create market (name, endTs, initialPrice, liquidity); **crowd-bootstrap via commitment vault** (commit YES/NO; min-total; launch; claim/refund); **multi-outcome group** (2..32) where feasible; honest resolver selection. 
5. **Verifiable resolution**: resolution record + evidence + source; **transparent resolution by authoritative resolver** + **optional permissionless price adapter (CoinGecko/Pyth read + keeper)** for price markets; **dispute window (app-level) + permissionless fallback disclosure**; `resolveMarket`; honest "pm-AMM manual by default." 
6. **Retention + proof**: **accuracy scoring** (verifiable on-chain); **LP retention** (fees + `claimLpResiduals`); **traction page** (real on-chain numbers + Nansen/CoinGecko); shareable proof; **no mocked core**. 
7. **Sponsor integration (PREDICT)**: pm-AMM core; **not a mock**; README sponsor write-up + traction numbers. **RPC**: Helius/OrbitFlare/Chainstack/public; **CoinGecko/Nansen** read-only (server-protected); optional **NEAR AI** drafting; honest. 
8. **Reliability + honesty + security + tests + README + diagrams + favicon + Q&A + proof + access check** (§19/§21/§23). 

## Explicit NON-GOALS (not built; would dilute)
- **Not a perp DEX / orderbook / margin / liquidations engine.** (Our event ALSO has perp track; we chose prediction; not both.) 
- **Not a clone of PREDICT/World/Jupiter/Polymarket/Kalshi**; we BUILD ON pm-AMM; not re-implement AMM; **not a second blockchain / own token / own chain**. 
- **Not a custom Solana program in MWP** (pm-AMM suffices); optional resolver adapter documented, not required core. (**No new on-chain insurance/risk product**; we stay consumer prediction.) 
- **Not a dashboard/analytics-portal/internal tool**; traction/proof is a feature, not the product. 
- **Not a generic "AI wrapper"/chatbot**; optional NEAR-AI only drafts + summarizes evidence, never silently resolves; not AI-only. 
- **Not a security/insurance product**; (WickShield backup dropped). 
- **Not tokenized stocks/RWA; not NFTs; not gaming; not social-only; not copy-trading product** (accuracy sharing is a retention feature, not a standalone). 
- **No real-funds mainnet writes for judge demo** (devnet + burner no-real-funds path; mainnet read + optional; honest). 
- **No video** (post-product Gate-3 founder; not planned). 
- **No mobile-native app** (responsive web; Solflare/mobile wallet can connect; not a separate app). 
- **No off-Solana chains**; no bridging built. 
- **No custom indexing infrastructure for core**; use RPC + read APIs + optional snapshot. 
- **No proprietary oracle network**; read existing oracles + transparent manual + optional adapter. 
