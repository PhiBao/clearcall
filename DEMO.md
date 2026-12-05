# PHASE 10 — DEMO + Q&A

**Event actual format (Fact)**: async judging Dec 8→15; **no published live-finalist slot/Q&A length**; ≥1 link; projects private until judging; working end-to-end + proof + README decisive; pm-AMM bounty reads repo + numbers; "Start with the launch video" advice; **video NOT mandatory; not planned.** 

We design BOTH a **reliable async artifact** AND a **4-min live script** (no fixed slot given; safe to run in 4 if asked). 

## Live demo script (~4 min; no video produced)

- **0:00–0:10 (identity in 10s)**: "Clearcall — anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right. On PREDICT pm-AMM, on Solana." 
- **0:10–1:30 (working by 90s)**: open live app (no login via burner / or connected wallet); **<90s**: pick a live market → **trade 1 mUSDC YES** → see price move + **2% fee + price impact + exact quote** → **tx link**; OR **create a market + crowd-fund in one tap**. Show real on-chain. 
- **1:30–2:30 (surprise moment)**: **verifiable resolution + "check who was right"** — resolve a market; show `winningSide` + evidence + **claim 1=1 USDC**; show **crowd-bootstrap** (commit→launch→claim) OR **accuracy/LP retention**; maybe **oracle adapter read**. 
- **2:30–3:30 (proof)**: **traction page** (real on-chain numbers + sources); program ID; explorer; pm-AMM core not mock; no mocked; honest devnet vs mainnet; **not audited + no-oracle-default + manual + LVR + single-key** disclosure. **Sponsor map**: pm-AMM necessary; RPC; data. 
- **3:30–4:00 (payoff + why Solana + what's new + Q)**: real user; retention; **not another demo; verifiable + crowd-liquidity + retention + consumer**; Solana atomic + cheap; open Q. 

## Reliable path (what could fail live + control)
| Risk | Control |
|---|---|
| **Model/AI output** (optional NEAR-AI drafting) | not in critical path; pre-drafted; clearly labeled; resolution proof on-chain. |
| **RPC congestion / 429** | multi-RPC fallback (Helius + OrbitFlare + Chainstack + public devnet); **cached read-only snapshot** for display; **batched reads**; `confirmed`; retry; show last-known + proof. |
| **Wallet popups / no wallet** | **burner default** (auto-funded devnet); pre-funded judge path; **no real funds needed**; clear; adapter optional. |
| **devnet faucet down / 429** | pre-funded burner + seeded markets; fallback public faucet; don't loop; cached. |
| **pm-AMM quoting `SlippageExceeded (6007)`** | use exact `quoteSwap` + accrual-rescale + `minOutput`; small amounts; show slippage; re-quote; `simulateTransaction`. |
| **Resolution timing** | seeded already-resolved market for proof + a live one; dispute window; `winningSide` on-chain. |
| **Public devnet markets noise** | filter; seeded own markets; `fetchAllMarkets(443)`. |
| **External data (CoinGecko/Nansen/Pyth/CoinGecko) down** | **not core**; cached; hide; manual/no-oracle path; honest. |
| **Wifi** | static cached shell + snapshot; proof links pre-collected; local fallback. |

**Judge path (no real funds)**: open live → burner → trade devnet mUSDC → see tx → see proof → read README; **or read traction + pre-existing on-chain proof links** without connecting. 

## Judge Q&A (`AGENTS.md` §23; drafted now; updated post-build at Gate 3)
1. **What is it, in one sentence, and who is it for, specifically?** Clearcall — anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right. For consumer predictors + community creators on Solana (e.g. a community member running transparent group predictions / trading beliefs without trusting one admin or funding liquidity alone). 
2. **What did you build during the hackathon, and what did you reuse?** Built fresh in-window: consumer app, pm-AMM integration, verifiable-resolution + transparency + crowd-liquidity UX, retention/proof, proof/traction, tests, README. **Reused** (disclosed, MIT): **@pm-amm/sdk + PREDICT pm-AMM program**, Solana libs, RPC providers, read-only data APIs; no prior Clearcall code; AI-assisted (disclosed). 
3. **How does it use each sponsor, and why is that integration necessary?** **PREDICT pm-AMM** = core market-making engine + gap-filling + traction (necessary; not a mock; not a side feature); **RPC (Helius/OrbitFlare/Chainstack)** reliability; **CoinGecko** price evidence/market data (read-only); **Nansen** on-chain proof/traction + honesty (read-only); optional **NEAR AI** drafting. Infra-only sponsors noted. **Only paid partner = PREDICT.** 
4. **What breaks first at scale, or biggest known weakness?** **pm-AMM has no oracle + manual resolution + not audited + LVR + sum-to-1-only + single-key upgrade + PoC on mainnet;** trustworthy resolution is the crux; public-RPC rate limits; scaling needs indexing + keeper + cache + mainnet review + audit; honest. 
5. **Why you?** (Judgement; not claiming falsely.) Research-driven; ship Solana + pm-AMM; honest proof; (AI-assisted disclosed). 
6. **What happens after the hackathon?** Standalone on pm-AMM; Spark support; mainnet after audit + resolution adapter + keeper + indexing; grow community markets + retention; honest roadmap. 

**Naming a real weakness builds trust.** 

## `AGENTS.md` §23 judge Q&A list — satisfied above. 
