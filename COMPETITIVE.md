# COMPETITIVE INTELLIGENCE — Phase 2

Problem areas examined (not tech-first): perp trading venues + risk; prediction-market creation + liquidity + resolution + trust + UX. Sources: web + **SandBase** X/Reddit/HN. Labels **Fact**+URL · **Inference** · **Judgement**. Social raw in `/tmp/opencode/social/` (not persisted in repo; key never stored).

---

## 1. Perp DEX landscape (Solana)

### Incumbents / leaders
- **Phoenix (Ellipsis Labs)** — Fact above; fully on-chain CLOB perps; core sponsor+judge; 40x; US-equity perps; powers Solflare; high quality. Weakness (Judgement): building ON it, not replacing; consumer risk features partly external; liquidations still user risk. 
- **Jupiter Perps** — JLP pool; high leverage; big volume/fees; Jupiter Mobile + aggregation; **liquidated $96M in one down day (2026-12-04)**; 6/10 liquidated ran ≥50x (per X plover_markets); JLP counterparties absorb losses. Source X @JupiterExchange/@banbannard/@plover_markets. 
- **Solflare Perps** (Phoenix-powered) — wallet-native; $250M+; mobile; no bridge; sponsor+judge. 
- **Drift → Velocity** — Solana perps; **Apr-2026 $285m exploit; program paused; rebrand Velocity; halted; class-action; trust damage.** Source https://www.trmlabs.com... + drift.trade + cryptodiffer. NOT a build base. 
- **Graveyard (Fact from X @muarmemuar)**: "After so many Solana perp DEXs failed, including Velocity, Flash Trade, Ranger Finance, Mango Markets, Adrena and others..." + **Mango Markets** (notorious 2022 exploit) + Flash Trade + Ranger + Velocity + Adrena. **Judgement**: a NEW perp DEX faces skepticism; risk/oracle/liquidity/security design must be rigorous; "Drift hacked" is a top trust objection. 
- **Emerging (Fact X)**: **Pacifica** ("keeping perp dex alive"), **ImperialPerps** (metrics growing in bear market), **Flint** (fully on-chain, from spot), **Sentry Exchange** (sub-20ms CLOB 40x; Toly interaction; needs LP), **humidifi perp×options PMM**, **JTX terminal**, **perptools** (Orderly CLOB rented; spot+perp; multi-chain; beginner-friendly; Builder hackathon entrant!), **PerpsCard** (perp×neobank spend), **Afterhours** (AI trading layer; hackathon entrant), **Solrouter** (NL agent perp + TP/SL in TEE → Telegram), **Mirror** (copy top Jupiter perp traders), **Basis** (Phoenix liquidation-distance + funding + size-vs-depth desk; **hackathon entrant**), **Horagon** (labels bot vs real swaps), etc. 
- **Orderly Network** (not Solana-native backend; rented CLOB powering perptools etc.) — **Inference**: matching-engine-as-a-service commoditized; not our focus. 
- **Hyperliquid** — **competitive substitute on OTHER chain**: bigger perp venue; $HYPE flipping; Phoenix markets itself "6x cheaper than Hyperliquid"; users compare. **Judgement**: our differentiation must be Solana-native + consumer + novelty, not raw perp volume; can't out-scale Hyperliquid. 
- **DFlow / Backpack / etc.** — tokenized-equity rails feeding Solana perp venues (orthogonal). 

### Substitutes / manual workarounds (evidence)
- Users **fragment across apps**: spot in one, perps another, stocks broker, yield another; transfers/bridging while price moves. (X @ChewieWins.) 
- **CEX perps** (Coinbase/Kraken/Bybit; ~$9–11 fees vs Jupiter $7 cited) + Hyperliquid; custodial vs self-custody tradeoff. 
- **Manual risk**: hand-size positions; watch liquidation; move stops; choose collateral; avoid high leverage; **Reddit r/solana leverage questions** + "what would make you switch from your current venue?"; **liquidation screenshots + "too much leverage"** debate. 
- **Stop-losses fill late in wicks**; close-and-reopen after liquidation; **wick protection** gap. (X @0xBaqi.) 

### Repeated complaints (evidence)
- **Liquidation on wicks**; **high leverage abuse** (50x/100x/1000x YOLO); **JLP/taker absorbs**; **keeper execution**; fees; slippage; **collateral-exposure** (SOL collateral on long = double exposure; **CRESCO...** hmm); **fragmentation**; **trust/oracle**; **Drift hack**; **perp DEX graveyard**; venue-switching friction; **risk literacy**; **no consumer guardrails**. 
- **Strength/excitement**: Phoenix quality + cheap fees + Solflare wallet-native; 24/7 tokenized equity perps; consumer simplicity demand ("make trading feel faster, simpler, more accessible"; "one wallet no bridging"); **plover_markets "Basis"** liquidation visibility; agents+perps; copy-trading. 

---

## 2. Prediction-market landscape (Solana + substitutes)

### Incumbents / leaders
- **World (world_xyz)** — Solana-native fully onchain prediction market; live + Phantom; Chainlink resolution; CASH; 1M waitlist; sponsor+judge; **hackathon API key**. Weakness (Judgement): can't clone; new vs users; oracle scope. 
- **Jupiter** — **Jupiter Forecast** (native Solana pm; 15-min BTC; Chainlink; multi-MM; "bisonfi"; prop-AMM) + **Jupiter Prediction API** (**aggregates Polymarket + Kalshi liquidity** + own; events/YES-NO/claim; one key). NOT sponsor here but **strong distribution + aggregation** competitor. Source https://developers.jup.ag/docs/prediction. 
- **Phantom-embedded Kalshi** (+ Polymarket via Jupiter API) — distribution; **X @sreegioramos "Don't use Phantom's Prediction Market. You're getting robbed"** — **Phantom Kalshi SELL-button issue** ($25 loss; displayed value vs payout); **regulatory** (Spain blocks Poly/Kalshi; US state bans; gambling-licence debates per HN). **Judgement**: trust/UX + resolution + regulatory are the bar. 
- **Polymarket / Kalshi** — dominant **substitutes** (off-Solana / hybrid); high liquidity; oracle (UMA / Chainlink / own); Jupiter re-aggregates their liquidity onto Solana. **Judgement**: a Solana-native pm app can't beat their liquidity head-on; needs niche + Solana advantage + consumer. 
- **PREDICT pm-AMM** — open-source Solana pm-AMM; **THE paid partner**; commoditizes the AMM layer; **no oracle/dispute; manual creator resolution; not audited; LVR; sum-to-1 only at seeding/resolution; single-key upgrade; PoC on mainnet.** Weakness = the **wedge space it explicitly leaves open.** 

### Recent/emerging Solana prediction apps (crowded; X @... + Reddit)
- **YeNo** (CLOB prediction; "makes trading faster simpler more accessible"; kgen), **Truth Markets** (migrating to Solana; conspiracy...), **Foresee** (social prediction on Solana; **SUNSETTING Dec-2026** — cautionary!), **ProblyHQ**, **Jup Predict**, **Hunch** (any yes/no → pm-AMM + Blink; X; sponsor bounty entrant), **Predict Anywhere** (X post→market + Jupiter quote; entrant), **calloutmkt** (CT call→Pyth market; entrant), **UPDOWN** (daily pm-AMM + Pyth keeper; devnet; entrant), **YesSOLNo** (5-min pm-AMM + Pyth; entrant), **Satoshi's Table** (poker-hand market; entrant), **Daiva** (crowd-fund liquidity + trade; pm-AMM; entrant), **LiLbet**, **Pregame/Fanplay** style sports (Radar winners historically), **Truth Markets**, **Degen Markets**, etc. **Competitor density HIGH** inside this event (187 submissions). 

### pm-AMM admitted gaps (PREDICT itself; GOLD for whitespace)
- **Fact** pm-AMM §7: **"Resolution is manual... no oracle, no timelock or dispute process yet."** 
- **Fact** pm-AMM §5 + kit §7 ideas: **resolution oracle adapters (Pyth/Switchboard), dispute window, permissionless fallback; multi-outcome coherence keeper; apps; agents; tooling; indexers; LP dashboards; SDKs** "What's missing is everything built on top of it." **PREDICT is inviting exactly this.** 
- **Fact**: **Liquidity bootstrapping** pain: X @BenedictBeauty "Anyone can ask a question about the future. Almost nobody can fund the market for it." pm-AMM already HAS **Commitment Vaults** (crowd funds liquidity; committers become LPs; refund if min unmet; multi-outcome; **Bet Vaults** 1v1) as on-chain primitives — an app can surface them. 
- **Fact**: **Bot vs real people** noise: X @duongngdev "how much of a market's activity is real people?... labels every swap... bot vs human"; **Horagon**. 
- **Fact**: **LP trust/LVR**: pm-AMM's whole point is **uniform LVR + dynamic liquidity withdrawal + LP residual + fee share**; users need proof of LP outcomes. 

### Repeated complaints (evidence)
- **Liquidity**; **resolution/oracle trust** (Phantom Kalshi robbed; pm-AMM no oracle; Foresee sunset; "creator resolves"); **market-creation friction**; **noise/bots vs real traders**; **sunsets**; **regulatory**; **fragmentation** (Polymarket+Kalshi vs native); **"almost nobody can fund the market."** 

---

## 3. Open-source projects
- **pm-AMM** (sparkfun-labs/pm-amm; MIT; Anchor; 266 tests; Python reference oracle; SDK `@pm-amm/sdk`; PREDICT open infra; "written to be read by coding agents"). 
- **Solana programs** Phoenix open? (Phoenix on-chain; Ellipsis Labs OSS), Jupiter OSS pieces, **world-xyz-research** (chainstacklabs reverse-engineering dossier), MetaDAO (futarchy; PREDICT gov), **Jupiter** libs, Anchor, SPL, Metaplex; **OrbitFlare/Helius** SDKs. **Jupiter Prediction API** uses **Polymarket/Kalshi** upstream. 
- **Substitutes**: centralized exchanges; Polymarket/Kalshi; **off-chain forecasting apps**; **bookmakers**; **"parimutuel/LMSR/orderbook"** alternatives pm-AMM compares against; **manual resolution / trusted admin**; **spreadsheets/friend bets**. 

## 4. Abandoned / failed (avoid inheriting)
- **Drift→Velocity** (hacked+halted; rebrand); **Mango** (exploit); **Flash Trade**, **Ranger Finance**, **Adrena**, **Velocity**(=Drift); perp graveyard; **Foresee** (sunset); **Phantom Kalshi** trust incident; **Polymarket/Kalshi regulatory** restrictions; **PREDICT pm-AMM** self-admitted risks (not "failed" but honest); **Prediction Markets Hackathon** sponsor bounties "COMING SOON" (its own event); 

## 5. What target community is excited about RIGHT NOW (Judgement from evidence)
- **"Real product people use," not another demo.** 
- **Consumer simplicity / no-wallet-or-bridge / gasless / burner** + **mobile**. 
- **Verifiable on-chain proof** + honest bot-vs-human + **oracle-verifiable resolution**. 
- **AI agents + markets** (agents trade/create; "every tweet a market"; CT-call→market; **not just AI**, but agent+market combos recurring; note FOUNDER rejects "AI wrapper" — needs real workflow value). 
- **Phoenix-powered** ecosystem; **World + Chainlink**; **pm-AMM novelty**; **wallet-native (Solflare)**; **tokenized equities perps** (24/7). 
- **Crowd/liquidity bootstrapping + fair LP**; **retention/leaderboards/scoring** (PreCall scoring accuracy; CRESCO boundaries; Xorr on-chain permission; "Ben" agent). 
- **Solana-specific speed/cost** done tastefully. 

## 6. Competitive summary (Judgement)
- **Perp side**: extremely crowded; incumbents strong; graveyard + Drift hack; bar = working depth + risk design + novelty + Solana reason; thin perp wrapper loses. 
- **Prediction side**: crowded at app layer BUT **pm-AMM + PREDICT open + explicit gaps + no-oracle + traction-weighted bounty** create a clear whitespace: **build ON pm-AMM, fill its gaps, drive real traction**; not cloning World/Jupiter/Polymarket. 
- **Crossover**: perp+prediction combos exist (Basis, PerpPredict, prediction-on-perp-price, liquidation insurance...) but **few are pm-AMM-native + tractioned**; however crossover dilutes "one wedge." 
- **Our edge must be**: sharp real-user wedge + **pm-AMM core** + **verifiable resolution + liquidity + trust + retention** + **clean consumer execution + real proof + sponsor-necessity**, distinct from ~187 current entrants.
