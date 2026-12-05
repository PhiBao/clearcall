# DECISION MEMO — Phase 6 → GATE 1

**Judgement.** Recommended direction below; optimizing **expected chance of winning × product quality × real-world potential**, NOT ease, max tech, or repo reuse (FOUNDER §25). 

---

## Recommended product

**One-sentence identity (draft; name set at Phase 7):**
> "Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right."

**What it is**: a **consumer prediction-market app on PREDICT's pm-AMM** that combines **(a) verifiable resolution** (oracle adapter for price/on-chain-outcome markets + dispute/fallback; not creator-only), **(b) crowd-bootstrapped liquidity** (pm-AMM Commitment Vaults), **(c) simple no-wallet/no-bridge consumer UX**, and **(d) honest on-chain proof + retention (accuracy/LP)**. Core claim runs for real on **Solana**, **pm-AMM core**, devnet-first with a no-real-funds judge path, on-chain traction shown. Working title TBD Phase 7. 

**Not** a perp DEX, **not** a thin pm-AMM demo, **not** a clone of World/Jupiter/Polymarket/PREDICT, **not** a dashboard/analytics portal, **not** an AI wrapper, **not** a security product. 

## Track
- **Main track** (Solana Foundation; single Q; 6 places; top category fit = **Prediction markets + Consumer**; we say what's new). 

## Prize portfolio
- **Primary**: **main track + PREDICT pm-AMM (Spark) bounty**. **Only 1 paid partner**; **pm-AMM necessary + core**; we fill its admitted gaps + **traction** + narrative + depth + standalone + end-to-end. $1k investment + up to $25k raise support. 
- **Cap ≤3 sponsor tracks.** **Do NOT force-fill.** No second paid partner exists. **Infra-only** OrbitFlare + Helius (RPC; mention; no judging); **Solflare** wallet-connect (not forced); **not** add Phoenix/World unless genuinely needed. 
- **Backup portfolio**: (A) main + perp-side consumer anti-wick/liquidation product on **Phoenix** (no paid partner; no pm-AMM); (B) **combined perp+pm-AMM** wick-shield/protection (main + Phoenix + pm-AMM; higher novelty, higher risk); (C) **Friend/community Bet-Vaults** consumer app on pm-AMM. 

## Why it wins (Judgement, grounded in Facts)
- **Real user + painful workaround + real product**: verifiable-resolution + liquidity pain (pm-AMM no oracle; "almost nobody can fund the market"; Phantom-Kalshi; Foresee sunset; informal bets). 
- **Working end-to-end + <90s + no-bridge/burner**; proof not slides. 
- **Reason belongs on Solana**: atomic on-chain solvency/settlement + speed/cost + pm-AMM on Solana + wallet-native; honest. 
- **Quality of execution + intentional design** (AGENTS §4/§7; not generic AI UI). 
- **pm-AMM bounty maximally satisfied**: core + not mock + repo + demo + **traction** + **why pm-AMM** (uniform LVR vs orderbook/LMSR/CPAMM/parimutuel + what it enables) + narrative + depth + today + standalone. **Fills PREDICT's own admitted gaps** (resolution + liquidity + retention) → sponsor interest. 
- **Originality vs crowd**: explicit "what's new" vs ~187 + World/Jupiter + pm-AMM reference + Stocklana + Mar-2026. 
- **Composed sponsor stack** (necessary jobs) + honesty + proof + standalone. 

## Why it could lose (Judgement)
- **Originality-vs-crowded** (187 pm-AMM/perp entrants). 
- **No proven real on-chain traction** in window (bounty biggest weight). 
- **Resolution correctness** risk; pm-AMM risks (no oracle default; manual; LVR; sum-to-1; not audited; single-key; PoC). 
- **Partner-clone** read; **"not real user"** read; **scope/feasibility**; **weak execution/design**; **hidden prior work**. 

## Runner-up + exactly why it lost
**Runner-up: S4 — combined perp + pm-AMM "WickShield / liquidation protection for Phoenix perps."** Highest **originality** + real pain + both tracks + composed sponsors. **Lost to S1 because**: **Feasibility reviewer VETO** — **≥2 high-risk unknowns on critical path** (pm-AMM **and** Phoenix **and** verifiable-liquidation **and** protection/risk economics + keeper), violates **AGENTS.md §20 "at most one high-risk unknown"**; insurance correctness; **can't guarantee winning end-to-end + real proof + traction in window**; more execution risk than reward vs the already-strong pm-AMM core. **(Kept as backup/combined fallback.)** 

**Close second behind S1**: **S2 Friend/community Bet-Vaults** (feasible + pm-AMM-native + real pain) — lost on **weaker novelty + traction-limited + Foresee-sunset caution + narrower scope.** 

## Assumption that matters most + how to test
**Judgement**: **"We can deliver real on-chain traction + verifiable resolution + pm-AMM core in-window, and judges see it as a real novel product, not another pm-AMM demo."** 
**Test before/early in build (AGENTS.md §20 + Phase 12 spike)**: 
1. **Spike (riskiest unknown; first tasks)**: stand up `@pm-amm/sdk` on devnet; create market; crowd-commit; swap with **exact quoting** (accrual rescale; 2%; minOut; units); **resolution adapter** (Pyth/Chainlink price market auto-resolve + dispute fallback); claim; verify txs on explorer. **Pass/fail + fallback recorded.** 
2. **Traction micro-test**: real devnet (and small mainnet if safe) users doing create/fund/trade; capture **on-chain numbers**; ship a live app; show counts. 
3. **Novelty check**: write the one-sentence + "what's new vs World/Jupiter/PREDICT/current entrants"; sanity-check with a target user + sponsor mentor. 
4. **Resolution safety check**: test manual vs oracle vs dispute paths; ensure no mocked core; honest disclosure. 

## Rule risk (see RULES.md; none currently disqualifying)
- **Work must be built during hackathon; only new/hackathon-built scored; disclose reused OSS + what's new.** Our fresh-build + plan-level discovery complies. Event already LIVE; submission must still be built in-window. 
- **"At least one link"** + our public repo + live + proof. **No video mandate** (not planned). **No AI-disclosure rule** (we disclose anyway per §12/§23). **No secrets.** 
- **pm-AMM bounty eligibility** + **≤3 sponsor tracks** + not-forced. 
- **Conservative notes**: per-place split not on event page (secondary+X; confirm); "3 tracks" vs listing; World live vs cached; **submission form fields require login → read live at Gate 3**; confirm rules with organizers (non-blocking); **pm-AMM not audited + no oracle + manual resolution + single-key + LVR + PoC** disclosures. 
- **No hard disqualification in current plan.**

---

**GATE 1 — DIRECTION READY FOR APPROVAL.**
