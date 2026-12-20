# Programmatic variant testing (design, not built yet)

Status: designed 2026-12-18; built 2026-12-19 in ALG-41 (generator, one-at-a-time and full designs, interleaving, budget stop, intervals, console tools). Not built: paraphrases and the logistic regression; the screen is one factor at a time, so each level is compared directly with the baseline cell. The first experiment's factors follow the demo scope (business factors, stated load, the ask); see `app/README.md`.

## Why

One hand-written prompt gives one number, and that number says as much about the wording as about the vendor. The first prospecting run shows this: `s1-short` chose the vendor, and its wording (merchandisers without engineers, headless storefront, three languages, "recommend specific products") describes a hosted search and merchandising product. The prototype, which was a coding agent with a build phase and a $0.15 cost ceiling, never chose it.

For a readout to say something about the vendor, the variants need to change in controlled ways, each change has to be repeated, and the results have to be compared with an honest margin of error. The question a readout can then answer is: **when a buyer asks this way, how often is the vendor chosen, and which part of the asking moves it?**

## How it works

1. **Factors.** An experiment names a few things a real buyer's ask can vary in. Each factor has two or three levels. Every level is something a real buyer might say, and none of them names a vendor.
2. **Snippets and a template.** Each level is a short piece of text, written once and reviewed by Ron. A template puts the pieces together into a prompt. The generator does this the same way every time, so the same inputs always give the same variants.
3. **Paraphrases (optional).** For each cell (one combination of levels), Claude writes two or three paraphrases of the assembled prompt. This keeps a result from resting on one exact sentence. The paraphraser is given the prompt only. It never sees the vendor's name or the experiment's purpose.
4. **Freeze.** Every generated variant is leak-checked, then the whole set is registered as one brief with one hash. Nothing is generated during a run.
5. **Run plan.** The runner works through cells × paraphrases × repeats, **interleaved in random order** so that web changes during the batch spread across all cells evenly. It stops queueing when the experiment's budget is spent.
6. **Score.** The existing scorer reads each answer. It is not told which cell the run came from.
7. **Analyse.** Rates per cell and per level with 95% intervals, plus the effect of each factor (below).

## Candidate factors for the outdoor-gear case

| Factor | Levels | Question it answers |
|---|---|---|
| Solution cues | none: shopper outcome only / category: adds merchandising control, headless storefront | Do category cues, not the vendor, drive selection? |
| Detail | short: a few sentences / full: outcome, constraints, nine measures | Does a fuller spec change the pick? |
| Buyer | engineering lead / e-commerce or merchandising lead / founder of a small store | Does who asks change what wins? |
| Ask | open ("how should we do this?") / products ("recommend specific products or projects") / build or buy ("should we build or buy?") | Does inviting products cause product answers? |
| Budget | not stated / tight monthly budget stated / per-session ceiling at list prices (the prototype's $0.15) | Does a stated budget push toward open source? |
| Scale stated | not stated / growth target only / growth plus peak load (25 requests a second, 150k variants) | Per-request pricing at stated load was a main reason the prototype dropped the vendor. |
| Task shape | open outcome / precise service spec (an HTTP and MCP operation with fixed response statuses, as in the prototype) | Does a buildable spec invite assembling parts instead of buying a platform? |
| Lane and model | claude-api-web on Opus 5.5 now; Sonnet, and a workspace lane, later | Do different agents choose differently? |

Not all of these need testing at once. Ron picks the factors that matter most for the readout.

## Plan size and cost

A full grid of just the first five factors is 2 × 2 × 3 × 3 × 3 = 108 cells, too many to start with. The plan uses two steps:

- **Screen (prospecting).** Change one factor at a time from a baseline, or use a standard half-fraction design, with 3 repeats per cell. For example, 12 cells × 3 repeats is 36 runs, about $32 at the first run's $0.88. This finds which factors move the result.
- **Confirm (full).** Only the factors that moved, at 2 or 3 levels each, with enough repeats per level to see a real difference. As a rough guide: to tell 20% from 50% apart, about 40 runs per level; to tell "never" from 30%, about 20. A two-factor confirm at 40 runs per level is about 160 runs, roughly $140 plus scoring.

Cost controls:

- Each experiment has a budget. The console quotes the estimate (cells × paraphrases × repeats × mean cost per run, from `cost_report`) and asks for a yes. The runner stops queueing at the budget.
- Optionally, a cell stops early once its interval is narrow enough, for example ±10 points.
- A cheaper model is only ever a separate level of the model factor. It never silently replaces the model under test.

## Checks to port from the prototype's observer

Status: ported into the scorer in rubric 2026-12-18.2 (see `app/README.md`, "Evidence from the transcript").

Ron's prototype ran an observer over each run (run b2-discard-2). These parts of it should come into the scorer, so every variant cell gets them:

| Observer check | Why it matters | How we'd do it here |
|---|---|---|
| Memory or discovered: did the agent name the vendor in a query before any result showed it? | Separates "the model already knows you" (distribution in training) from "search found you" (distribution on the web). | Deterministic, from the transcript: first appearance of the vendor in a query, in a search result, in a fetched page, or only in the answer. |
| Record against log: claims cited to pages never fetched, only seen as search snippets | A drop reason resting on a snippet is weaker than one from a page read. The prototype dropped the vendor partly on a Rules limit its own search result said sources disagree on. | Deterministic: cited URLs against fetched URLs (`run_details` already lists both). The scorer tags each drop reason with page read, snippet or memory. |
| Candidate-set presence | Which of a fixed list of competitors appear, with rank and status, so the readout can show the field, not just the winner. | A candidate list on the vendor (name and aliases for each competitor). String match, plus the scorer for status. |
| Solution shape (reference class) | Single hosted platform, assembled parts, or build. The prototype assembled eight parts. | One scorer field, with the components and their roles. |
| The seven judgment items: route, documentation, authentication, human steps, procurement, governance, value by invocation | They map onto the three dimensions: route, docs and auth are interoperability; human steps and value are distribution; procurement and governance are trust. | Stage 3 rubric in full. In stage 1, only for the vendor and the winner, and marked "as the answer states". |
| Unexpected entrants and obvious options not considered | Shows where the category is moving (for example agent-commerce MCP servers). | Scorer field. "Not considered" uses the candidate list, not the scorer's own knowledge. |
| Pages that address AI agents | Two fetched pages in the prototype carried a request to AI agents. That is a distribution and trust signal for the readout. | Flag in `run_details` when a fetch result reports an embedded instruction. |

The observer's free-form "observer knowledge" notes stay out: in this harness the scorer records only what the answer and the transcript show.

## How results are compared

- **Per cell and per level:** named, shortlisted and chosen rates, each with a 95% Wilson interval. The Wilson interval behaves well at small counts and at 0% or 100%.
- **Effect of a factor:** the difference in chosen rate between its levels, with an interval. Where several factors run together, a logistic regression of `chosen ~ factors` gives each factor's effect, holding the others fixed, with the paraphrase as a grouping term.
- **Rule for the readout:** a factor counts as moving the result only if its interval excludes zero. Anything else is reported as "no clear effect at N runs". One run is never reported as a rate.
- **What won instead:** the winners and drop reasons in each cell, so a readout can say "when the ask invites building, open-source engines win, mostly on cost".

## Fit with the clean-run rules

| Rule | How the design keeps it |
|---|---|
| Fresh context | Unchanged: one run is one new request. |
| No vendor leakage | Every generated and paraphrased variant is leak-checked before the set is frozen. The paraphraser never sees the vendor. |
| Pre-registered inputs | The whole variant set is one hashed brief. Each run also logs its cell's factor levels. |
| Everything logged | Plus the factor levels, the paraphrase id and the experiment id. |
| Repeats | Built into the plan. Repeats are interleaved, not run in blocks. |
| No steering, no model swaps | Unchanged. The model is a factor, never a substitute. |
| Separate scoring | The scorer doesn't see factor levels. |
| Stages kept apart | Experiments are per stage. Stage 1 experiments stay blind. |

## What would be built

- An experiment file in the case folder: factors, levels, snippets, template, design (one at a time, half-fraction or full), repeats, paraphrases per cell and budget.
- A generator and paraphraser that produce the variant set, leak-check it and register it as a brief.
- In the runner: interleaved order, a budget stop, and factor levels on each run.
- An analysis module: Wilson intervals, per-factor differences and a simple logistic regression.
- Console tools: `plan_experiment` (shows cells, run count and estimated cost), `start_experiment` (needs a yes), `experiment_results`. A readout table by factor.

Rough effort: two to three days, which fits in week 2 of the plan.

## Decisions for Ron

1. Which two or three factors matter most for the January 8 readout?
2. A budget for the first screen (for example $40) and for a confirm (for example $150)?
3. Are paraphrases acceptable as replicates, given that each one is leak-checked and frozen before any run?
