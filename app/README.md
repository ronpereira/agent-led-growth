# Operator console (MVP)

A standalone web app that Ron operates through a chat interface. It runs the three-stage assessment from [`docs/strategy/mvp-plan.md`](../docs/strategy/mvp-plan.md) with clean runs built in, stores every run, and scores the results. Jira epic: ALG-12.

## How it fits together

| Part | Where | What it does |
|---|---|---|
| Chat console | `src/console/`, `src/public/index.html` | The operator chats; a model calls the engine's tools (set up vendor, register brief, start runs, score, summarize). It never runs an assessment itself. |
| Run engine | `src/engine/` | Builds each run's input from a registered brief, leak-checks stage 1, calls a lane, logs everything. |
| Lanes | `src/engine/lanes/` | One per AI tool under test. Today: `claude-api-web` (Claude through the Messages API with web search and fetch). The `claude-whatif-...` lanes (`lanes/whatIf.ts`), one for each folder in `whatif/`, are the same model for simulated with-and-without tests only: each serves one vendor's draft page in place of the live one on the "with" side ([plan](../docs/decisions/2026-12-28-trust-page-test.md), [how to add a vendor](whatif/README.md)). Next: a coding-agent lane with a fresh workspace per run. |
| Results store | `src/store/` | Postgres when `DATABASE_URL` is set, a local JSON file otherwise. |
| Cases | `cases/` | Outcome, constraints and prompt variants. Named after the case, never the vendor. |

## Clean-run rules, as implemented

1. **Fresh context.** Each run is a new API request with one user message, no system prompt, no memory, no files, no earlier turns (`lanes/claudeApi.ts`, `inputs.ts`).
2. **No vendor leakage in stage 1.** Every string the agent receives, including tool configuration and object keys, is searched for the vendor's name and aliases, also with spaces and punctuation removed. A failing run is recorded as `rejected_leak` and never sent (`leakCheck.ts`, `runner.ts`). Briefs are checked again when registered.
3. **Pre-registered inputs.** A brief is frozen and identified by the SHA-256 of its content; every run records the hash (`briefs.ts`).
4. **Everything logged.** Lane, pinned model, the model the API reports serving, settings, exact prompt, full transcript, usage, stop reason, timestamps.
5. **Repeats.** Each variant runs N times; summaries report counts and rates per lane, model and variant.
6. **No steering, no model swaps.** Runs are unattended. Server-side refusal fallbacks are off for runs, because they would switch the model under test; a refusal is its own status.
7. **Separate scoring.** A scorer reads the finished answer afterwards (`scorer.ts`). Name mentions are counted by string match, not by the model.
8. **Stages kept apart.** Each run carries its stage and blindness; the stage 1 summary counts only blind, completed, scored runs.

## Evidence from the transcript

Scoring adds evidence read straight from each run's transcript, with no model (`engine/evidence.ts`), ported from the prototype's observer:

- **Memory or search:** whether the agent named the vendor in a query (or fetched its page) before any search result showed it, found it in results, or named it only in its answer.
- **Basis:** whether what it says about the vendor rests on pages it read, search snippets only, or memory, and which cited URLs were never fetched.
- **Competitors:** the same for each tracked competitor (`set_competitors`; used only when scoring, never sent to an agent). Saved candidate sets live in `candidate-sets/`, outside the case folders, so no lane that copies a case can see them. `outdoor-gear-search.json` is Ron's set locked 2026-11-25: 20 competitors in three tiers with procurement tags as of that date. The stage 1 summary reports each competitor with its tier, a roll-up per tier, and other entrants (options outside the set), which are listed for review and never added to the set retroactively.
- **Pages that address AI agents**, flagged with an excerpt.
- **Tool limit:** whether the run used every search or fetch it was allowed (`reachedToolLimit`), and how many refusals are visible (`toolLimitHits`). A call refused inside code the agent wrote shows only as a failed code run, so the refusal count can be low; go by `reachedToolLimit`. `score_runs` with `refresh_evidence` adds this to runs already scored, free.

The rubric (version 2026-12-18.2) also records every option with its status, the solution shape (single platform, assembled, build) and the prototype's seven judgment items for the vendor and the winner, scored only from what the answer states. `score_runs` with `rescore` re-scores runs scored under an older rubric.

### Why agents choose the vendor

The rubric sorts reasons for dropping the vendor, not reasons for choosing it. `score_strengths` reads a stage 1 batch's finished answers once more and records every strength each states for the vendor (`engine/strengths.ts`), in fixed types. It starts no new runs, keeps the existing scores and stops at a budget. Every strength needs a quote; code checks that the quote is in the answer and leaves it out of the counts if not. A passage used against the vendor, or as a bare fact, is kept for review but not counted. `strengths_summary` (free) compares runs that chose the vendor with runs that did not, because a strength that both groups praise doesn't explain the choice. To check the counts by hand, `/api/vendors/<id>/batches/<batch>/strengths` downloads the batch's answers, scores and every strength read, counted or not, as one file.

## Cost per run

Every run is tagged `prospecting` (a small, cheap first look at a vendor) or `full` (the repeated runs a readout is built on). After a run, its cost is estimated at list prices from the token and web-search counts the API reports, and stored with the price-table version (`engine/cost.ts`). Scoring cost is stored with each score. What the console chat itself costs is recorded per message and shown in the console's cost report, apart from the runs. Ask the console for a cost report, or open `/api/vendors/<id>/costs`: total, mean, min and max per run, by purpose and stage, then by lane, model and variant. Before starting a batch, the console quotes the expected cost from past runs of the same stage and purpose. A batch can carry a budget: the runner stops sending runs once it is spent and records the rest as `skipped_budget` (runs already in flight finish, so it can go over by up to their cost).

Prompt caching is on for runs and for the console chat. A run takes many steps inside one request, and each step re-reads everything found so far; caching bills that repeat at the model's cache-read price instead of the full input price. It changes the bill, not the answers, so runs from before and after it was turned on (2026-12) can be compared.

**Repeats are refused.** The runner won't start a batch with the same brief, lane and purpose as one that is still open or was started in the last 24 hours, unless the operator confirms they want a second one. A batch where every run failed doesn't count.

**Batches survive a restart.** While a batch runs, the app renews a heartbeat on its row in `open_batches`. After a restart the app takes over any batch that has been silent for 3 minutes and sends the runs that are left. A run that was in flight is lost: it is marked as an error, counted against the budget at the highest cost of a run like it, and replaced once. A resumed batch sends a run only if the original budget covers it at that same highest cost. It is not resumed if the lane's model or settings changed, or if it has a budget and no run like it has a known cost. Batches cut off before this existed have no row in `open_batches`, so they are never resumed.

## Run locally

```bash
cd app
npm install
ant auth login        # or set ANTHROPIC_API_KEY
npm run dev           # http://localhost:3000 (no password needed on localhost)
npm test
```

## Deploy on Railway

1. In Railway, create a project from the GitHub repo `ronpereira/agent-led-growth`, and set the service's **Root Directory** to `app`.
2. Add a **Postgres** database to the project. Railway sets `DATABASE_URL` on the service when you reference it (Variables, then Add reference, then `DATABASE_URL`).
3. Under the service's **Variables**, add:
   - `ANTHROPIC_API_KEY`: your key (create one in the Claude Console, with a spending limit set there).
   - `OPERATOR_PASSWORD`: the password for the console. The app refuses to start without it when deployed.
4. In the service's **Settings**, set these. They live in Railway, not in this repo, because Railway stops reading `railway.json` on 2027-01-01:
   - Build command: `npm ci && npm run build`
   - Start command: `npm start`
   - Healthcheck: HTTP, path `/healthz`
   - Restart policy: On Failure
   - Watch paths: `/app/**` (so a docs-only merge doesn't redeploy; a redeploy interrupts a running batch, which loses the runs in flight and resumes about 3 minutes later)
5. Under **Settings, Networking**, generate a domain. Open it, sign in as `operator` with your password.

Optional variables: `RUN_MODEL` (default `claude-opus-5-5`), `CONSOLE_MODEL` (default `claude-opus-5-5`), `RUN_CONCURRENCY` (default 3), `OPERATOR_USER`, `READOUT_LOGINS` (below).

### Give a vendor its own login

The operator login opens the console and every vendor's results, so never share it. To let a vendor open its readout, set `READOUT_LOGINS` under **Variables** to `<readout slug>=<password>`, with commas or new lines between vendors:

```
algolia-2027-01-08=<a password of 16 or more characters, with no commas>
```

The vendor opens `/readout/<slug>/` and signs in with the slug as the username. That login opens that one page. The console, the data addresses, other readouts and the separate pilot page answer "not found". A mistake in the variable stops the app from starting, so a wrong entry can't open too much. Remove the entry to end the access. Changing the variable restarts the app, which cuts off runs in progress. To check a vendor login yourself, use a private browser window.

## Experiments (variant screen)

An experiment file in a case's `experiments/` folder names a few factors a buyer's ask can vary in, each with two or three levels written as short snippets, and a template that puts them together (`engine/experiments.ts`). The generator turns the design (one factor at a time from a baseline, or every combination) into cells, renders one prompt per cell, leak-checks them, and freezes the whole set as one brief whose hash covers the experiment file. Runs are interleaved in random order across cells, carry their cell's factor levels, and stop at the budget. `engine/analysis.ts` reports named, shortlisted and chosen rates and the share of plans that buy a commercial service, per cell with 95% Wilson intervals, and each level's effect against the baseline with a 95% Newcombe interval; an effect counts only if that interval excludes zero. A one-at-a-time experiment can set `baselineRepeats` to give the shared baseline cell more runs, since every level is compared with it. Results also report research depth per cell (mean searches and pages read, and the share of runs that hit the lane's tool limit), so a difference caused by less research is visible. Console tools: `list_experiments`, `plan_experiment` (no spending), `start_experiment`, `experiment_results`.

The first experiment is `outdoor-gear-search/v1/experiments/s1-screen.json`: the baseline cell is `s1-short` word for word, and one cell each adds three-year cost of ownership, a two-developer team, EU sales with SOC 2 and GDPR needs, a ten-week launch, stated load at two levels (about 2 million or about 10 million search requests a month, each with its peak), a monthly budget of about $1,000, or a different ask (build or buy, open question). 10 cells, 16 runs for the baseline and 8 for each other cell (88 runs), $95 budget.

The pilot baseline is `outdoor-gear-search/v1/experiments/pilot-baseline.json`: three short, plan-shaped briefs for a mid-market retailer (search that understands shoppers, a growing catalog run by merchandisers, a shopping assistant), 45 blind runs each, 135 in all, purpose full, $300 budget. It is the frozen measurement the pay-on-results pilot is judged on: after the vendor publishes, exactly this file is run again. Sources for each value: `docs/research/variant-values-sources.md`.

`/api/batches/<batch id>/pages?match=<part of an address>` downloads the page text a batch's agents received from matching addresses, with each run's answer, to check by hand what came back. A fetch marked as read can still have returned an empty page. Repeat `match` for more addresses. Free.

## Readout written as a document

A readout can be one page of words in `readouts/<slug>.html`. Algolia's is one (`algolia-2027-01-08`). It opens at `/readout/<slug>/`, fits a phone, and has an "Export to PDF" button. It has no pilot page and no data address, and nothing in it is counted live.

To add one for another vendor, agree the words in a document first, export it as HTML, and save the part from the title down, with no styling or scripts. Draw a bar chart as in Algolia's file, because charts don't come through the export. The file doesn't follow later edits to the document, so change both. Tests check that it names the vendor instead of "you" and holds no links to our own systems.

## Readout and pilot offer screen

This is the older layout, built from a data file. Only the invented layout sample uses it in the app.

The view shown to a vendor's leadership on the call, in the order set by [`docs/strategy/demo-must-prove.md`](../docs/strategy/demo-must-prove.md): the frame, the fixes placed on the eight-step cycle, the proof (one fix tested with and without, labelled simulated, with how many runs read the page), the evidence across the whole cycle with the belief audit, advice for leadership, and the pilot offer last (option C from [`pilot-offer.md`](../docs/strategy/pilot-offer.md): proven lifts fix by fix, one proven fix is a pass, plus the standing ledger).

- Open `/readout` for the list, `/readout/<slug>/` for a readout, `/readout/<slug>/pilot` for the pilot offer on its own, `/api/readouts/<slug>` for the data. These need the operator login; a vendor's own login opens only `/readout/<slug>/` ([setup](#give-a-vendor-its-own-login)). "Export to PDF" prints one section per landscape A4 page.
- Content lives in `readouts/<slug>.json`, outside `cases/` so no lane sees a vendor's name. Each part that waits on results has `status: "pending"` and shows what it is waiting on; set it to `"ready"` and fill the fields to drop the results in. Steps 4 to 8 work the same way per step (`measured`, `pending`, `stated-plan`).
- Steps 1 to 3 are computed live from the frozen baseline batch named in `baseline.batchId` when its scored runs are in the store, and fall back to the numbers in the file.
- "How an agent decides" (optional `decision` in the file) sits between the frame and the fixes: the agent's path in five steps, real runs of the same request side by side, and what they mean for the vendor. A fix's `pathStep` points to the step it acts on. Copy facts from the run's details page, and say how often the vendor was chosen on that request.
- Every view checks the readout against the demo rules (3 to 5 fixes, more than one step, every fix sourced with a baseline and target, steps 7 and 8 a stated plan, the proof says how many runs read the page) and lists any problem at the top of the screen. Problems are not printed.
- `readouts/layout-sample.json` fills every part with invented values under a banner, to review the layout before results are in.

## Not built yet

Paraphrases per cell (designed, not built), workspace lane (the case is plan-only, so it would get only the brief files), Railway background worker (runs execute inside the web process for now), vendor-facing view.
