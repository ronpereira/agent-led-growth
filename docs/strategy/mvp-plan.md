# MVP plan: baseline readouts with friendly customers

Status: draft for Ron's review, 2026-12-18. Jira: ALG-6. Built only on the [core thesis](thesis.md) and what Ron has said in this project. Friendly customers are not named yet; Ron fills them in.

## The MVP in one paragraph

The MVP is a **baseline readout** that Ron delivers to a SaaS vendor's senior leadership. It shows, on external evidence and run blind, how AI tools and coding agents find, evaluate, connect to and trust the vendor's product, and ends with a short ranked list of **recommended optimizations** with owners. The system gathers and scores the evidence; Ron curates it, writes the recommendations and delivers them. Nothing is built for the vendor by the system in the MVP. The readout succeeds when leadership records a decision and engages for a **detailed assessment**. Target from the thesis: 3 of the first 10 readouts convert within 90 days.

## Who goes first

Ron's friendly customers, where he has done preliminary research. Order them by:

1. **Access to senior leadership.** The thesis targets the CEO; a readout that never reaches an executive can't test the metric.
2. **Research already done.** Less new work before the first readout.
3. **Spread of situations.** At least one vendor that already offers agent routes (API, MCP server, skills) and one that doesn't, so the template is tested on both.

| Order | Vendor | Exec sponsor | Research on hand | Situation |
|---|---|---|---|---|
| 1 | _Ron to fill_ | | | |
| 2 | | | | |
| 3 to 5 | | | | |
| 6 to 10 | To recruit | | | |

## What a baseline readout contains

Same template for every vendor, so readouts compare and the engine is reusable.

### How the evidence is gathered: three stages

Ron's early prototype (an e-commerce search vendor, blind runs) showed why one blind run is not enough: the vendor was never selected, so the runs never reached how the agent sees its interoperability, connectivity or governance. The assessment therefore runs in three stages, each answering a different question.

| Stage | Question | How it runs | Blind? | Output |
|---|---|---|---|---|
| 1. Selection | Is the vendor chosen? | Outcome brief, vendor never named. Repeated across tools (a coding agent and a chat assistant used for planning), prompt variants and pinned models. | Yes | Selection rate (named, shortlisted, chosen, still in the final plan), what was chosen instead (a competitor, or build in-house), and the agent's stated reasons |
| 2. Comparison | How does the agent rate the vendor against the alternatives? | Same brief, with a shortlist that includes the vendor alongside what stage 1 chose, without saying which is preferred. | Partly (vendor appears, not favored) | How the agent describes the vendor's value, where it ranks it and why, what it believes about price, effort and risk, and where it gets those beliefs |
| 3. Build path | If chosen, how far can the agent get? | Vendor named. The agent researches docs, access and tools and produces a detailed POC plan, stopping short of a full build. | No, labeled non-blind | Docs reached and used, routes (API, MCP, skills, CLI), steps only a person can do, governance and commercial questions it could and could not answer, and the POC plan itself |

Stage 1 is the headline number and the one re-runs track. Stage 2 explains it. Stage 3 shows what fixing it would take. Stage 3 findings are always labeled non-blind, so the thesis's guardrail against name bias still holds.

### Readout sections

1. **Executive page.** Three to five findings in plain words, the one decision leadership is asked to make, and what happens if they do nothing.
2. **Selection (stage 1).** Selection rate by tool and model, what won instead, and why.
3. **How agents see the vendor (stage 2).** Value proposition as the agent states it, against the alternatives, and the sources behind its beliefs.
4. **Build path (stage 3).** Documentation, evaluation (sandbox, free tier, proof of concept), connection routes, steps only a person can do, governance and commercials, with the POC plan attached.
5. **Recommendations.** Up to 10, ranked, each with owner (product, docs, partnerships, pricing, security), effort, the stage it should move, and how a re-run will show it.
6. **Method and limits.** Sources, runs, what was not done, confidence per finding, and which findings are non-blind.

**Guardrails (from the thesis):** stage 1 is always blind; no finding without a source; Ron spot-checks before anything is shared; one vendor's findings are never shown to another.

## How the work is split

| The system does | Ron does |
|---|---|
| Builds the outcome brief per vendor | Picks the outcome and category with the vendor |
| Runs the three stages and logs every run | Spot-checks runs and findings |
| Reads public docs, listings and trust pages | Rules on judgment calls |
| Scores what is countable | Writes and ranks the recommendations |
| Renders the readout | Delivers it and records leadership's decision |
| Re-runs the same brief later | Agrees the re-run date with the vendor |

Automate a step only after it has been done by hand for two vendors. The thesis says the engine must scale beyond Ron's time, so track Ron's hours per readout.

## Phases

**Phase 0, about 3 weeks: build the template and run protocol.** Readout template, recommendation catalog, outcome-brief format, run protocol (lanes, models, runs per lane), per-vendor folders in this repo. Pick the first two friendly customers.

**Phase 1, about 4 weeks: first two readouts.** Deliver readouts 1 and 2, then a 30-minute debrief each: what was useful, what was missing, who else should see it. Revise the template once.

**Phase 2, about 8 to 10 weeks: readouts 3 to 10.** The rest of the friendly customers, then recruit to reach 10. Automate the steps done twice by hand. Aim for one readout a week.

**Phase 3, for vendors who convert: detailed assessment and first optimizations.** Ron and the vendor choose about five recommendations; Ron delivers the specifics; the system re-runs the baseline at 30, 60 and 90 days to show what moved. This is the first evidence for the "track impact" part of the bet.

## Commercial hypothesis (to test, not decided)

- **Baseline readout:** free for the first friendly customers in exchange for an executive in the room, a debrief and permission to use anonymized findings; a fixed fee after that.
- **Detailed assessment:** fixed fee.
- **Optimization:** recurring fee covering a handful of recommendations and quarterly re-runs.

Prices to be set after a pricing research pass (ALG-6) and the first debriefs.

## Metrics from day one

- Readouts delivered, leadership decisions recorded, conversions within 90 days (target 3 of 10).
- Ron's hours per readout.
- Per vendor, on re-runs: stage 1 selection rate and build-instead rate (the headline), plus stage 3 steps only a person can do and routes available.

## Biggest risks

1. **Not reaching the CEO.** Each readout asks the contact to bring a senior leader to the debrief.
2. **Model variance.** Agents' choices differ by model and shift with updates, so readouts state models and run counts, and re-runs pin them.
3. **Recommendations that don't move anything.** Labeled as expected until Phase 3 re-runs show movement.
4. **Name bias.** Stage 1 never names the vendor; stage 2 and 3 findings are labeled as such and never reported as selection evidence.

## Decisions for Ron

1. Who are the friendly customers, and in what order?
2. Free baseline readouts for the first ones, or charge from the start?
3. Which lanes for discovery runs?

## Jira issues to add once approved

Under a new epic "MVP: baseline readouts": readout template and recommendation catalog; run protocol and harness; readout #1; readout #2; recruit vendors to reach 10; pricing test; re-run and impact tracking.
