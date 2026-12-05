# OPPORTUNITIES — Phase 4

Raw ideas from **user problems, behavior shifts, newly possible workflows** (not installed tech; FOUNDER §1/§2). Then cut to 5–6 strongest + why others died. Avoid FOUNDER §5 defaults unless evidence. 

**Key evidence anchors** (Fact, from RESEARCH/COMPETITIVE/WINNERS + SandBase): real-user + working end-to-end + Solana-reason + quality (EVENT judging Q); pm-AMM **admitted gaps** (no oracle/dispute, manual resolution, liquidity bootstrapping, LVR, sum-to-1, noise; PREDICT §5/§7 + kit); **traction-weighted** pm-AMM bounty; consumer simplicity/no-bridge demand; **wick/liquidation** pain on Phoenix/Jupiter; **"almost nobody can fund the market"**; **Foresee sunset**; **Phantom-Kalshi trust**; **Drift hack**; **Phoenix 247/317 lose**; **Horagon bot-vs-human**; **Pregame/Radar sports**; **Stocklana** consumer wins; **CRESCO/Xorr** boundaries+agents; **perp graveyard**. 

---

## Phase 4a — RAW IDEAS (10; not tech-first)

1. **R1 Verifiable-resolution market layer.** Users today trust a single creator to resolve a prediction market; many apps die or get robbed when resolution is opaque (pm-AMM no oracle; Phantom-Kalshi; Foresee sunset). **Newly possible**: pm-AMM has no oracle — attach verifiable oracle adapters (Pyth/Chainlink price markets auto-resolve), dispute window, permissionless fallback, AI/multisig resolver; surface clearly. Real user: anyone creating/trading markets who fears unfair resolution. *(pm-AMM itself invites this; World uses Chainlink.)*
2. **R2 Crowd-bootstrapped liquidity markets.** "Anyone can ask a question about the future. Almost nobody can fund the market for it." Market creation needs seed liquidity; today creators must fund alone. **Newly possible**: pm-AMM **Commitment Vaults** (crowd commits before launch; committers become LPs; refund if target unmet; multi-outcome; Bet Vaults) + UX. Real user: communities + small creators who can't fund $50–$250 alone.
3. **R3 Consumer pm-AMM market app + accuracy rewards.** Retail wants simple yes/no markets + trust + retention; apps get noisy; accuracy unrewarded. **Newly possible**: pm-AMM + clean no-wallet/burner UX + bot-vs-human labeling + **accuracy scoring + LP-fee rewards + retained "who was right"**. Real user: casual + committed predictors.
4. **R4 Friend & community bets (1v1 / small-group pools).** Friend bets are informal cash/IOU; scams; no escrow; losers don't pay. **Newly possible**: pm-AMM **Bet Vaults** (commit; launch; resolve; settle; claim; allowlist; void/refund; optional AMM) + escrow + verifiable outcome + Solana. Real user: friend groups, communities, creators. (Careful: Foresee sunset; traction-limited.)
5. **R5 Wick-shield / liquidation protection for Phoenix perps.** Perp traders lose on wicks; stops fill late; high leverage; Phoenix 247/317 lose; Jupiter $96m/day liquidated. **Newly possible**: consumer insurance/protection priced transparently + verifiable on-chain liquidation data + Phoenix integration + (optionally) pm-AMM-priced protection. Real user: Phoenix/Solflare perp traders afraid of liquidation. *(combined perp+prediction; complexity.)*
6. **R6 Consumer perp risk / anti-wick tool on Phoenix.** Users can't size/watch/stop properly; confusion; fragmentation. **Newly possible**: pre-trade sizing + liquidation-distance + funding + auto-deleverage + alerts on Phoenix; consumer UX; no-bridge (Solflare-style); real Phoenix integration. Real user: retail perp trader. *(perp backup; incumbents adding features; no paid partner.)*
7. **R7 Perp-outcome prediction market.** People want to bet on price/perp outcomes; separate perp + prediction apps fragment. **Newly possible**: pm-AMM prediction market on Phoenix perp price/funding/liquidation outcomes + verifiable resolution; combined. Real user: perp traders + predictors. *(combined; density; complexity.)*
8. **R8 Bot-vs-human verified markets.** Market noise; can't tell real people from bots; "how much activity is real people?" **Newly possible**: on-chain proof + labeling real vs bot swaps + verified-human participation on pm-AMM. Real user: serious traders + LPs + judges. *(niche novelty; traction-limited.)*
9. **R9 Real-people accuracy leaderboard + copy-forecasting.** Copy-trading exists; forecasting accuracy unverified; social prediction sunset. **Newly possible**: verifiable on-chain accuracy + copy a proven forecaster's pm-AMM positions. Real user: social traders. *(density; retention; copy-trading competitors.)*
10. **R10 Solana-native event markets.** "Every X is a market"; sports/news; Solana ecosystem events (unlocks, upgrades, launches, hackathon outcomes...) unmarked. **Newly possible**: pm-AMM + verifiable on-chain outcomes + consumer UX. Real user: Solana participants + event bettors. *(niche; oracle; regulatory.)*

---

## Phase 4b — CUT TO 5–6 STRONGEST + why others died

### Survivor S1 — Consumer verifiable-resolution + crowd-liquidity pm-AMM app  *(RECOMMENDED — see RECOMMENDATION)*
Folds **R1 + R2 + R3**. One consumer product on **PREDICT pm-AMM**: create a market, crowd-bootstrap liquidity (commitment vault), trade, **verifiable resolution** (oracle adapter for price/on-chain-outcome markets; dispute/fallback for subjective; not creator-only), accuracy + LP retention, proof. (working title TBD Phase 7.)

### Survivor S2 — Friend & community bets on pm-AMM (Bet Vaults)
**R4**. Sharp small-group wedge; pm-AMM Bet Vaults native; escrow + verifiable settlement + no-wallet. Weaker traction/novelty than S1; **runner-up candidate**. 

### Survivor S3 — Accuracy-rewarded forecasting game on pm-AMM
**R3 + accuracy**. Consumer retention; **closest recent comparators (PreCall/Stocklana, UPDOWN, YesSOLNo, scoring)**; risk = pure game framing weakens "real product" + traction. 

### Survivor S4 — Wick-shield / liquidation protection for Phoenix perps (+ pm-AMM)
**R5**. Highest novelty + real pain + uses Phoenix + pm-AMM + both tracks. Weaker feasibility in window + insurance complexity + risk framing; **strong backup / combined fallback**. 

### Survivor S5 — Consumer perp risk/anti-wick tool on Phoenix
**R6**. Real perp pain; Phoenix-native; **no paid partner; incumbents; thin-wrapper risk**. 

### Survivor S6 — Verified-resolution layer for pm-AMM + bot-vs-human
**R1 + R8**. Strong sponsor fit + admitted gap; but **infra-flavored** (not a clear consumer product; FOUNDER rejects infra-disguised-as-product); **fold resolution INTO S1** rather than standalone. 

---

## Phase 4c — why raw ideas died (the cuts)

- **Perp-DEX-only (new orderbook/margin/liquidation engine, R6 standalone)**: crowded; incumbents; perp graveyard + Drift hack; no paid partner; thin-wrapper risk → **downgraded to backup S5; not recommended.** 
- **Bare prediction-market app with no novelty**: ~187 entrants + pm-AMM density; no traction; originality → **merged into S1 with explicit novelty.** 
- **Social/X prediction market**: density (Predict Anywhere/Hunch/calloutmkt); **Foresee sunset** caution; noise; trust → **dropped.** 
- **Standalone resolution infra (R1 alone)**: real value but **not a product people use directly** → **folded into S1.** 
- **Pure LP/market-making dashboard**: FOUNDER rejects dashboard/analytics default; proof-over-marketing → **dropped** (LP retention folded into S1 as product feature, not a separate app). 
- **Copy-forecasting (R9)**: retention real; **density + trust + reliance**; → **note in S1 retention; not standalone.** 
- **Sports/event markets (R10)**: big audience; **regulatory + oracle + density** → **noted; not recommended without legal + oracle depth.** 
- **"AI agent + market" wrapper**: FOUNDER rejects generic AI wrapper; AI must add real workflow value → **not standalone; agents noted as a feature, not core.** 
- **Tokenized-stock products**: Stocklana just ran; Phoenix equity perps exist → **avoid.** 
- **Perp+prediction mega-combined (R7)**: novelty; **dilutes one wedge + feasibility** → **kept as S4 backup; not primary.** 
- **Bot-vs-human standalone (R8)**: novelty; **traction-limited; niche** → **folded into S1 proof; not standalone.** 

---

## COMPACT PROFILES — survivors (12 fields each)

### S1 — RECOMMENDED (working title TBD; identity drafted in RECOMMENDATION + Phase 7)
1. **One-sentence identity**: "Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right." 
2. **Target user**: consumer predictors + community creators + market-makers on Solana (specific: a Solana-native community member who wants to trade beliefs or run events without trusting a single resolver or funding liquidity alone). 
3. **Painful problem + current workaround**: prediction markets need liquidity + trustworthy resolution; today creators fund alone, a single admin resolves (pm-AMM no oracle; Phantom-Kalshi; Foresee sunset); users use Polymarket/Kalshi off-Solana or informal bets. 
4. **Why now**: pm-AMM on Solana mainnet + open SDK + **PREDICT bounty + event**; Chainlink + World; consumer no-wallet UX mature; Solana speed/cost. 
5. **Core experience + "oh, this is possible now"**: create → crowd-bootstrap liquidity in seconds → trade → **watch verifiable auto-resolution + check proof** → win/be scored; all on-chain, no bridge; <90s first trade. 
6. **Innovative wedge; why existing fall short**: pm-AMM + verifiable resolution + crowd liquidity + retention in one consumer app; others = manual resolution / thin pm-AMM demos / off-Solana liquidity / no retention. 
7. **Track + partner prizes; job each sponsor does**: main track + **PREDICT pm-AMM** (core engine; gap-filling; traction; $1k+raise; necessary). (RPC Helius/OrbitFlare infra-only; Solflare wallet; not forced.) 
8. **Required tech; what's new to us**: Solana TS + `@pm-amm/sdk`; wallet adapter + burner; oracle adapter; indexing reads; devnet; (design); event-store... **new tech to verify in spike (AGENTS.md §20): pm-AMM SDK quoting/resolution + a resolution adapter + commitment-vault flows.** 
9. **Proof**: public repo; program ID; deployed app; devnet+mainnet; **on-chain txs** (create/crowd-commit/swap/resolve/claim); **real on-chain traction numbers**; explorer; **verifiable resolution record**; no mocked core. 
10. **Distribution/retention/monetization**: consumer + community + Solana-native; **<90s first win**; accuracy retention + LP-fee retention; sharing; pm-AMM 2% fee + LP + protocol share; (post-hackathon standalone). 
11. **Why us**: research-driven; can build Solana + pm-AMM fast; honest proof; (Judgement; no false claims; note we are AI-assisted). 
12. **Closest prior winner/competitor; difference**: vs Stocklana pm-AMM entrants + World + Jupiter + Polymarket + pm-AMM reference app + **prior Prediction Markets Hackathon**; **we add verifiable resolution + crowd liquidity + retention + consumer proof, not a thin pm-AMM demo.** 
13. **Biggest risk + likely judge reaction**: originality-vs-crowded + **real on-chain traction in a short window** + resolution correctness + pm-AMM risks (no oracle default; LVR; not audited; sum-to-1; single-key) + feasibility; judge asks "real product + working end-to-end + traction numbers + why pm-AMM + what's new." 

### S2 — Friend & community bets (Bet Vaults)
1. "Friends + communities settle real-world bets in escrow; no IOUs; anyone can check." 2. friend groups + communities + creators. 3. informal cash/IOU bets; scams; loser-doesn't-pay; no escrow. 4. pm-AMM Bet Vaults native; Solana escrow; no-wallet. 5. commit→launch→resolve→settle→claim; <60s. 6. verifiable escrow + optional AMM + allowlist + void/refund; vs friend bets/off-chain. 7. main + pm-AMM (pm-AMM core; Bet Vaults). 8. pm-AMM SDK + wallet; **new tech verify: bet-vault flows.** 9. on-chain commits/claims txs; repo; app. 10. groups; small traction; fee-share. 11. (same honest base). 12. vs Foresee/Daiva/friend apps; **escrow + verifiable + pm-AMM + void**. 13. **Foresee sunset caution; traction-limited; novelty vs S1; retention.** 

### S3 — Accuracy-rewarded forecasting game on pm-AMM
1. "Trade on what you know; the market + verifiable scoring rewards who was right." 2. committed retail predictors + communities. 3. forecasting unrewarded; can't verify accuracy; noise. 4. pm-AMM + on-chain scoring + retention. 5. predict→see score vs crowd→win→retain. 6. verifiable accuracy + retention + pm-AMM; vs noise apps. 7. main + pm-AMM. 8. pm-AMM SDK + scoring; **new tech verify.** 9. on-chain records; scoreboard proof. 10. retention loop; sharing; fee-share. 11. (same). 12. vs PreCall(scoring)/UPDOWN/YesSOLNo; **not just game; real market + retention.** 13. **"just a game" risk; traction; overlap with S1.** 

### S4 — Wick-shield / liquidation protection (Phoenix + pm-AMM)
1. "Buy verifiable protection against getting liquidated on Phoenix; priced transparently." 2. Phoenix/Solflare perp traders; high-leverage. 3. wicks + stops + high leverage; Phoenix 247/317 lose; Jupiter $96m/day. 4. Phoenix on-chain + pm-AMM + verifiable liquidation data. 5. buy protection→auto-verify→payout on liquidation; novelty. 6. verifiable on-chain + transparent pricing + pm-AMM; vs no protection. 7. main (perp+prediction) + Phoenix + pm-AMM (combined). 8. Phoenix SDK + pm-AMM + keeper; **new tech verify + risk.** 9. on-chain liquidation + payout proof. 10. retention; fee; (careful insurance framing; not "security product"). 11. (same). 12. vs Basis/perp tools/no-insurance; **real pain + combined.** 13. **complexity; risk/insurance; feasibility; "not a security product"; competitor risk.** 

### S5 — Consumer perp risk/anti-wick tool on Phoenix
1. "See liquidation risk + wick exposure + size safely on Phoenix, no bridge." 2. retail Phoenix/Solflare perp trader. 3. risk literacy + fragmentation + wicks + sizing; Phoenix lose. 4. Phoenix on-chain + no-bridge. 5. pre-trade sizing + liquidation-distance + funding + alerts. 6. consumer + no-bridge + real Phoenix; vs CLI/CEX. 7. main perp + Phoenix (no paid partner). 8. Phoenix SDK + wallet; **new tech verify.** 9. on-chain proof; repo; app. 10. retention. 11. (same). 12. vs Basis/Phoenix risk/Solflare; **thin-wrapper risk.** 13. **no paid partner; incumbents; not pm-AMM.** 

### S6 — Verified-resolution + bot-vs-human (folded into S1)
See S1. Standalone not recommended (FOUNDER infra). 

---

## Reality check vs FOUNDER §5 + event
- NOT defaulting to dashboard/analytics-portal/internal tool/generic AI wrapper/chatbot/CRUD/thin protocol demo/tokenized ordinary product/infra-disguised/security product/AI+database. S1 is a **consumer product** with real workflow + novelty + proof. 
- **"Real product people will actually use"** centered. 
- **Not copying PREDICT/World/Phoenix/Jupiter**; building ON PREDICT. 
