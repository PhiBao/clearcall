# RULES — exact text + source + disqualification flags

Per `AGENTS.md` §23. Quotes are verbatim from fetched pages (whitespace normalized). Labels: **Fact** + URL · **Judgement**.

Sources fetched 2026-12-05:
- EVENT = https://hackathons.solana.com/hackathons/perps-and-prediction-markets
- HOW = https://hackathons.solana.com/how-it-works
- HUB = https://hackathons.solana.com/
- STOCKLANA = https://hackathons.solana.com/hackathons/stocklana
- PREDMKT-OLD = https://solana.com/prediction-markets-hack (separate Mar-2026 event; contrast only)

---

## A. `AGENTS.md` §23 required rule records

### A1. Fresh-build vs continuity; what counts as "prior work"
- **Fact** (EVENT): "Individuals and teams, one submission per team. New projects and new features on existing projects are both welcome, as long as the work you submit was built during the hackathon. Open-source components are fine if you say so."
- **Fact** (EVENT, How to win): "Build a perpetuals or prediction markets product on Solana that people would actually use. Start something new, or add a feature to a project you already have: judges score what you build during the hackathon."
- **Fact** (EVENT, Submitting): "Building on an existing project? Say in your description what you added during the hackathon."
- **Fact** (EVENT, Judging): "If you're extending an existing project, judges score what you built during the hackathon, so make it clear what's new."
- **Fact** (STOCKLANA, prior edition): "Individuals and teams, one submission per team, original work. Open-source components are fine if you say so."
- **Fact** (HOW): hackathon themes are community-proposed; sponsor bounties are separate tracks; "a new sponsor track might receive fewer submissions than one posted before launch."
- **Conservative interpretation (AGENTS.md §23; Judgement)**: No explicit "no prior work" ban on this event, BUT **only work built during the hackathon window is scored**. Treat everything as fresh-build for scoring; disclose any reused open-source component and clearly mark any prior-project feature; state exactly "what's new built this week." Since event started Dec 1 and we are in discovery now, our outputs stay **idea + plan only** (task rule + AGENTS.md §23 fresh-build).
- **Fresh-build compliance (ours)**: write discovery/build-package notes at plan level; **no code, no UI mockups, no contract code, no interface definitions** before Gate 2 approval; concrete definitions written after start.

### A2. Version control requirements
- **Fact** (EVENT): minimum = "Include at least one link: GitHub, live demo, or video." pm-AMM bounty: "Working code with a public repo."
- **Fact** (HOW): "GitHub repo … Optional."
- **No event-level commit-history rule found.** 
- **Our standard (AGENTS.md §19 + §23 + task; hard)**: public repo; **commit history from minute one; small meaningful commits; no secrets; `.env.example`; README (§12); planning artifacts; access check logged-out.** Many Solana events disqualify "large single commits or missing history" (AGENTS.md §19).

### A3. AI tool disclosure; spec/steering/prompt files
- **Fact**: NOTHING on EVENT/HOW/HUB/STOCKLANA re AI disclosure, banning AI, or required prompt/spec/steering files.
- **Fact**: pm-AMM explicitly targets coding agents (hackathon.md/llms.txt/CLAUDE.md). 
- **Our standard (AGENTS.md §12 Provenance + §23; hard)**: disclose AI usage incl. spec/steering/planning files; honestly mark mocked vs real; ship `AGENTS.md`/`FOUNDER.md` + `build/` package in repo as provenance. **Never print/store secrets.**
- **Conservative interpretation**: no event rule violated; still disclose. Flag "ask organizers" at Gate 3 checklist = needs-me (not blocking).

### A4. Partner prize limits
- **Fact** (HOW, Step 06): "pick up to **3 sponsor tracks** to compete for."
- **Fact** (HUB, this event listing): "**3 tracks · Due in 3 days**." 
- **Fact** (EVENT): only **1 paid sponsor bounty** + **2 infrastructure** entries "Nothing to judge here" (OrbitFlare, Helius). 
- **Discrepancy recorded**; conservative = cap 3, only pm-AMM is paid. **No need to force-fill** (FOUNDER §21: never add a sponsor only to qualify).

### A5. Per-sponsor requirements
- **PREDICT pm-AMM / Spark** (EVENT, verbatim): eligibility "The pm-AMM must be a core part of the product, not a side feature or a mock." + "Working code with a public repo and a short demo."; pm-AMM = `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (PREDICT source, https://predict-pm-amm.dev); SDK `@pm-amm/sdk`; USDC; **devnet+mainnet** same ID; devnet mock USDC + faucet; **no oracle; manual resolution** (pm-AMM itself; sponsor not requiring oracle); "working code... end to end"; repo + short demo; **traction = real on-chain numbers**. Separate video length: none specified. Prize = $1,000 investment + up to $25k raise support on Backable. 
- **OrbitFlare** (EVENT): no judging; free Developer RPC 7d; "mention us in your submission if we helped"; no separate video. 
- **Helius** (EVENT): no judging; free Developer RPC 1mo; "mention us in your submission if we helped"; no separate video. 
- **Phoenix** (launch tweet; no explicit bounty text on event page): participation + judging; no separate requirement published here; (Judgement) build a real deep Phoenix integration. 
- **World** (launch tweet; X; no explicit bounty text on event page): participation + judging; hackathon API key form; (Judgement) don't clone World; oracle-resolution quality. 
- **Solflare** (launch tweet; no explicit bounty text): participation + judging; (Judgement) consumer/wallet-native angle. 
- **Solana Foundation**: main track; no extra per-sponsor form beyond submission.
- Conservative: re-check event page at submit time for any added sponsor bounties (e.g. /add-bounty can add later; hub said teams may already be building).

### A6. Video requirements (record fact; do NOT plan video)
- **Fact** (EVENT): NOT mandatory; need ≥1 link (GitHub/live/video). "Start with the launch video." 
- **Fact** (HOW): optional pitch 3-min max + technical 5-min walkthrough. 
- **Fact** (pm-AMM kit): demo video bonus, not substitute. 
- **Fact** (PREDMKT-OLD, contrast): separate Mar-2026 event required 3-min walkthrough; **not this event**. 
- **Fact**: no AI-voiceover / sped-up / music-only bans found. 
- **Task + AGENTS.md §23**: don't plan/script/record video now; video = post-product Gate-3 founder decision. **Surface at Gate 3 if mandatory — it isn't.**

### A7. Judging format
- **Fact** (EVENT): single question (see §B); score 1–10; **two simultaneous tracks**; main = SF judges review all; sponsor = sponsor judges + sponsor picks; "Projects are private until after judging." 
- **Fact**: async; judging Dec 8→Dec 15; **no published live-finalist demo length / Q&A length**; no live slot. 
- **Fact** (HOW): sponsor judges "recommend a winner; the sponsor picks the winner once submissions close." 
- **Implication (Judgement)**: optimize for **async reading + reliable live app + 60s/90s first win + verifiable proof + strong README + honest known-issues**; Phase 10 designs a 4-min-equivalent flow but actual format is async (no fixed slot to time). 

### A8. Deadlines (event tz + local)
- **Fact**: **Submissions close Tuesday 8 December 2026, 4:00 pm ET.** (EVENT + HOW + secondaries.) 
- **Fact**: ET in December = **EST UTC−5** → **21:00 UTC**. Corroboration: X "10pm WAT". 
- **Fact**: Local machine tz = **UTC** (Etc/UTC); local deadline **2026-12-08T21:00:00Z**. Today = **2026-12-05**. 
- **Fact**: Judging **through 15 December**; winners announced on event page. 
- **Fact**: Edits allowed until close; late not accepted; register first. 
- **Fact**: Event opened 2026-12-01 4:00pm ET; build window this event = 7 days; hub generic says 14d. 

---

## B. Event-specific rules (verbatim + URL)

**Judging question (EVENT):** "One question: **could this be a real product that people will actually use?** Judges look for a real user and problem, a working end-to-end demo, a reason it belongs on Solana, and quality of execution. If you're extending an existing project, judges score what you built during the hackathon, so make it clear what's new."

**Prizes (EVENT):** "$50,000 main track prize pool"; "Sponsor bounties are judged and paid by each sponsor; see each bounty for its brief."; "Winners are contacted through the site about payout."; pool "$51,000 $50,000 main track + $1,000 bounties".

**What to build (EVENT):** listed 5 categories + "Pick one wedge and make it excellent."

**Submitting (EVENT):** Register → Submit Project before deadline; ≥1 link; invite teammates; edits allowed; state what you added if extending.

**Eligibility (EVENT):** individuals + teams; 1 submission/team; new + existing; work built during hackathon; open-source components fine if stated.

**pm-AMM bounty (EVENT, Spark/PREDICT):** core not side/mock; working code + public repo + short demo; traction biggest weight (real on-chain users/trades/volume/fees, show numbers); why pm-AMM vs orderbook/LMSR/constant-product/parimutuel + what it enables; narrative; depth of integration; product today works end-to-end; standalone potential; $1k investment + up to $25k Backable support; no winner if eligibility bar unmet; funded by $PREDICT treasury futarchy #002.

---

## C. `AGENTS.md` §23 our-standard requirements (hard, independent of event minimums)

1. **Live deployment** working without local setup + judge credentials / funded test wallet path when needed. (Here: public devnet + free faucet / burner wallets / no-real-funds path; or mainnet read + devnet writes. Confirm in build; §15.) 
2. **Public repo**, meaningful commit history, README per §12, `.env.example`, event-required planning artifacts. 
3. **Proof links**: contract addresses, explorer txs, attestations, independently checkable evidence. 
4. **Sponsor write-ups**: for each partner prize, what integrated + why + DX feedback when asked. 
5. **Judge Q&A** prepared (§23 list). 
6. **Access check**: every link opened logged-out. 
7. No secrets in repo/notes; `.gitignore` `.env`. 
8. No submission without founder Gate-3 approval; agent never submits.

---

## D. Disqualification risks — flags

| # | Risk | Source | Mitigation / Judgement |
|---|------|--------|------------------------|
| D1 | **Work not built during hackathon** / hidden prior work | EVENT | Build fresh; disclose reused OSS; "what's new" section; no fake history. |
| D2 | **Mocked core / thin protocol demo** ("not a mock", "working end-to-end", "not merely a thin wrapper") | EVENT + pm-AMM kit + FOUNDER §15 | Core claim must run for real; honest verification; no fake functionality (AGENTS.md §15). |
| D3 | **pm-AMM not core** for bounty; "side feature or a mock" | EVENT Spark | If targeting bounty, pm-AMM central; not a shallow call. |
| D4 | **No eligible bounty submission** → "no winner will be selected" | EVENT Spark | Meet bar; show on-chain traction numbers. |
| D5 | **Late submission / missed deadline** | EVENT/HOW | Submit before 2026-12-08T21:00Z; edits until close. |
| D6 | **No at least one link** (GitHub/live/video) | EVENT | Provide public repo + live app + proof. |
| D7 | **Private/missing repo** for code claims | EVENT + §23 | Public repo; access check logged-out. |
| D8 | **Not built on Solana / wrong "reason it belongs on Solana"** | EVENT | Solana-native; no unnecessary chain; honest Solana advantage. |
| D9 | **Secrets committed** (keys/seeds) | AGENTS.md §16 + task | `.env.example` only; scan; never print key. |
| D10 | **Missing commit history** (large single commit) | AGENTS.md §19 (our standard) | commit from minute one. |
| D11 | **Claiming something not real** (real-time/verified/onchain without proof) | FOUNDER §22 + AGENTS.md §21 | proof artifacts; honesty. |
| D12 | **Missed "what's new during hackathon"** when extending | EVENT | explicit new-vs-reused section. |
| D13 | **Forced sponsor add-on** | FOUNDER §21 | only integrate sponsors whose tech is necessary. |
| D14 | **Not a real product / no real user** | EVENT judging Q | sharp user + painful workaround + evidence. |
| D15 | **pm-AMM risks unaddressed** (no oracle/dispute; creator resolution; not audited; single-key upgrade; LVR; probability sum) | pm-AMM §7 + kit | honest disclosure; design resolution safety; don't claim trustless-oracle. |
| D16 | **Track/sponsor limit exceeded** (>3 sponsor tracks) | HOW | ≤3; only paid = pm-AMM. |
| D17 | **Video rule misread** | EVENT (not mandatory here) vs PREDMKT-OLD | confirmed not mandatory; no video planned. |

**No hard disqualification found in our current plan.** Re-verify all rules against live event page + submission form at Gate 3. **No AI-disclosure rule.** **No video mandate.** 

---

## E. `AGENTS.md` §23 "unknown / conservative" notes

- Exact per-place split not on event page (secondary agree; confirm with organizers). 
- "3 tracks" vs listing; confirm at submit. 
- World live vs coming-soon render; verify. 
- Submission form fields require login; read live at Gate 3; don't guess. 
- Recommend asking organizers (non-blocking): confirm split; confirm track count; confirm no AI rule; confirm prior-work scope; confirm demo format (async vs live); confirm pm-AMM traction measurement.

---

## F. `AGENTS.md` §23 verbatim (source: ~/common/AGENTS.md, section "23. HACKATHON RULES AND SUBMISSION ARTIFACTS")

URL for citation: `~/common/AGENTS.md#23-hackathon-rules-and-submission-artifacts` (local file; also `https://`-less source). Full section text quoted verbatim:

> # 23. HACKATHON RULES AND SUBMISSION ARTIFACTS
>
> Rule violations lose more hackathons than weak ideas. Treat the event rules as hard requirements.
>
> ### Read and record the rules
>
> Before discovery ends, record the exact text (with source URL) of:
>
> - fresh-build versus continuity rules, and what counts as "prior work" (some events ban prior project-specific code, designs, and assets)
> - version control requirements
> - AI tool disclosure requirements and whether spec, steering, and prompt files must be included
> - partner prize limits (for example "maximum 3 partner prizes")
> - per-sponsor requirements (deployed contract, specific SDK, testnet versus mainnet, separate video length)
> - video requirements: length range, minimum resolution, voiceover rules (some events reject AI voiceover, sped-up footage, or music-only videos)
> - judging format: live finalist demo length, Q&A length, async review
> - deadlines in the event's timezone and in local time
>
> When a rule is ambiguous, ask the organizers or note the conservative interpretation. Do not guess in the risky direction.
>
> ### Fresh-build compliance
>
> If the event bans prior project-specific work, discovery output before the start time stays at the level of ideas, research, and plans. No code, UI designs, contract code, or interface definitions before the start time.
>
> ### Required artifacts
>
> Every submission should ship:
>
> 1. **Live deployment** that works without local setup, plus judge credentials or a funded test wallet path when needed.
> 2. **Public repo** with meaningful commit history, `README.md` per section 12, `.env.example`, and the planning artifacts the event requires.
> 3. **Proof links**: contract addresses, explorer transactions, attestations, or other independently checkable evidence.
> 4. **Sponsor write-ups**: for each partner prize, what was integrated, why, and feedback on the developer experience when the form asks.
>
> ### Video is a later decision
>
> Do not plan, script, generate, or record video, voiceover, or screen recordings during discovery or the build. The founder decides whether to make a video, and in what form, after the product is finished.
>
> Still record any event or sponsor video rule as a fact with its source URL when reading the rules. Some events make a video mandatory for submission. If a rule requires one, surface it at Gate 3 as a founder-only blocker; do not write scripts or produce assets before that decision.
>
> ### Submission is the founder's decision
>
> The agent prepares the submission and stops for review. It does not submit, publish, register, or upload to the event platform, or call submission tools, until the founder has reviewed the draft and explicitly says to submit. Before submitting, it shows exactly what it will send.
>
> ### Judge Q&A preparation
>
> Prepare short, honest answers to:
>
> - What is it, in one sentence, and who is it for, specifically?
> - What did you build during the hackathon, and what did you reuse?
> - How does it use each sponsor, and why is that integration necessary?
> - What breaks first at scale, or what is the biggest known weakness?
> - Why you? (relevant experience, access to users, domain insight)
> - What happens after the hackathon?
>
> Naming a real weakness builds trust. Claiming nothing breaks loses it.
>
> ### Access check
>
> Before submitting, open every link from a logged-out browser: repo, live app, docs, proof links. Judges cannot score what they cannot open.

Our reconciliation: §23 requires we *record* event rules; we did (sections A/B). §23 fresh-build note applies "if event bans prior project-specific work"; THIS event does NOT ban it, but only hackathon-built work is scored (recorded in A1). §23 artifacts are OUR hard requirements independent of event minimums (section C). §23 video rule recorded as fact; no video planned. §23 submission gate = Gate 3 founder-only; no auto-submit. No secrets. 
