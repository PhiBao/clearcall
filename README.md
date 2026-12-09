# Clearcall

**Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right.**

Live app: **https://clearcall-app.fly.dev** (Fly, min-machine 0 / cold-start; Vercel mirror: https://clearcall-app.vercel.app) · Agent guide: `/llms.txt` · MCP: `POST /api/mcp` (tools: list_markets, get_market, propose_resolution, mint_evidence, submit_resolution, agent_scan)
Repo: **https://github.com/PhiBao/clearcall** (public) · PREDICT pm-AMM · Solana · **devnet judge path (no real funds)**

## Try it in 60 seconds
1. Open the live app (no login). Use the **test-only burner** or connect a Solana wallet. **Devnet only.**
2. On devnet, click **Get devnet mUSDC + SOL (free faucet)** (PREDICT; 1000 mUSDC + SOL; no real funds) — or read-only **Discover → Proof** with no wallet.
3. By default you trade from the injected pre-funded demo burner (devnet test funds, check-and-refill on init). **Trade** a market (exact pm-AMM quote + fee + slippage + tx) — your burner auto-funds once, or tap **Buy with shared demo wallet** (pre-funded devnet wallet, server-signed, no setup; position belongs to the shared wallet) — **or Create** one / **Crowd-fund** a vault, then check **verifiable proof** on a block explorer. Under 90 seconds.

## Proof (most important links)
- pm-AMM program (not a mock): `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (devnet + mainnet; open-source MIT; `@pm-amm/sdk`; 34 instructions; on-chain solvency; `winningSide`).
- **Proof page**: `/proof`. **Traction**: `/api/traction` (real on-chain; never invented). 
- On-chain **create / commit / swap / resolveMarket / claimWinnings / claimLpResiduals** txs on explorer (devnet; see app). **1 winning token = 1 USDC; `YES+NO` redeem 1:1; no settlement fee; 2% swap fee split 50/50.**
- PREDICT: https://predict-pm-amm.dev · https://github.com/sparkfun-labs/pm-amm · https://metadao.fi/decisions/predict-002

## Product
- **What**: consumer **verifiable-resolution + crowd-bootstrapped-liquidity + retained-accuracy prediction-market app on PREDICT pm-AMM (Solana).**
- **Who**: consumer predictors + community creators on Solana (e.g. a community member running transparent group predictions / trading beliefs without trusting one admin or funding liquidity alone).
- **Problem**: prediction markets need liquidity + trustworthy resolution; today creators fund alone; one admin resolves (pm-AMM no oracle + manual); off-Solana liquidity; social sunsets; wallet/bridge friction.
- **Value**: create + crowd-fund + trade + verifiable settle + accuracy + proof, on-chain, <90s, no bridge, no-wallet start, honest.
- **Why now**: pm-AMM mainnet + open SDK + PREDICT bounty + this event + Chainlink/World + no-wallet UX + Solana.
- **Key insight**: pm-AMM commoditized the AMM; scarce = trustworthy consumer experience + verifiable resolution + liquidity bootstrapping + retention. PREDICT says so.

## User experience
- **Primary workflow**: Discover/verify → Trade → (Create + crowd-fund) → Resolve → Claim + accuracy.

![Market lifecycle on pm-AMM: create, fund, trade, resolve, then claim](docs/diagrams/transaction-flow.svg)

- **Activation**: no-wallet burner / connect; <90s first trade + on-chain tx.
- **Interactions**: exact pm-AMM quote + fee + price impact + slippage + min-out; claim; crowd-commit; verifiable resolution + evidence + dispute; proof; retention. 
- **Differentiation**: not a thin pm-AMM demo; verifiable + crowd + retained + consumer + honest; not cloning World/Jupiter/Polymarket/PREDICT.

## Innovation
- Verifiable community markets **without** trusting one resolver or funding liquidity alone; pm-AMM **uniform-LVR + dynamic liquidity + commitment vaults + on-chain proof + transparent + optional verifiable resolution + retention** made consumer-simple. **Not "it uses AI/blockchain."** 
- **Honest**: pm-AMM itself has **no oracle + manual resolution + not audited + LVR + sum-to-1 + single-key + PoC**; we don't claim trustless-oracle; optional adapter + dispute disclosed; **not insurance.**

### Why pm-AMM (not orderbook / LMSR / constant-product / parimutuel)

- **Uniform LVR**: pm-AMM liquidity is time-decayed (`L_eff = L0·sqrt(T-t)`) so expected LP loss to arbitrage is a constant fraction regardless of price — matched to outcome tokens whose volatility rises near 50% and expiry, where CP/LMSR LPs bleed unevenly and can be wiped at expiry.
- **Continuous LP yield + solvency**: dynamic withdrawal releases value to LPs over time; every swap enforces on-chain vault solvency; settlement is exactly 1 winning token = 1 USDC.
- **Crowd bootstrapping**: commitment + bet vaults let a community fund liquidity before launch (committers become LPs, refunds if unmet) — an orderbook or parimutuel flow cannot launch tight, funded markets permissionlessly in one primitive.

![Crowd bootstrapping through a pm-AMM commitment vault: commit YES/NO, launch permissionlessly if the minimum total is met, otherwise refund, and committers become LPs](docs/diagrams/crowd-liquidity.svg)

- **What Clearcall adds**: consumer UX, exact-quote ticket, transparent evidence records, optional advisory price reads, and scoped traction reporting on top of that engine. Not a re-implementation.

### Seeded devnet traction (real txs, test money)

Seeded 2026-12-06 via `scripts/seed-clearcall.cjs` (builder wallet, devnet mUSDC — no cash value):

- 6 seeded markets: `SOL above $65 by Dec 7`, `SOL above $70 by Dec 9`, `BTC above $100k by Dec 31`, `first seeded market resolves by Dec 8`, lifecycle `SOL above $50 at resolution?` (resolved YES, claimed), and agent market `SOL above $50 at resolution?` resolved by the agent (memo + resolve txs on `/proof`).
- Swaps: builder 5, tester wallets 2 (fresh devnet wallets funded with builder-sent SOL + faucet mUSDC). Total seeded swaps: **7**, plus creates/resolves/claims recorded as signatures on `/proof`.
- Counts on `/proof` + `/api/traction` are scoped to builder-authority markets and labeled; global devnet counts are shown separately as noise/context. No organic mainnet users are claimed.

### Agent-native resolution (Resolution & evidence)

For Clearcall-seeded markets the server agent (`/api/agent/resolve`, UI on Resolution page) can, with no wallet popup:

1. **Propose** — read the market on-chain, parse templated price questions (`SOL above $STRIKE`), fetch CoinGecko price, build an evidence bundle + SHA-256 hash.
2. **Mint evidence** — submit the hash as an on-chain memo transaction (durable, explorer-checkable).
3. **Submit** — only when expired, templated, and the agent wallet is the market authority: call `resolveMarket` with the price-derived side.

![Resolution trust model: pm-AMM has no oracle and resolves manually, the Clearcall layer adds evidence, a named resolver and a dispute window, an optional adapter reads a price for price markets, and on-chain winningSide is the truth](docs/diagrams/trust-resolution.svg)

Safety bounds are enforced server-side (templated questions only, expired only, authority must match, `AGENT_ALLOW_SUBMIT=true` gate). Demoed end-to-end on devnet: agent market `6ntyaVSs…` resolved YES with memo `4HNwK6Fz…` + resolve `yTssrvkV…` (SOL $61.23 vs $50 strike). Payout is honest: pm-AMM has no separate resolver reward; on seeded markets the agent/builder is creator and accrues the creator half of the 2% swap fee automatically. Runtime secrets are read via `lib/env.ts` (dynamic lookup) because static `process.env` reads are inlined at build time by Next/Webpack.

## Hackathon relevance
- **Event**: Solana Foundation "Perps and Prediction Markets" (hackathons.solana.com/hackathons/perps-and-prediction-markets). **Selected track: main track (prediction + consumer; what's-new).** 
- **Partner prize applied for: PREDICT pm-AMM (Spark)** — only paid partner; **pm-AMM core not mock; repo + short demo + real on-chain traction; gap-filling; $1k + raise**. (≤3; no forcing; infra-only RPC + read-only data.) 
- **Sponsor integration map** (what + exact files):
  - **PREDICT pm-AMM**: `lib/pmamm/*`, `lib/pmamm/pm-amm-helpers.ts`, `app/discover`, `app/market/[id]` (+ `components/ClaimsPanel.tsx`), `app/create`, `app/crowd-fund`, `app/resolve`, `app/proof`, `app/api/traction`, `lib/traction/clearcall.ts`, `scripts/seed-clearcall.cjs`. Program `GV1FMGHRY...`. Necessary core. 
  - **RPC**: public devnet by default (`lib/solana/*`); server traction tries candidates in order (`app/api/traction/route.ts`). Helius/OrbitFlare keys, if set in server env, are candidates there; the client never holds keys. 
  - **CoinGecko**: `app/api/proxy/coingecko` — used by the resolve page price check (advisory read appended to evidence; never auto-resolves). **NEAR AI**: `app/api/ai/draft` — optional question drafting on Create; works without it. Other data stubs were removed rather than claimed. 
  - **Solflare/World/Phoenix**: wallet connect / reference only; not cloned and not required. 
- **Judging criteria** ("could this be a real product people will actually use? real user + working end-to-end + belongs-on-Solana + quality execution + what's-new; pm-AMM bounty traction+depth+why+narrative+standalone"): addressed in product + proof + this README. 
- **What's new built during hackathon vs reused**: **built fresh** consumer app + integration + verifiable-resolution UX + crowd-liquidity + retention + proof + tests; **reused (disclosed MIT)**: `@pm-amm/sdk`, PREDICT pm-AMM program, Solana libs, RPC/data providers, Next.js. **No prior Clearcall.**

## Provenance
- **AI tools**: **AI-assisted** (code + Juice-1 design brief for UI/UX direction, adapted to real pm-AMM data); disclosed; honest; no fake. Event has no AI rule; we disclose anyway.
- **Built during hackathon vs reused**: above. 

## Architecture
- **Backend decision**: **no custom backend core; no Rust; no own on-chain program; no own token; no DB-core.** Frontend + existing **pm-AMM** + Solana RPC + wallet + read-only data + **minimal serverless edge** (`app/api/*`: secret-protected proxies + optional keeper + traction + optional AI); **chain = truth.** TS. 
- **Frontend**: pnpm + TS + React19 + Next15; **`@pm-amm/sdk@0.2`, `@solana/web3.js@1.98`, `@anchor-lang/core`, `@solana/spl-token`, wallet-adapter, burner`.** 
- **On-chain**: PREDICT pm-AMM. **Resolution**: `lib/resolution` (+ local evidence records).

![Clearcall architecture: the user signs in the Next.js app, Solana RPC feeds the PREDICT pm-AMM program, and the serverless edge holds server-only keys](docs/diagrams/architecture.svg)

## Running
- Node22 + pnpm. `pnpm install` → `cp .env.example .env` (fill server-only; **never commit**) → `pnpm dev`. 
- **Env names** (`.env.example`; no values): `SOLANA_RPC_URL`, `SOLANA_RPC_URL_FALLBACK`, `SOLANA_CLUSTER`, `NEXT_PUBLIC_SOLANA_CLUSTER`, `PM_AMM_PROGRAM_ID`, `NEXT_PUBLIC_PM_AMM_PROGRAM_ID`, `PM_AMM_USDC_MINT`, `PM_AMM_FAUCET_URL`, `NEXT_PUBLIC_APP_URL`, server-only `HELIUS_API_KEY`,`ORBITFLARE_API_KEY`,`CHAINSTACK_API_KEY`,`COINGECKO_API_KEY`,`NANSEN_API_KEY`,`SOSOVALUE_API_KEY`,`NEAR_AI_API_KEY`,`RESOLVER_PRIVATE_KEY`,`CRON_SECRET`. **No secrets in repo.** 
- **Dev**: `pnpm dev`. **Test**: `pnpm test`. **Typecheck**: `pnpm typecheck`. **Lint**: `pnpm lint`. **Build**: `pnpm build`. **Deploy**: `vercel deploy --prod`. 
- **Devnet**; PREDICT faucet; burner; no real funds. **Don't paste mainnet secret keys anywhere.**

## Demo
- Live app. Judge no-real-funds. **No video.** 

## Verification — honest
- **Implemented + real + live + onchain + externally verifiable**: pm-AMM create/fund/trade/resolve/claim (devnet txs); proof; not mocked core. 
- **Mocked/simulated**: **none for core**; demo fixtures labeled (devnet test mUSDC + burner + seeded markets + cached reads) not fake functionality; **devnet ≠ mainnet; not audited; not trustless; honest known issues.** 
- **Tests**: `pnpm test` (quoting honesty + resolution honesty). 

## Security + reliability
No secrets; read-only; tx safety; slippage; authority; failure states; **not audited; pm-AMM disclosed; honest; not insurance.** 

## Limitations + roadmap
MWP; pm-AMM not audited; no oracle on pm-AMM; manual + optional verifiable; RPC rate limits; optional proxy env in this env; accuracy partial; known issues. Post: mainnet after audit + resolution adapter + keeper + indexing + paid RPC; Spark; community markets; retention. 

## Hackathon
Clearcall · Solana Foundation perps/prediction · main + PREDICT · honest. **No submission by agent; Gate 3.**
