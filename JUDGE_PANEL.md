# JUDGE PANEL REVIEW — Phase 5

Four INDEPENDENT reviewers; scores kept separate (NOT averaged in advance); coarse 1–10; honest; any reviewer may **veto** with reason. Labels: Judgement (scores/opinion) + grounded Facts. Reviewers score against **event's actual criteria** (single Q + per-sponsor) + FOUNDER + AGENTS.

**Reviewer roles**: 
- **GJ** Generalist finalist judge (founder/VC/protocol engineer): top-10? uses event criteria. 
- **SJ** Sponsor judge for **target partner PREDICT pm-AMM/Spark**: integration necessary + deep + repo holds up? (+ note other sponsors where relevant). 
- **OR** Originality reviewer: vs recent finalists (Stocklana; Mar-2026 Prediction; Radar; current 187 entrants) + sponsor winners + existing products. Is core claim NEW? 
- **FR** Feasibility reviewer (senior engineer): can WE build winning end-to-end + work? where breaks? (Our team = AI-assisted; must be honest; new tech = pm-AMM SDK + resolution + crowd-vault + wallet; event window; no new blockchain code required.) 

Opportunities scored: **S1 (recommended)**, S2, S3, S4, S5. 

---

## S1 — Consumer verifiable-resolution + crowd-liquidity pm-AMM app

### GJ — Generalist finalist judge
- Scores (1-10): **Problem/user 8 · Real product 7 · Working end-to-end 7 · Belongs-on-Solana 8 · Quality execution 7 · Originality 6 · Standalone/why-now 7.** 
- Strongest assumption: a sharp consumer wedge + verifiable resolution + on-chain traction can make a general pm-AMM app "a real product people will actually use," beating the crowd. 
- Weakest assumption: **real on-chain traction in a short window** + not just "another prediction market." 
- Biggest competitive threat: **World / Jupiter Prediction / Polymarket-aggregation + ~187 crowded pm-AMM entrants + PREDICT's own reference app.** 
- Biggest reason it could LOSE: judges see it as **another pm-AMM demo** without enough novelty + no proven users. 
- Biggest reason it could WIN: **real product + verifiable resolution + crowd liquidity + traction proof + clean UX + pm-AMM depth + honesty.** 
- Veto? **No veto, conditional**: must clearly establish novelty vs crowd + show real numbers; "not a mock; end-to-end; real user." 

### SJ — Sponsor judge (PREDICT pm-AMM / Spark)
- Scores: **pm-AMM core (not side/mock) 9 · working repo + short demo 8 · Traction biggest-weight 6 · Why pm-AMM vs alternatives + what it enables 8 · Narrative 7 · Depth of integration 8 · Product today end-to-end 7 · Standalone potential 7.** 
- Strongest assumption: pm-AMM is central + we fill its admitted gaps + we can show on-chain traction. 
- Weakest assumption: **traction weight** — real on-chain users/trades/volume/fees on pm-AMM in the window. 
- Biggest competitive threat: a team with more users; PREDICT's own roadmap; simpler thin pm-AMM app with more traction. 
- Biggest reason it could LOSE: **no measurable on-chain traction** or pm-AMM not truly core. 
- Biggest reason it could WIN: **deep pm-AMM + gap-filling + traction + compelling standalone.** 
- Veto? **No veto, conditional**: pm-AMM must be core, not mock; eligibility bar; honest numbers; public repo; short demo. 

### OR — Originality reviewer
- Scores: **Core-claim newness 6 · Differentiation vs crowd 6 · Not-repeat-of-recent-winner 8 · Novel-mechanism-inside-product 7.** 
- Strongest assumption: verifiable resolution + crowd-liquidity + retention in one pm-AMM consumer app is a distinct combination. 
- Weakest assumption: each piece exists elsewhere; combination + execution must be genuinely better, not just bundled. 
- Biggest competitive threat: existing pm-AMM apps + World (oracle) + commitment-vault tooling + accuracy games + social markets. 
- Biggest reason it could LOSE: **not clearly new enough** / "another prediction market." 
- Biggest reason it could WIN: **sharp one-sentence + unique wedge + proof; not copying partner.** 
- Veto? **No veto, conditional**: need an explicit "what's new" vs crowd + partner + prior winners; not a Stocklana/PreCall/pm-AMM repeat. 

### FR — Feasibility reviewer (senior engineer)
- Scores: **Can build winning end-to-end 7 · Tech risk managed 6 · Novel-tech-one-high-risk rule 7 · Proof achievable 8 · Time/window 6.** 
- Strongest assumption: `@pm-amm/sdk` + devnet + burner + a resolution adapter + commitment vaults are stable enough; we prototype spike first. 
- Weakest assumption: **resolution correctness + quoting accuracy + real traction pipeline in a short window.** 
- Biggest competitive threat: n/a (feasibility): **pm-AMM quoting gotchas (accrual/rescaling; SlippageExceeded 6007; sum-to-1; 2% fee; unit human-vs-raw; Buffer polyfill; one web3.js; ESM/CJS); no oracle; manual resolution risk; not audited; sum-to-1 drift; single-key upgrade; LVR; RPC rate limits; devnet public 429.** 
- Biggest reason it could LOSE: a **blocking pm-AMM SDK/resolution bug** or inability to generate real traction + scope creep. 
- Biggest reason it could WIN: **core already exists (PREDICT open-source + kit + reference app); we add product layer + resolution + UX + proof; spike de-risks; honest.** 
- Veto? **No veto, conditional**: **ONE high-risk unknown on critical path (pm-AMM + resolution integration); spike first; fallback design recorded.** 

---

## S2 — Friend & community bets (Bet Vaults)

### GJ
- Scores: **Problem 7 · Real product 6 · End-to-end 7 · Solana 8 · Quality 6 · Originality 6 · Why-now 6.** 
- Strongest assumption: escrow + verifiable settlement solves friend-bet trust. Weakest: **traction + novelty vs S1 + Foresee sunset.** Threat: pm-AMM Bet Vault + Polymarket friend + social apps; **Foresee sunset**. Lose: niche + small traction + repeat. Win: real pain + Solana escrow + simple. **Veto? No.** 
### SJ
- Scores: **pm-AMM core 8 · repo/demo 7 · Traction 5 · Why pm-AMM 7 · Narrative 6 · Depth 7 · Product today 7 · Standalone 6.** 
- Weakest: traction in small groups. Threat: traction-weighted bounty favors broader app. **Veto? No, conditional.** 
### OR
- Scores: **newness 5 · differentiation 5 · not-repeat 7 · novel-mechanism 7.** Weakest: Bet Vault is pm-AMM native; app-level novelty modest. **Veto? No.** 
### FR
- Scores: **build 8 · risk 8 · one-high-risk 8 · proof 8 · time 7.** Weakest: settlement + void + allowlist correctness. **Veto? No.** 

---

## S3 — Accuracy-rewarded forecasting game on pm-AMM

### GJ
- Scores: **Problem 6 · Real product 5 · End-to-end 7 · Solana 7 · Quality 6 · Originality 5 · Why-now 6.** 
- Strongest: retention + verifiable accuracy. Weakest: **"just a game" vs real product + traction.** Threat: PreCall/UPDOWN/YesSOLNo/scoring apps. Lose: shallow game framing. Win: retention + novelty. **Veto? No.** 
### SJ
- Scores: **core 8 · repo 7 · Traction 6 · Why 7 · Narrative 6 · Depth 7 · today 7 · standalone 5.** Weakest: standalone potential if pure game. **Veto? No.** 
### OR
- Scores: **newness 5 · diff 5 · not-repeat 5 (PreCall scoring in Stocklana!) · novel 6.** Weakest: closest comparator PreCall + accuracy games. **Veto? No, conditional.** 
### FR
- Scores: **build 8 · risk 7 · one-high-risk 8 · proof 8 · time 7.** **Veto? No.** 

---

## S4 — Wick-shield / liquidation protection (Phoenix + pm-AMM)

### GJ
- Scores: **Problem 8 · Real product 6 · End-to-end 6 · Solana 8 · Quality 6 · Originality 8 · Why-now 7.** 
- Strongest: **real pain + combined perp+prediction + novelty.** Weakest: **complexity + insurance/risk + feasibility + traction.** Threat: risk vendors + Phoenix features + pm-AMM native + legal. Lose: too complex/infeasible + risk framing + no proof. Win: novelty + real pain + sponsor stack. **Veto? No veto; serious feasibility/risk concern.** (Not "security product" though; FOUNDER says don't bias security; this is protection/insurance wedge — still risk-heavy.) 
### SJ
- Scores: **core 8 · repo 6 · Traction 5 · Why 8 · Narrative 7 · Depth 7 · today 5 · standalone 6.** Weakest: traction + end-to-end in window. **Veto? No, conditional.** 
### OR
- Scores: **newness 8 · diff 8 · not-repeat 9 · novel 8.** **Veto? No.** 
### FR
- Scores: **build 5 · risk 4 · one-high-risk 4 (TWO+ high risks: pm-AMM + Phoenix + resolution + risk engine!) · proof 6 · time 4.** 
- Weakest + biggest risk: **violates AGENTS.md §20 "introduce at most one high-risk unknown"; insurance correctness; keeper; oracle; economics; inability to prove in window.** 
- **VETO (FR)**: too many high-risk unknowns on critical path for this window; can't guarantee winning end-to-end + real proof. Recommend keep as **backup/combined fallback**, not primary. 

---

## S5 — Consumer perp risk/anti-wick tool on Phoenix

### GJ
- Scores: **Problem 8 · Real product 6 · End-to-end 7 · Solana 7 · Quality 6 · Originality 5 · Why-now 6.** Weakest: thin-wrapper + no paid partner + incumbents. Threat: Basis + Phoenix + Solflare + perp tools. **Veto? No.** 
### SJ (note: sponsor here = Phoenix, not target PREDICT; no paid partner for S5)
- Not PREDICT-eligible; Phoenix-participation only. Weakest: thin-wrapper. **Veto? No.** 
### OR
- Scores: **newness 5 · diff 5 · not-repeat 6 · novel 5.** **Veto? No.** 
### FR
- Scores: **build 7 · risk 7 · one-high-risk 8 · proof 8 · time 7.** **Veto? No.** (Feasible; but no paid partner + thin.) 

---

## Cross-cutting (Judgement)

- **Best on GJ + paid-partner + originality + feasibility combined = S1.** S4 highest novelty but **FR veto**. S2/S3/S5 feasible but weaker GJ/originality/traction. 
- **Recurring conditions for S1 to win**: novelty explicit vs crowd; **real on-chain traction**; pm-AMM core + depth; verifiable resolution done safely; consumer UX <90s; honesty; proof; **one high-risk spike**. 
- **Recurring risks**: originality-vs-187; traction; resolution correctness; pm-AMM risks; partner-clone; not-real-user; scope. 
