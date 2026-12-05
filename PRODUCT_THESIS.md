# PHASE 7 — PRODUCT THESIS

**Product name (working): `Clearcall`.** (Not PREDICT/World/Phoenix/Jupiter/Foresee; no token; not "AI..."; Solana-native.) Labels: Judgement + grounded Facts. 

## Product
- **One-sentence identity**: "Anyone can ask a verifiable future question; a pm-AMM prices it, anyone can fund it, anyone can check who was right." (`Clearcall`.) 
- **Target user**: consumer predictors + community creators + market-makers on Solana. **Specific initial user**: a Solana-native community member (e.g. in a Discord/X community or a creator) who wants to run a transparent group prediction / event bet, or trade beliefs, **without trusting one admin to fund liquidity or declare the winner, and without leaving Solana / bridging / installing a wallet to start.** 
- **Job-to-be-done**: turn "I think X will happen" into a real, tradable, verifiable market + settle it fairly + know my track record. 
- **Problem**: prediction markets need liquidity + trustworthy resolution; today creators fund alone; a single admin resolves (pm-AMM has no oracle; manual `resolveMarket`); users use Polymarket/Kalshi off-Solana or informal bets; social prediction sunsets (Foresee); wallet/bridge friction. 
- **Current alternative**: informal bets + escrow-by-trust; Polymarket/Kalshi (off-Solana liquidity); World/Jupiter (good but you don't run your own verifiable community market + crowd-liquidity + retention); pm-AMM reference app (demo-grade). 
- **Value proposition**: **create + crowd-fund + trade + verifiable settle + prove accuracy, all on-chain on Solana, <90s first trade, no bridge, honest proof.** 
- **Wedge**: **consumer pm-AMM + verifiable resolution + crowd-bootstrapped liquidity + retained accuracy/LP in one app.** 
- **Key insight**: pm-AMM commoditized the *AMM*; what's scarce is a **trustworthy end-to-end consumer experience + verifiable resolution + liquidity bootstrapping + retention** — PREDICT itself says so. 
- **Why now**: pm-AMM mainnet + open SDK + **PREDICT bounty + this event**; Chainlink + World; no-wallet UX; Solana speed/cost; added services (CoinGecko, Nansen, Chainstack, …). 
- **Why us**: research-driven; build Solana + pm-AMM fast; honest proof; (Judgement; **AI-assisted**, disclosed; not claiming unverified). 

## Experience
- **First action**: pick "Trade" or "Create". No-wallet path via **burner wallet** (auto-funded devnet; clearly labeled); or connect real wallet. 
- **Activation moment**: create/find a market → **fund or trade in one tap** → see price move on pm-AMM + **real on-chain tx link** + community funding. First win <90s. 
- **Primary workflow**: **Discover/verify → Trade → (Create + crowd-fund) → Resolve → Claim + see accuracy.** 
- **Interaction model**: consumer web app; guided; minimal jargon; **show odds + price impact + fee + payout**; no raw chain exposed; proof one click away. 
- **Emotional payoff**: "I made a clear call; it's provably fair; I can see who's actually right." 
- **Retention loop**: accuracy score + LP-fee retention + follow creators/communities + recurring markets. 
- **Sharing loop**: share market link; share resolved "I was right + proof"; community-run markets. 
- **Memorable element**: **"check who was right" — verifiable on-chain truth + transparent resolution**, not a black box. 

## Innovation
- **What becomes possible that wasn't**: verifiable community markets on Solana **without** trusting one resolver or funding liquidity alone; pm-AMM's **uniform-LVR + dynamic liquidity + crowd-commitment vaults** made consumer-simple + **transparent resolution evidence + permissionless checking** + retention. **Not "it uses AI/blockchain"** — the workflow itself (create→fund→trade→verify→settle→score) is newly reliable + cheap. 

## Architecture (follows `AGENTS.md` §9; decided in `build/ARCHITECTURE.md`)
- **Backend needed?** **No custom backend for the core consumer flow.** Frontend + existing **pm-AMM program** + Solana RPC + wallet + read-only oracle/data APIs suffice. 
- **Minimal serverless edge functions** (NOT a dedicated always-on backend) for **secret-protected reads** + **optional permissionless keeper** + **traction snapshot** + **optional NEAR-AI drafting**; **chain = source of truth**. 
- **Runtime**: **TypeScript / Node 22**; serverless edge (Next.js route handlers / Cloudflare Workers). **No Rust own program in MWP** (pm-AMM already deployed; can't modify; one-high-risk rule); optional resolver adapter documented. **No database for core**; optional cache. **Rejected**: dedicated Rust backend; own orderbook; own AMM; building on Polymarket/Kalshi; reusing World/Phoenix as venue. 

## Design direction (see `build/DESIGN.md`)
- **Audience**: consumer predictors + community creators on Solana; must feel trustworthy + simple + non-generic. 
- **Personality**: **calm, precise, evidentiary, slightly editorial**; "provably fair markets" not casino; not generic crypto dashboard; not AI-purple. 
- **Not "clean modern dashboard."** 
- **References (reference-informed originality; NOT copying; via taste-skill principles + real product UI; Inspo MCP unavailable in this env — noted)**: PREDICT pm-AMM reference app (functional reference only), **Phoenix** (precision + on-chain clarity), **Solflare** (consumer wallet simplicity), **World** (calm prediction UX), **Kalshi/Polymarket** (market clarity) for *principles*, editorial fintech. **No copying visual identity.** 
- taste-skill (`https://github.com/Leonxlnx/taste-skill`, MIT, v2.5.1) read; principles applied (one design system, real content, intentional, no slop, verified in real browser; landing vs product distinction; no shaders for this calm product; reduced motion; accessibility). **Not installed** (discovery). 

## Identity (Phase 7; finalize tokens in DESIGN.md; favicon plan)
- **Name treatment**: `Clearcall` wordmark; lowercase mark; no token. 
- **Mark**: a simple geometric **crosshair + clean probability tick** (orbiting odds) — original; not a generic globe/spark; readable 16px; single accent. 
- **Color**: restrained neutral base (deep ink + warm paper) + ONE accent (e.g. evidentiary teal/amber) + semantic YES/NO + verified green; no AI-purple; contrast AA. 
- **Favicon**: product mark SVG + 32/180 PNG; not framework default. 
