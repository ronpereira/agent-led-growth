# MVP plan: baseline readouts with friendly customers

Status: draft for Ron's review, 2026-12-18. Jira: ALG-6. Built on the [core thesis](thesis.md) and the research already in Ron's Drive (Algolia records and measure 2 matrix, the Claude Code profile and five-vendor summary, the 64Labs call record, the pricing comparables ledger).

## The MVP in one paragraph

The MVP is a **baseline readout** that Ron delivers to a SaaS vendor's senior leadership: on external evidence, run blind, how AI tools and coding agents find, evaluate, connect to and trust the vendor's product, plus a short ranked list of **recommended optimizations** with owners. The system gathers and scores the evidence; Ron curates it, writes the recommendations and delivers them. Nothing is built for the vendor by the system in the MVP. The readout succeeds when leadership records a decision and engages for a **detailed assessment**. Target, from the thesis: 3 of the first 10 readouts convert within 90 days.

## Who goes first

The friendly vendors with research already on file, in the order I propose:

| Order | Vendor | Why this order | What exists already |
|---|---|---|---|
| 1 | Algolia | Deepest evidence; a warm contact who asked for fuller results and a session early in the year | Discovery runs (dropped in 3 of 3; open-source engine chosen), agent access pass, trust pass, measure 2 matrix, surface profile |
| 2 | SnapLogic | Has built for Claude Code itself, so it tests the "equipped but not preferred" case | Surface profile of AgentCreator, position on Claude Code |
| 3 to 5 | ThreeKit, Ketteq, Opkey | Test the "no agent route of their own" case and surfaces other than Claude Code (Salesforce, Oracle, AWS) | Positions on Claude Code, five-vendor summary |
| 6 to 10 | To recruit | Needed to reach the 10 readouts the metric counts | None |

64Labs (John Duncan) is a **channel and design partner**, not a readout customer: agencies shape the shortlist and his call suggests vendors should reach builders through agencies' own Claude setups.

Ron to confirm: is this the friendly-customer list, and is the order right?

## What a baseline readout contains

One readout per vendor, same template every time, so readouts compare and the engine can be reused. Each section maps to a measure in the Agenting Map.

1. **Executive page.** Three to five findings in plain words, the one decision we are asking leadership to make, and what changes if they do nothing.
2. **Discovery (measure 3).** Blind planner runs from an outcome brief, vendor never named: is the vendor shortlisted, chosen, and still named in the final plan? At least 5 runs per lane, across two lanes (Claude Code and one chat assistant used for planning), on pinned models. Show the build-versus-buy split.
3. **Access and evaluation (measures 1 and 4a).** Routes an agent can use (API, MCP, skills, CLI), the human steps it cannot do alone, and whether an agent can evaluate the product before talking to sales.
4. **Value by invocation (measure 2).** Which parts of the product's value reach an agent and which stay in the interface (the A to D matrix built for Algolia).
5. **Distribution (measure 4b).** Presence on the surfaces that matter for this vendor: Anthropic catalogs, Claude Marketplace, its own marketplace, relevance signals, partner ecosystems.
6. **Trust (measure 6a).** Published trust materials against the agent-environment question set.
7. **Recommendations.** Up to 10, ranked, each with owner (product, docs, partnerships, pricing, security), effort, the measure it should move, and how we will see it move on a re-run. Most will be things the vendor can do in weeks: agent-readable docs and llms.txt, a self-serve sandbox path, MCP or skill listings, relevance blocks, an agent-facing trust statement.
8. **Method and limits.** Ledger of sources, what was run, what was not, confidence per finding.

Format: an interactive page leadership can question (per the 64Labs call, decks are giving way to these), plus a PDF export.

**Guardrails:** runs are blind; every finding carries the six fields; Ron spot-checks a sample before anything is shared; one vendor's findings are never shown to another.

## How the work is split

| The system does (Claude Code skills in this repo) | Ron does |
|---|---|
| Builds the outcome brief and case file per vendor | Picks the outcome and category with the vendor contact |
| Runs blind planner runs and logs them | Spot-checks runs and findings |
| Reads docs, catalogs and trust pages; fills the ledger | Rules on judgment calls (A to D labels, confidence) |
| Scores what is countable by script | Writes and ranks the recommendations |
| Renders the readout page | Delivers the readout to leadership and records the decision |
| Re-runs the same case file later | Agrees the re-run date with the vendor |

Build only what repeats: automate a step after it has been done by hand on two vendors.

## Phases and dates

Times are Pacific. The Algolia contact is out from about 22 December to 4 January.

**Phase 0: lock the template (now to 9 January).**
Write the readout template and recommendation catalog; turn the Algolia records into readout #1 in draft; fix the run protocol (lanes, models, runs per lane, brief format); set up the repo for the run harness and per-vendor folders.

**Phase 1: first two readouts (5 January to 6 February).**
Deliver Algolia, then SnapLogic. After each, a 30-minute debrief: what was useful, what was missing, who else needs to see it. Revise the template once, after both.

**Phase 2: readouts 3 to 10 (February to April).**
ThreeKit, Ketteq, Opkey, then five recruited vendors, using 64Labs and the contacts the first readouts produce. Automate the steps done twice by hand (case-file builder, run harness, readout renderer). Aim for one readout a week by March.

**Phase 3: detailed assessment and first optimizations (from March, for vendors who convert).**
Paid. Ron and the vendor pick about five recommendations; Ron delivers the specifics (doc rewrites, listing submissions, sandbox path, trust statement, partner and agency materials); the system re-runs the baseline at 30, 60 and 90 days to show what moved. This is where the "track impact" part of the bet gets its first evidence.

## Pricing hypothesis (judgment, not a finding)

Comparables are thin: Armature sells agent discoverability from $5,000 a month; an agent-readiness pricing assessment sells for £995; AI visibility tools run $95 to $3,000+ a month on marketing budgets.

- **Baseline readout:** free for the first five friendly vendors, in exchange for a named executive sponsor, a debrief, and permission to use anonymized findings. Paid from readout 6 (a fixed fee in the low thousands) to test willingness to pay.
- **Detailed assessment:** fixed fee, roughly $15,000 to $25,000.
- **Optimization retainer:** roughly $5,000 to $10,000 a month for about five items and quarterly re-runs.

Open risk: an agency that sells independence may distrust an assessment paid for by the vendor (64Labs hypothesis H8). Keep the method public and the runs blind.

## Metrics we track from day one

- Readouts delivered; leadership decisions recorded; conversions to detailed assessment within 90 days (target 3 of 10).
- Time Ron spends per readout (must fall as the engine grows, per the non-goal on scaling beyond Ron's time).
- Per vendor, on re-runs: shortlist rate, choice rate, human steps an agent cannot do, routes available, surface listings.

## Biggest risks

1. **Reaching the CEO.** Current contacts are not executives. Each readout asks the contact to bring one senior leader to the debrief.
2. **Model variance.** Choices swing by model and version, so readouts state the models and run counts, and re-runs pin the same ones.
3. **Recommendations that do not move anything.** Phase 3 re-runs are the test; until then recommendations are labeled as expected, not proven.
4. **Confidentiality.** Vendors' statements stay in their own records; nothing crosses between vendors.

## Decisions for Ron

1. Confirm the friendly-vendor list and order.
2. Free baseline readouts for the first five, or charge from the start?
3. Which second lane for discovery runs: a chat assistant used for planning (Claude or ChatGPT), or Cursor?

## Jira issues to add once approved

Under a new epic "MVP: baseline readouts": readout template and recommendation catalog; run protocol and harness; readout #1 Algolia; readout #2 SnapLogic; recruit vendors 6 to 10; pricing test for paid readouts; re-run and impact tracking.
