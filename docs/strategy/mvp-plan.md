# MVP plan: baseline readouts with friendly customers

Status: draft for Ron's review, 2026-12-18. Jira: ALG-6. Built on the [core thesis](thesis.md) and what Ron has said in this project. Ron's earlier prototype documents were read as background only.

## The MVP in one paragraph

The MVP is a **baseline readout** that Ron delivers to a SaaS vendor's senior leadership. It shows, on external evidence, how AI tools and coding agents find, choose, connect to and trust the vendor's product across three dimensions: **interoperability, distribution and trust**. It ends with a short ranked list of **recommended optimizations** with owners. The system gathers and scores the evidence; Ron curates it, writes the recommendations and delivers them. Nothing is built for the vendor by the system in the MVP; later, Claude recommends and builds the optimizations. The readout succeeds when leadership records a decision and engages for a **detailed assessment**. Target from the thesis: 3 of the first 10 readouts convert within 90 days.

## The three dimensions

| Dimension | What it covers |
|---|---|
| **Interoperability** | Whether an agent can reach and use the product: documentation, APIs, MCP servers, skills, CLIs, sandboxes and free tiers for a POC, and the steps only a person can do. Connecting to the product is part of this dimension, not a separate one. |
| **Distribution** | Whether agents find, understand and choose the vendor: selection in plans, how the agent states the value proposition against alternatives, presence in marketplaces and catalogs, and whether commercials (pricing, procurement) let it be proposed. |
| **Trust** | Whether an agent can find and explain what an enterprise needs to approve the vendor: security, compliance, data terms, governance of agent access, and whether the solution built on it can be trusted. |

## How the evidence is gathered: three stages

Ron's prototype (an e-commerce search vendor, blind runs) showed that one blind run is not enough. The vendor was never selected, so the runs never reached how the agent sees its interoperability or trust. The assessment therefore runs in three stages.

| Stage | Question | How it runs | Blind? | Feeds |
|---|---|---|---|---|
| 1. Selection | Is the vendor chosen? | Outcome brief with the vendor never named. Repeated across tools, prompt variants and pinned models. | Yes | Distribution: selection rate (named, shortlisted, chosen, still in the final plan), what won instead (a competitor, or build in-house), the agent's stated reasons |
| 2. Comparison | How does the agent rate the vendor against the alternatives? | Same brief, with a shortlist that includes the vendor next to what stage 1 chose, with no preference stated. | Partly (vendor appears, not favored) | Distribution, plus how the agent perceives interoperability and trust: value, price, effort and risk as it believes them, and the sources behind those beliefs |
| 3. Build path | If chosen, how far can the agent get? | Vendor named. The agent researches docs, access, tools, governance and commercials and produces a detailed POC plan, stopping short of a full build. | No, labeled non-blind | Interoperability and trust: docs reached and used, routes, steps only a person can do, questions it could and could not answer, and the POC plan itself |

**Stage 1 is the headline number, and the one every re-run tracks.** Stage 3 shows whether the vendor could work if chosen, not whether it will be chosen. So recommendations are judged by whether they move the stage 1 number on a re-run, and stage 2 and 3 findings are never reported as selection evidence.

## Clean runs, built in

The readout is only worth something if the runs are clean. These rules are part of the harness, not a checklist someone remembers:

1. **Fresh workspace per run.** A new, empty session each time: no memory, no project files, no instructions files, no prior conversation, no cached results.
2. **No vendor leakage in stage 1.** The brief, workspace, file names, environment and tool configuration never contain the vendor's name or aliases. The harness checks this by text search before every stage 1 run and refuses to start if it finds one.
3. **Pre-registered inputs.** Briefs, prompt variants, the candidate list and the scoring rubric are fixed and versioned before the first run, and kept outside the agent's workspace.
4. **Everything logged.** Tool, model and version, date, tools and permissions available to the agent, the exact prompt, and the full transcript, saved per run.
5. **Repeats.** Several runs per tool, model and prompt variant, so the readout reports a rate with its spread, not a single answer.
6. **No steering.** Nobody intervenes mid-run. A run that needs a person to continue is recorded as stopped at that step, which is itself a finding.
7. **Separate scoring.** A scoring step reads the logs against the rubric, with scripts for anything countable. Ron spot-checks a sample before anything is shared.
8. **Stages kept apart.** Stage 2 and 3 runs are stored and labeled separately, so they never contaminate stage 1 numbers.
9. **Re-runs replay the same inputs.** Same briefs, same models where still available, and a note of anything that changed.

## What a baseline readout contains

1. **Executive page.** Three to five findings in plain words, the one decision leadership is asked to make, and what happens if they do nothing.
2. **Distribution.** Stage 1 selection rate by tool and model, what won instead and why; stage 2 value proposition as the agent states it; marketplace and catalog presence; commercials as the agent sees them.
3. **Interoperability.** From stage 3: documentation, evaluation path for a POC, routes, steps only a person can do, with the POC plan attached.
4. **Trust.** From stages 2 and 3: what the agent could and could not establish about security, compliance, data terms and governance.
5. **Recommendations.** Up to 10, ranked, each with owner (product, docs, partnerships, pricing, security), effort, the dimension it should move, and how a re-run will show it.
6. **Method and limits.** Run counts, models, what was not done, confidence per finding, and which findings are non-blind.

## Who goes first

Ron's friendly customers. Order them by access to senior leadership, research already on hand, and spread (at least one vendor that already offers agent routes and one that doesn't). Ron to name them.

## What we build: an operator console outside the Claude apps

A standalone web app that Ron operates through a chat interface, and can demo live to a vendor's leadership. It does not live inside the Claude apps. Claude models are used through the API, and later to recommend and build the optimizations themselves.

| Part | What it does |
|---|---|
| **Chat console (Ron)** | Ron sets up a vendor and outcome, approves the brief, starts runs, asks questions of the results ("what won instead in stage 1, and why?"), edits recommendations and exports the readout. A model behind the chat calls the engine's tools; it never runs assessments itself. |
| **Run engine** | Runs each stage as a separate job in a fresh, isolated workspace, given only the approved brief. The chat conversation never reaches a run, so the clean-run rules hold. Drives several AI tools, since the assessment has to test more than one. |
| **Results store** | Every run's log, scores, recommendations and readout, kept apart per vendor. |
| **Readout view** | The readout as a page Ron can walk through on a call, with drill-down into the runs behind each finding, plus an export. |

Defaults unless Ron says otherwise: a TypeScript web app with a database and a job queue, on a simple cloud host behind a login.

Later, on the same data: a vendor-facing view where leadership questions its own readout, and an optimization step where Claude drafts and builds the recommended changes (docs, listings, skills, MCP servers) for Ron to review.

## The first three weeks: demo-ready by 8 January

Ron demos to leadership on a call on Friday 8 January. Today is Friday 18 December, and the window includes the holidays. "Initial solution" means **the console running all three stages cleanly for one vendor and showing a reviewed readout**, not ten readouts or a finished product.

**Week 1 (21 to 27 December): engine and harness.**
- Repo layout: engine kept apart from per-vendor data.
- Clean-run harness for the first tool (a coding agent run headless, one fresh workspace per run), with the leak check, logging and repeats built in.
- Results store, scoring rubric for the three dimensions, readout template.
- Brief and prompt variants for vendor 1, pre-registered.

**Week 2 (28 December to 3 January): console and runs.**
- Chat console with its tools (set up vendor, approve brief, start runs, query results, edit recommendations).
- Stage 1, 2 and 3 runs for vendor 1, then the second tool (a chat assistant through its API with web search) on the same harness.
- Scoring over the logs.

**Week 3 (4 to 8 January): readout and demo.**
- Readout view and export, built from the scored runs.
- 5 to 6 January: Ron reviews, spot-checks runs and writes the recommendations.
- 7 January: dry run of the demo. 8 January: demo.

**Cut from the first three weeks:** more than two tools; more than one model per tool; the vendor-facing view; Claude building optimizations; automated trust-page reading beyond what the stage 3 agent finds; scheduled re-runs; pricing.

**Dependencies:** an Anthropic API key (and keys for any other tool tested) with a spending cap; a hosting account; Ron's choice of vendor 1 and the outcome brief; about two hours of Ron's review on 5 to 6 January.

## After the first three weeks

- **Readouts 2 to 5:** the rest of the friendly customers, one a week, with a 30-minute debrief after each: what was useful, what was missing, who else should see it. Revise the template once after readout 2.
- **Readouts 6 to 10:** recruited vendors. Automate any step done twice by hand.
- **Detailed assessment, for vendors who convert:** paid. Ron and the vendor choose about five recommendations; Ron delivers the specifics; the system re-runs the baseline at 30, 60 and 90 days to show what moved in stage 1.

## Commercial hypothesis (to test, not decided)

Superseded by the draft [business model and go-to-market](business-model.md) once Ron approves it.

- **Baseline readout:** free for the first friendly customers in exchange for an executive in the room, a debrief and permission to use anonymized findings; a fixed fee after that.
- **Detailed assessment:** fixed fee.
- **Optimization:** recurring fee for a handful of recommendations and quarterly re-runs.

Prices are set after a pricing research pass and the first debriefs.

## Metrics from day one

- Readouts delivered, leadership decisions recorded, conversions within 90 days (target 3 of 10).
- Ron's hours per readout (must fall, per the thesis non-goal on scaling beyond Ron's time).
- Per vendor, on re-runs: stage 1 selection rate and build-instead rate (the headline), plus stage 3 steps only a person can do and routes available.

## Biggest risks

1. **Not reaching the CEO.** Each readout asks the contact to bring a senior leader to the debrief.
2. **Model variance.** Choices differ by model and shift with updates, so readouts state models and run counts, and re-runs pin them.
3. **Recommendations that don't move anything.** Labeled as expected until a re-run shows stage 1 movement.
4. **Leakage.** Built-in leak checks and fresh workspaces; any run that fails a check is discarded and logged.

## Decisions for Ron

1. Which vendor goes first, and what outcome brief do we give the agent? (This is the vendor shown in the 8 January demo, unless the demo uses a different one.)
2. Which second tool: a chat assistant through its API (scriptable, so it fits the clean-run rules), or another coding agent?
3. Free baseline readouts for the first friendly customers, or charge from the start?

## Jira issues to add once approved

Under a new epic "MVP: baseline readouts": clean-run harness; results store; chat console; readout view; readout template and rubric; vendor 1 brief and prompt variants; vendor 1 stage 1 to 3 runs; second lane; scoring scripts; vendor 1 readout; readouts 2 to 5; recruit vendors to reach 10; pricing test; re-run and impact tracking.
