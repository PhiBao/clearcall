# RESEARCH — Perps and Prediction Markets (Solana Foundation hackathon)

Event slug: `perps-and-prediction-markets`
Primary source: https://hackathons.solana.com/hackathons/perps-and-prediction-markets
Hub rules: https://hackathons.solana.com/how-it-works
Research date: 2026-12-05 (event LIVE; today per environment clock = Sat Dec 05 2026, UTC)

Evidence labels: **Fact** (source URL) · **Inference** (reasoned from facts) · **Judgement** (opinion/score/estimate).

---

## 1. Event identity

- **Fact**: Title "Perps and Prediction Markets"; tagline "Long the future. $50K in prizes. One week to build perpetuals and prediction markets on Solana." Source: https://hackathons.solana.com/hackathons/perps-and-prediction-markets
- **Fact**: Host = Solana Foundation hackathon hub (hackathons.solana.com, launched Sept 2026 per Solana Compass). Source: https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon
- **Fact**: Status LIVE; launch tweet 2026-12-01T15:05:22Z @solana "The Solana perps and prediction markets hackathon is now live. With participation and judging from @phoenixtrade, @world_xyz, @solflare, and more. Time to start building." Source: https://x.com/solana/status/2127781103926952198
- **Fact**: Launch announcement on page header section "Launch tweet". Source: event page.
- **Fact (live counters, fetched 2026-12-05)**: Registered 1,563; Submissions 187; prize pool $51,000; submissions close Dec 8, 2026 in 3 days. Source: event page. (Counters drift; treat as snapshot. Other sources reported 1,115 registered on Dec 1. Source: https://cryptobriefing.com/solana-hackathon-perps-prediction-markets)
- **Fact**: Hub listing says "**3 tracks · Due in 3 days**". Source: https://hackathons.solana.com/hackathons (fetched 2026-12-05). **Discrepancy (recorded, not resolved)**: event page itself shows 1 main track + 1 paid sponsor bounty + 2 infrastructure "bounties" that explicitly say "Nothing to judge here"; hub says pick up to 3 sponsor tracks. See RULES.md.

## 2. Timeline / schedule (event's own)

- **Fact**: "Submissions close: Tuesday 8 December, 4:00pm ET". Source: event page. **Fact**: hub /how-it-works says 14-day build window from launch, "Pitch video 3 min max", "Technical video 5 min walkthrough", "Pick up to 3 tracks"; but THIS event says submissions close Dec 8 (7 days from Dec 1). Source: https://hackathons.solana.com/how-it-works + event page.
- **Fact**: "Judging: through 15 December. Winners announced here." Source: event page. **Fact**: hub says judging runs Dec 8→Dec 15; "Projects are private until after judging"; after judging builders can make projects publicly visible; winners always displayed. Source: /how-it-works.
- **Fact**: Opened 1 December 2026 at 4:00 p.m. ET (per secondary sources). Source: https://cryptobriefing.com/solana-hackathon-perps-prediction-markets ("The hackathon opened on December 1, 2026. Submissions close on December 8, 2026, at 4:00 p.m. ET.")
- **Fact**: Deadline in event timezone: **Tuesday 8 December 2026, 4:00 pm ET**. ET in December = EST = UTC−5 → **21:00 UTC**. (Corroborated by X post quoting "10pm WAT", WAT=UTC+1. Source: https://x.com/Web3AJ_/status/2128409630116024644)
- **Fact**: Local time here = **UTC** (`/etc/localtime` = Etc/UTC; `date` 2026-12-05). Local deadline = **2026-12-08 21:00 UTC**. (Inference: conversion arithmetic.)
- **Fact**: "Edits are allowed until submissions close"; "late submissions aren't accepted" (hub). Source: event page + /how-it-works.

## 3. What to build (event's own list)

**Fact** (verbatim-ish from event page "What to build"):
- **Perpetuals:** perp DEXs and order books, margin and risk engines, liquidations and keepers
- **Prediction markets:** new market designs, AMMs and market makers, resolution and oracles, tools for creating markets
- **Trading:** terminals, aggregators and routers, bots and agents, mobile trading
- **Infrastructure:** price feeds, data and analytics, risk dashboards, settlement
- **Consumer:** social and copy trading, markets inside the apps people already use
"Pick one wedge and make it excellent." Source: event page.
**Fact**: "Perpetuals and prediction markets already trade on Solana. Build what makes them better, easier or more useful." Source: event page.

## 4. Prizes

### Main track
- **Fact**: "**$50,000 main track prize pool** is awarded by the Solana Foundation." Source: event page.
- **Fact**: hub /how-it-works "Main track ... $100,000" for Stocklana-style generic page; NOT applicable here; event page authoritative = $50k. Source: event page. (A stale search snippet for this URL once showed $100k/50-30-20; NOT on the live page; discarded. Source check performed.)
- **Fact (split — event page does NOT publish it)**: Main track = **six ranked places** summing to $50,000: **1st $9,900 · 2nd $9,000 · 3rd $8,500 · 4th $8,000 · 5th $7,500 · 6th $7,100**. Corroborated by TWO independent secondary sources + X: 
  - https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon ("splits $50,000 across six main-track places, from $9,900 for first to $7,100 for sixth")
  - https://cryptobriefing.com/solana-hackathon-perps-prediction-markets ("split across six ranked prizes. First place takes $9,900, second place gets $9,000, and third place earns $8,500")
  - https://x.com/Web3AJ_/status/2128409630116024644 (full breakdown listed)
  **Judgement/conservative interpretation (AGENTS.md §23)**: treat exact per-place amounts as secondary-source claim; the hard fact is $50k pool for main track. Confirm split with organizers before relying on it. No rule difference for the build.
- **Fact**: "Winners are contacted through the site about payout." Source: event page.
- **Fact**: Hub: "Main-track winners are contacted by Solana Foundation for prize payout. Sponsor bounty rewards are sent from the onchain escrow flow to the winning wallet." + sponsors deposit USDC into onchain escrow. Source: /how-it-works.

### Sponsor bounties (event page, verbatim structure)
1. **Fact**: **"Best use of the pm-AMM by PREDICT"** (sponsor **Spark**, $PREDICT treasury; funded via MetaDAO futarchy proposal #002 https://metadao.fi/decisions/predict-002 ; source https://predict-pm-amm.dev + https://justspark.fun). Prize pool $1,000. **Eligibility**: "The pm-AMM must be a core part of the product, not a side feature or a mock. Working code with a public repo and a short demo." **Judging criteria (event's own, order preserved)**: **Traction (biggest weight)** "how many users did you actually bring? We judge real, on-chain results, not plans or projections: number of users, trades, volume, and fees generated on the pm-AMM. Show us the numbers." · **Why the pm-AMM** "show you understand the tech (docs). Explain why the pm-AMM works better for your product than other options (order book, LMSR, constant-product AMM, parimutuel…) and what it makes possible that they don't." · **Narrative** "why does this product matter, why now, and why will people care? A clear, compelling story that can attract users and backers." · **Depth of pm-AMM integration** "how central and well-built the integration is." · **Product today** "what works right now. A hackathon build doesn't need to be perfect, but it should work end to end." · **Standalone potential** "could this become a real project after the hackathon?" **Prize**: "If awarded, the prize is a **$1,000 investment** in the winning project (not a grant), plus support from the Spark team to raise up to **$25,000 on Backable**." "If no submission meets the eligibility bar, no winner will be selected." Support links: pm-AMM predict-pm-amm.dev · X @Predict_PM_AMM · Telegram t.me/sparkdotfun/4496 · Spark justspark.fun / @JustSparkIdeas. Source: event page.
2. **Fact**: **OrbitFlare — "Free RPC for All Hackathon Participants"**: Developer plan ($49/mo) free 7 days from hackathon start; sign up orbitflare.com, join Discord, open support ticket with account email + hackathon name; upgraded to Developer 7 days no card. "Nothing to judge here... Build on OrbitFlare and mention us in your submission if we helped." Docs https://docs.orbitflare.com · SDKs Rust/TS/Go. Ultra-low-latency RPC + real-time gRPC streaming (Yellowstone/Jetstream), Shredstream, 11 regions, 99.99% SLA, Apex tx-landing. Source: event page + https://orbitflare.com.
3. **Fact**: **Helius — "Free Helius RPC for All Hackathon Participants"**: Developer plan ($49/mo) free 1 month; 10M credits/mo, 50 rps, staked connections; sign up https://dashboard.helius.dev, message Brady @bradyowen on Telegram with email, ask for access. "Nothing to judge here... mention us in your submission if we helped." Docs https://www.helius.dev/docs. Helius also offers RPC/Sender/LaserStream/webhooks/DAS; backed by Founders Fund, Haun, Foundation Capital + Anatoly. Source: event page + https://www.helius.dev.

### Partner prize limit
- **Fact**: hub /how-it-works "pick up to **3 sponsor tracks** to compete for". Source: https://hackathons.solana.com/how-it-works. Event page lists no explicit cap but only 3 entries total. **Judgement**: assume ≤3. Hub listing says "3 tracks" for this event. Only **1 paid** partner prize exists; OrbitFlare+Helius are infrastructure-only. **Sponsor write-ups** required by AGENTS.md §23 for each partner prize applied for.

## 5. Sponsors / partners (what each promotes; who judges)

- **Fact**: **Phoenix (PhoenixTrade)** — fully on-chain perpetuals exchange on Solana by **Ellipsis Labs**; "Trade crypto, stocks, gold and pre-IPO markets 24/7, up to 40x leverage, low fees"; USDC/SOL/cbBTC/wETH/HYPE collateral; 100+ markets incl US-equity perps (SpaceX etc.), memecoins; maker 0.005% / taker 0.035%; 24/7; mobile + cross-chain funding; powers Solflare Perps; Decrypt perps; Frontier Traders rewards; $4B+ volume, profitable, ~20%/mo growth; Ellipsis raised $20M Series A led by Paradigm + Electric Capital, then $21M led by Haun Ventures (Anatoly, Paradigm...); co-founders Eugene Chen + Jarry Xiao. Sources: https://phoenix.trade · https://ellipsislabs.xyz · X @PhoenixTrade · https://finextra.com/pressarticle/100245/ellipsis-labs-raises-20m · https://ellipsislabs.xyz/blog-posts/ellipsis-labs-raises-21m-led-by-haun-ventures. **Participation + judging** per launch tweet. **What judges likely look for (Judgement)**: real, deep, working Phoenix integration; no re-implementing matching; no fake orders; clear what's new; quality execution; Solana-native.
- **Fact**: **World (world_xyz / world.xyz)** — "World is the Solana prediction market." Fully onchain, non-custodial prediction market live at world.xyz + inside Phantom (iOS/Android/desktop); event contracts (crypto prices, 2026 FIFA World Cup; sports/geopolitics/macro planned); **Chainlink Data Streams + Chainlink Runtime Environment** for market data + resolution ("reduce reliance on human-led resolution"); settlement asset **Phantom CASH**; 1M-person waitlist; mysterious Solana project; **hackathon participants can request an API key** (X posts: "just submitted the api key form for the @solana perps & prediction markets hackathon"; also @zacxbt "submitted your api key request form... pls approve"). Sources: https://world.xyz · https://www.coindesk.com/web3/2026/07/01/mysterious-solana-project-world-unveiled-as-fully-onchain-prediction-market · https://thedefiant.io/news/markets/world-xyz-opens-solana-prediction-market-to-1m-person-waitlist-with-chainlink-powering-resolution · X @world_xyz. **Caveat**: world.xyz homepage ALSO renders a stale "coming soon" variant in some caches; treat as launched (multiple 2026-07/09 sources) but verify live. **What judges likely look for (Judgement)**: product quality + novelty on prediction markets; oracle-resolution rigor; consumer UX; not a clone of World itself.
- **Fact**: **Solflare** — self-custody Solana wallet; 4M+ active users; ~$13.3B managed; ★4.84; browser extension + mobile; **Solflare Perps** (Phoenix-powered real order book; long/short, leverage, TP/SL; USDC never leaves wallet; no bridging; 65+ markets incl US stocks; $250M+ volume); "Ben" AI agent; Solflare Card (Visa); spends USDC; dev-friendly. Source: https://solflare.com · X @solflare. **Participation + judging**. **What judges likely look for (Judgement)**: consumer UX, wallet-native distribution, no-bridge story, Solana-native.
- **Fact**: **PREDICT / Spark** — open-source **pm-AMM** on Solana (see COMPETITIVE / PREDICT facts): Paradigm pm-AMM (Moallemi & Robinson 2024) "uniform LVR"; one Anchor program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (devnet+mainnet); USDC collateral; 2% swap fee split 50/50 protocol/creator; 1 winning token = 1 USDC; YES+NO redeem 1:1; on-chain solvency; 34 instructions; TS SDK `@pm-amm/sdk`; 5 market types (binary, multi-outcome group, commitment vault, multi-outcome vault, bet vault); **resolution is manual: market creator/resolver authority, NO oracle, no timelock, no dispute**; **no external audit**; upgradeable by one key (no multisig); probabilities sum to 1 only at seeding/resolution; model best for random-walk-style markets. Devnet kit https://predict-pm-amm.dev/hackathon.md + llms.txt + reference app https://pm-amm-devnet.vercel.app + faucet POST /api/faucet + burner wallets + GitHub https://github.com/sparkfun-labs/pm-amm (MIT). **$PREDICT** governance token via MetaDAO futarchy; DAO owns 50% of swap fees. Source: https://predict-pm-amm.dev · https://github.com/sparkfun-labs/pm-amm · https://justspark.fun · https://metadao.fi/decisions/predict-002.
- **Fact**: **Jupiter** — biggest Solana DEX aggregator; **Jupiter Perps** (JLP pool; up to high leverage; ~$13M/mo fees in Nov; liquidated $96M in a down day); **Jupiter Forecast** native prediction market (15-min BTC up/down; Chainlink BTC/USD; multi-MM quoting; "bisonfi" provider); **Jupiter Prediction API** beta (events, YES/NO, claim; **liquidity aggregated from Polymarket + Kalshi**; own Forecast); **Jupiter Mobile**; Predict inside Jup Mobile; **JUP** token; dev platform one API key. NOT a hackathon sponsor here but core competitor + optional integration. Sources: https://jup.ag · https://developers.jup.ag/docs/prediction · https://developers.jup.ag/docs/prediction/forecast · X @JupiterExchange.
- **Fact**: **RPC infra** OrbitFlare + Helius (above). No paid prize.
- **Fact**: Solana Foundation itself; **Solana Playground** (browser IDE + AI assistant, no setup) as a resource. Source: event page + https://playground.solana.com.

## 6. Judging

- **Fact (single judging question, verbatim)**: "One question: **could this be a real product that people will actually use?** Judges look for a real user and problem, a working end-to-end demo, a reason it belongs on Solana, and quality of execution." Source: event page.
- **Fact**: "If you're extending an existing project, judges score what you built during the hackathon, so make it clear what's new." Source: event page.
- **Fact**: Main track = judges selected by Solana Foundation review ALL submissions; **score 1 to 10**; help pick winners. Source: /how-it-works.
- **Fact**: **Two judging tracks run simultaneously**: main track (SF judges, all submissions) + sponsor tracks (sponsor judges review only submissions competing for their bounty and **recommend** a winner; **sponsor picks** the winner once submissions close). Source: /how-it-works.
- **Fact**: **No live finalist demo slot / no Q&A length published**; async review; "Projects are private until after judging." Source: event page + /how-it-works. (Phase 10: design for **async judge reading + a reliable live app + ≤90s first win + clear proof**; no live-demo timing given.) 
- **Fact**: Judging window Dec 8→Dec 15; winners announced on event page. Source: event page + /how-it-works.
- **Judgement (AGENTS.md §23 → concrete requirements, since event criteria are minimal)**: real specific user + painful current workaround · working end-to-end live deployment (no local setup) + judge funded path (devnet + free faucet / burner wallets; no real funds needed) · clear "what's new built this week" · reason belongs on Solana (atomic on-chain settlement/solvency/transparency not gimmick) · quality of execution + intentional design (AGENTS.md §4/§7) · independently verifiable proof (tx links, program IDs, explorer, on-chain numbers; AGENTS.md §23 proof links) · sponsor integration depth · honesty about what's mocked/weak (AGENTS.md §21) · README per AGENTS.md §12 · pm-AMM bounty: core + not mock + public repo + short demo + **real on-chain traction numbers** + why pm-AMM vs alternatives + narrative + standalone potential.
- **Fact**: Who judges + what they've built/funded → see §5. Phoenix/World/Solflare + Solana Foundation. Individual judge names NOT publicly listed on the event page. Source: event page; judge identities from launch tweet + hub.

## 7. Submission requirements (event's own)

- **Fact**: "Register, then **Submit Project** before the deadline." https://hackathons.solana.com/hackathons/perps-and-prediction-markets/submit (login required to submit; sign in with wallet or Google). Source: event page + submit URL + /how-it-works.
- **Fact**: "Include at least one link: GitHub, live demo, or video." Source: event page.
- **Fact**: "Invite teammates from the submit form." Source: event page.
- **Fact**: "Edits are allowed until submissions close." Source: event page.
- **Fact**: "Building on an existing project? Say in your description what you added during the hackathon." Source: event page.
- **Fact**: hub /how-it-works submission materials (all optional per hub): GitHub repo (open-source code) · live demo (devnet or mainnet) · pitch video 3 min max · technical video 5 min walkthrough · team members invite by username · sponsor tracks pick up to 3. Source: /how-it-works. **NOTE for our own higher standards (AGENTS.md §23)**: public repo + meaningful commit history + README + `.env.example` + live deployment + proof links + sponsor write-ups are OUR requirements regardless of event minimums.
- **Fact**: Team size — event page doesn't restate; hub says invite teammates; prior editions "1–5" / "one submission per team". Source: event page + /how-it-works. **Individuals and teams, one submission per team** (event). 
- **Fact (READ THE LIVE FORM)**: /submit requires login; form fields not visible unauthenticated in this environment. Phase 13 (Gate 3) re-reads the live form to answer every field; not guessed. Source: /submit fetch returned "Sign in to submit a project."

## 8. Eligibility / fresh-build / prior work (exact language)

- **Fact**: "**Individuals and teams, one submission per team. New projects and new features on existing projects are both welcome, as long as the work you submit was built during the hackathon. Open-source components are fine if you say so.**" Source: event page.
- **Fact**: How-to-win: "Start something new, or add a feature to a project you already have: **judges score what you build during the hackathon**." Source: event page.
- **Fact**: hub eligibility: "For everyone." Builders / sponsors / voters / judges. Source: /how-it-works.
- **Fact**: Stocklana (prior edition on this hub) adds "**original work**" + "Open-source components are fine if you say so". Source: https://hackathons.solana.com/hackathons/stocklana.
- **Fact**: hub hackathon creation = community theme + sponsor bounties; sponsors can add bounties ("This hackathon has already started... a new sponsor track might receive fewer submissions"). Source: /how-it-works + /add-bounty.
- **Rule-risk note (Judgement)**: "work must be built during the hackathon" + our discovery outputs are **notes/plans only** (allowed exception in task + AGENTS.md §23 fresh-build). No code before start/approval. Event is ALREADY LIVE (started Dec 1); work submitted must still be built during the hackathon window per rule; our discovery is non-destructive. **Open-source components + prior work**: allowed if disclosed; event does NOT ban prior project-specific work, BUT only hackathon-built work is scored. Our chosen product must be built fresh during the event; reuse only disclosed open-source libs. **No "fresh-build ban" found on this event page** (unlike some events); conservative reading recorded.

## 9. AI tool disclosure

- **Fact**: NOTHING on event pages about AI-tool disclosure, banning AI, or required prompt/spec/steering files. Source: full event page + /how-it-works + /submit review. 
- **Fact**: pm-AMM site itself is "written to be read by coding agents" (hackathon.md / llms.txt / CLAUDE.md). Source: https://predict-pm-amm.dev/hackathon.md + repo.
- **Rule-risk note (Judgement)**: No event rule to violate. **Our own standards still apply (AGENTS.md §12 Provenance + §23)**: README must state what was built during hackathon vs reused and **where AI tools were used, including spec/steering/planning files**; and we ship our `AGENTS.md`/`FOUNDER.md` + `build/` discovery package + honest "AI-assisted" note. We will NOT hide AI use. (Also our own policy: never write secrets incl. keys into repo/notes.)
- **Fact**: Conservative interpretation recorded per AGENTS.md §23; if organizers clarify, adjust. Recommended question to organizers (Gate 3 checklist "needs-me").

## 10. Version control requirements

- **Fact**: Event minimum = at least one link (GitHub / live / video); pm-AMM bounty = public repo. No explicit "commit history" rule on THIS event page. Source: event page.
- **Fact**: hub says GitHub repo "Optional". Source: /how-it-works. 
- **Our standard (AGENTS.md §19/§23 + task)**: **public repo, meaningful commit history from minute one, small commits, `.env.example`, README per §12, planning artifacts, no secrets**. Source: ~/common/AGENTS.md.
- **Fact**: pm-AMM GitHub repo is MIT-licensed open source; event says open-source components fine if stated. Source: https://github.com/sparkfun-labs/pm-amm + event page.

## 11. Video requirements (recorded fact; NOT planned)

- **Fact**: THIS event: **video is NOT mandatory**; requirement = "at least one link: GitHub, live demo, or video". Source: event page. 
- **Fact**: THIS event page advice: "**Start with the launch video.**" (How to win.) Source: event page. **Judgement/conservative**: treat as advice, not a mandatory artifact; do NOT plan/record video in discovery or build (task + AGENTS.md §23). Surface at Gate 3 if mandatory — it is not.
- **Fact**: hub /how-it-works lists OPTIONAL "Pitch video 3 min max" + "Technical video 5 min walkthrough". Source: /how-it-works. 
- **Fact**: pm-AMM bounty kit says "A demo video is a bonus, not a substitute." + working app anyone can open. Source: https://predict-pm-amm.dev/hackathon.md §8.
- **Fact (contrast, NOT this event)**: the separate solana.com "Prediction Markets Hackathon" (March 2026) DID require "Include a short video walkthrough (max 3 min)". Source: https://solana.com/prediction-markets-hack. **Not applicable** to this event; noted to avoid confusion.
- **Fact**: no AI-voiceover / sped-up-footage / music-only rules found for THIS event. Source: full rules read.

## 12. Resources offered

- **Fact**: Solana Playground browser IDE + AI assistant, no setup. Source: event page + https://playground.solana.com.
- **Fact**: OrbitFlare free Developer RPC 7d. Helius free Developer RPC 1mo. (§4.) 
- **Fact**: PREDICT devnet kit: hackathon.md, llms.txt, quickstart, faucet, burner wallets, reference app, SDK. (§5.) 
- **Fact**: World hackathon API key form. (§5.) 
- **Fact**: Phoenix / Solflare public docs + on-chain programs; Jupiter dev platform. (competitive notes.) 

## 13. SandBase social research (Phase 2) — method

- **Fact**: User-provided SandBase key used transiently; **never printed, never written to any file**; results stored only as raw JSON in `/tmp/opencode/social/` (outside repo + notes). Endpoints used (docs https://www.sandbase.ai/apis): `POST https://api.sandbase.ai/v1/api/twitter/web/search-timeline` ({keyword, search_type}) · `POST .../reddit/search` · `POST .../hacker-news/search`. 100 free calls/day; $0.001/call. Source: https://www.sandbase.ai/apis + endpoint docs. **No key material recorded.**
- **Fact (AGENTS.md §16 reconciliation)**: user instruction overrides re: social research key; we still never print it or persist it, and never reference it by value. Env var name would be `$SANDBASE_API_KEY`.

## 14. Open questions / things NOT verifiable (honesty)

- Exact main-track per-place split not on event page (see §4); secondary sources agree; confirm with organizers.
- "3 tracks" (hub) vs event-page listing (1 paid + 2 infra) discrepancy; confirm at /submit when logged in. **(Judgement: safe to target main + pm-AMM only.)**
- World.xyz "coming soon" vs "live" render variants; verify live; API access granted per form.
- Submission form fields require login; will read live form at Gate 3 (Phase 13). NOT guessed now.
- Individual judge names not public; sponsor judges known (Phoenix/World/Solflare).
- Prior-edition **winners for the March-2026 Prediction Markets hackathon are not published** on the site (34 submissions shown; winners list not rendered; could not verify offline). See WINNERS.md.
- pm-AMM on-chain contract **not externally audited**; **no oracle/dispute** in pm-AMM itself; **single-key upgrade**; trust-based PoC on mainnet. (PREDICT §7 + pm-AMM README.)
- pm-AMM **traction metric** for bounty requires real on-chain usage in the short window; honest risk noted. See JUDGE_PANEL.md.
