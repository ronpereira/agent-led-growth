# 8 January demo: scope

Status: proposal for Ron. First drafted 2026-12-18 with Ron's four changes; revised 2026-12-19 to carry his feedback on the defensibility, business-model and demo docs (PRs 11 to 13) and his PR 13 decisions (docs/decisions/2026-12-19-north-star-and-product.md). Focus: Algolia's core e-commerce business only. Jira epic ALG-12. The items Ron agrees to get the "Jan 8 demo" release.

## The story in one line

Agents are now part of the buying team on every surface. Here is how they see Algolia today, here are the optimizations that would change that, and here is one of them already tested.

## What changed in this revision

- **The product is the optimizations, not the assessment.** The demo leads with three to five optimizations, each a change Algolia could make (information it publishes, a tool for agents such as a skill or code sample, or access), and the evidence is there to justify each one. Two different tests are involved, and they shouldn't be confused:
  - **Before the call, one page on its own (simulated).** The what-if test swaps one draft page in for one live page and shows whether that single change moves selection.
  - **After the call, all the pages together (the pilot).** Algolia publishes all three to five, and the re-run measures their combined effect on how often agents choose Algolia. The pilot result is for the set, not for each page. The report also splits runs by which new pages the agent actually read, which gives a rough sense of each page's part, but not a clean per-page result.
- **Several surfaces.** Buyers and their agents use ChatGPT, Codex, Gemini, Copilot and Claude. The demo states the plan for covering them; it runs on Claude only (Ron, 2026-12-19).
- **The buyer lens.** Briefs are written from public sources at first and validated by the vendor for later runs (Ron, 2026-12-20; real buyer briefs are out of reach for now), and category share is shown across the whole candidate set, not only Algolia.
- **Risks.** A section says what the demo starts to test about the two biggest risks: that there is no problem leaders will pay to fix, and that fixes are hard to find, build or measure.
- **Proven lifts is the north star.** Every artifact and recommendation names the buying step and the measure it targets, and the date of the re-run that will show whether it worked.
- **Lane order after the demo:** coding agents next, then the services channel or suite studios. Build work after the demo waits for the discovery calls, unless Algolia asks for and will pay for something sooner.
- **Keep-or-replace moves to just after the demo** to make room.
- **Pay-on-results pilot (Ron, 2026-12-19).** The offer at the end of the call: the pilot is free, on a handshake. Algolia publishes the optimizations, we re-run the same measurement 4 weeks later, and a pass means they sign up for the optimization program at $6,000 a month. Vendors 2 to 5 get the same terms (docs/strategy/pilot-offer.md, PR 12). This turns the baseline into a fixed, pre-registered measurement and makes the artifacts publish-ready. See "What the pilot changes" below.

## What the demo shows

An Algolia leadership call, with Ron as operator. In about 20 minutes.

### 1. The frame

The AI agent is now part of the buying team, on whichever surface the buyer uses: ChatGPT, Codex, Gemini, Copilot or Claude. It frames the problem, makes the shortlist and writes the plan that people approve. The demo shows how that member of the team sees Algolia, and what Algolia can do about it.

### 2. The product: optimizations

- **Three to five artifacts, ready to publish.** For example: an agent-facing pricing page with cost of ownership worked out at three loads; a short integration quick-start the agent can follow to a proof-of-concept plan; a page that answers the claims agents get wrong. Each one carries the drop reason it answers, the buying step it targets (for example shortlist or final plan), the measure it should move (for example chosen rate in the blind runs) and the date of the re-run that checks it.
- **One artifact tested (simulated).** The same blind cells are run with and without the draft page, and the result shows whether selection moves. It is labelled simulated. Algolia doesn't have to change anything before the call. How it works is below.
- **What Algolia would do next:** the pilot offer on one screen. The pilot is free. They publish the three to five artifacts, and we re-run the frozen baseline 4 weeks after they publish. Three outcomes, agreed on the call:
  - **Pass:** chosen share rises 15 points or more. They sign up at $6,000 a month.
  - **Partial:** a rise of 5 to 15 points, or two supporting measures improve. We revise the optimizations and run one more free 4-week round, with the same test.
  - **No result:** below 5 points. Nothing is owed.

### 3. The evidence behind them

- **The funnel, across surfaces:** of N blind runs where an enterprise plans e-commerce search with an AI agent, how many framed it as buy, named Algolia, shortlisted it, chose it and kept it in the final plan. Shown for Claude, with a second surface side by side only if Ron keeps it in, and what won instead and why.
- **Category share of choice:** how often each of the 20 vendors in Ron's candidate set was named, shortlisted and chosen, grouped by tier. This is what a buyer's agent would give them.
- **Do business factors flip build to buy?** The same blind brief, with and without cost of ownership, team size, compliance needs and time to launch. The result is how often the agent switches from building (or open source) to buying, and to Algolia in particular.
- **Why, by owner:** the same evidence through interoperability, distribution and trust, with the drop reasons, the human gates and the cost-at-load result.
- **What agents believe:** claims agents made about Algolia, each marked right, wrong, stale or unverifiable, with its source (page read, snippet or memory).
- **How far agents got into Algolia's docs:** whether they reached the API reference and integration guides, or stopped at marketing and pricing pages and search snippets.
- **Named path:** stage 2 (Algolia against the stage 1 winners) and stage 3 (a detailed proof-of-concept plan), including where the agent got stuck.
- **Ask it yourself vs blind:** what an agent says when someone asks about Algolia by name, next to what blind runs choose. This shows why a "just ask ChatGPT" check isn't enough.

### 4. What happens next

- **A standing weekly panel has already started:** a small fixed set of blind runs each week, so Algolia sees a trend, and so that a shipped optimization can be measured.
- **Ron's recommendations**, with the tested artifact first.
- **Live:** Ron asks the console a question and opens one run's evidence.

## Scope and where each item stands

| # | Item | Source | Jira | Status | Work left |
|---|---|---|---|---|---|
| 1 | Clean-run engine: fresh context, leak check, frozen briefs, logging, repeats | Original plan | ALG-13 | Done (PRs 3 to 9) | None |
| 2 | Operator console: chat, tools, cost per run, run details | Original plan | ALG-14 | Done, live on Railway | Small fixes as they come |
| 3 | Algolia briefs for stages 1 to 3, with the stated-load wording; grounded in a real RFP if Ron shares one | Original plan, buyer lens | ALG-15 | Done (v1 case) | Stated-load wording; an RFP-based brief only if one is shared |
| 4 | Scorer with observer evidence and Ron's candidate set | Prototype review | ALG-16 | Done (PRs 9, 14) | Check against live runs |
| 5 | Programmatic variant screen with business factors: generator, budget stop, interleaving, intervals | Variant-testing design, Ron | new | Not started | About 2 days |
| 6 | Stage 1 runs on Claude in two parts: the variant screen (explore), then the frozen pilot baseline: fixed briefs and cells, pinned model, about 135 runs, saved as a named measurement that is re-run unchanged after Algolia publishes | Original plan, pilot | ALG-16 | 1 prospecting run | Screen about $86 (88 runs) and baseline about $215 (135 runs), with scoring, from the 20 December cost check. Both start 20 December |
| 7 | Stage 2 and stage 3 runs | Original plan | ALG-16 | Briefs ready, no runs | Register and run, 10 to 20 runs each |
| 8 | Second surface: one lane on another agent surface (ChatGPT/OpenAI or Gemini), same briefs, same clean-run rules; a smaller set of runs | Ron, several surfaces | new | Not started | About 1.5 days. Needs Ron's choice and an API key in Railway Variables |
| 9 | Cost at load, human gates and docs depth, recorded per run | Ideas doc, prototype | new | Partly (PR 9) | About 1 day in total |
| 10 | Belief audit, light: extract claims about Algolia, check the top ones against Algolia's public pages | Ideas doc | new | Partly (basis per claim) | About 1 day. Ron spot-checks |
| 11 | Category share by tier, from the candidate set | Buyer lens | new | Partly (stage 1 summary has tiers) | About half a day, in the readout |
| 12 | Optimization artifacts: three to five, publish-ready (final copy, URL and placement, facts sourced to Algolia's public pages), each with its drop reason, target step, measure and re-run date | Ron, product = optimizations | new | Not started | About 2 days, plus Ron's review |
| 13 | What-if lane (simulated): our own fetch tool serves one draft artifact in place of one live Algolia page; same blind cells with and without | Ideas doc, Ron | new | Not started | About 2 days |
| 14 | Ask it yourself vs blind: a few named questions per surface, shown next to blind results | Buyer lens | new | Not started | About half a day |
| 15 | Standing weekly panel: a small subset of the frozen baseline, run weekly, so drift shows up before the pilot re-run; competitors' share is tracked too, so a shift that moves every vendor reads as drift, not lift | Ron, pilot | new | Not started | About 1 day; about $10 to $15 a week |
| 18 | Pilot measurement plan: primary measure (Algolia chosen rate in blind runs), supporting measures (cost at load, human gates, belief audit, docs depth) with fixed definitions, their baseline values and what counts as "improved" for each, the pass, partial and no-result bands, run count, pinned model and surfaces, what counts as "published"; shown on the pilot one-pager | Ron, pilot | new | Not started | About half a day; one-pager comes from the business-model thread |
| 16 | Readout view: frame, optimizations first, then funnel, category share, three dimensions by owner, beliefs, the pilot offer last; export to PDF | Original plan, Ron | ALG-16 | Not started | About 2 days |
| 17 | Ron's review and recommendations; dry run on 7 January | Original plan | ALG-16 | Waiting on runs | About 3 hours of Ron's time, 5 to 7 January |

## What the pilot changes

Ron's pay-on-results idea fits the plan well: the evidence, artifacts, what-if test and weekly panel were already there. What changes is that the baseline becomes a measurement Algolia will pay against, so it has to be fair and fixed.

- **The baseline is frozen and pre-registered.** The variant screen is for exploring. The pilot baseline is separate: a fixed set of briefs and cells, a pinned model, a fixed run count, saved before the call. After Algolia publishes, exactly the same set is re-run. Nothing is tuned in between.
- **Size and bar (Ron, 2026-12-19).** The pass bar is a 15-point rise in Algolia's chosen share (for example 30 of 100 runs to 45), measured on about 135 runs before and 135 after. A real 15-point rise clears that about 8 times in 10. A 10-point bar would have needed about twice the runs. A rise of 5 to 15 points, or two supporting measures improving, counts as partial and earns one free second round.
- **Only surfaces that search the web count.** What a model learned in training won't change in a month, so the measurement uses search-enabled lanes only. If a second surface is in the demo, it needs its own pinned baseline, which roughly doubles the measurement cost. Recommendation: Claude only for the pilot measure, and the second surface as a stated plan.
- **Drift control.** Models and search results change over 3 to 4 weeks without Algolia doing anything. The weekly panel and the competitors' share show that drift, and the pilot report says how much of the change it could explain.
- **Supporting measures are frozen, with baseline values.** Cost at load (share of runs that price Algolia at the stated load), human gates (average count in the final plan), belief audit (share of Algolia claims marked wrong or stale) and docs depth (share of runs that reach the API reference or integration guides). Each gets a fixed definition before the baseline, is scored the same way in every run, and has its baseline value stored with the frozen set. "Improved" means a change bigger than the measure's own run-to-run swing in the baseline, fixed in advance, so a partial can't be argued after the fact.
- **Artifacts must be ready to publish,** not drafts: final copy, where each one goes on Algolia's site, and every fact traced to their public pages. Three to five of them, so one weak one doesn't sink the pilot. For example: the cost-of-ownership pricing page, a page on when to choose Algolia and when to build, and corrections for claims the belief audit marks wrong. Each names the supporting measure it should move.
- **The what-if test is the preview.** It shows the likely size of the lift before Algolia commits, and helps set a bar that is fair to both sides.
- **The clock starts when they publish.** We rerun weekly for 4 weeks after the last artifact goes live, not after the call.
- **Pilot reruns are built only if Algolia agrees to the pilot.** The weekly rerun of the frozen panel, compared before and after with intervals and split by whether the run read the changed page, is about 2 days of build after the demo. The pilot is free until a pass, so this is a build Ron chose to risk on a handshake, not paid work. The small drift panel before the demo (item 15) is part of the demo build.

## Risks the demo starts to test

The demo is also customer discovery. It can't settle these risks, but it can give a first signal on each.

- **There is no problem leaders will pay to fix.** Signal: does Algolia's leadership agree the funnel matters, ask for the artifacts, or ask what the next step costs? Ron notes the reaction against the business model's offers. One call is one data point; the GTM plan's discovery calls carry the rest.
- **Fixes are hard to find.** Signal: can every artifact be tied to a specific drop reason in the evidence? If not, it doesn't go in the demo.
- **Fixes are hard to implement.** Signal: each artifact is something Algolia could publish in days (a page, a doc), not a product change. The demo says so for each one.
- **Fixes don't move the needle, or the move can't be measured.** Signal: the what-if test, and then the pilot itself, which is a direct test of this risk with money on it. If the draft page doesn't move selection, the demo says so, and says what we'd test next.

## Cut from the demo

- **Keep-or-replace** (given a solution on Algolia, does an agent keep it?). Moves to just after the demo, with the coding-agent lane.
- **The coding-agent lane.** The chat lane is enough for the demo. Coding agents are the next lane class, then the services channel or suite studios. That build waits for the discovery calls, unless Algolia asks for and will pay for something sooner.
- **More than two surfaces.** The demo shows two, or one plus the stated plan; full coverage is the moat and comes after.
- A site-search case for healthcare or finance. The demo stays on Algolia's core e-commerce business.
- The vendor-facing view, the trust pack, model-release watch, vendor logs.
- **Steps 7 (operate) and 8 (renew) as measurements.** Both are shown as a stated plan.
- **The map of the ten surface classes** from the defensibility doc. Runs stay on one surface, maybe two (Ron, 2026-12-20).
- **Custom briefs from Algolia's own buyers.** A paid feature and a topic for the call.
- **Building solutions or product changes for Algolia.** Real pricing or product gaps go into the readout as advice only.
- **Choosing briefs or cells to reach a target Algolia share.** Never select by outcome (Ron, 2026-12-20).

## How the simulated what-if test works

Algolia doesn't need to change anything. The test answers: "if this page were live, would agents choose Algolia more often?"

1. **Draft the page.** Claude drafts an agent-facing version of one Algolia page, for example pricing with cost of ownership worked out at three loads. It uses only facts from Algolia's public pages. Ron reviews it.
2. **Control the fetch.** A what-if lane gives the agent our own page-fetch tool instead of the built-in one. Web search stays as it is. When the agent fetches the chosen Algolia URL, it gets the draft. Every other URL is fetched live, as normal.
3. **Run two arms on the same lane.** Arm A gets the live page and arm B gets the draft, with the same blind cells, repeats and random order. Comparing the arms within the same lane means the switch of fetch tool can't explain the difference.
4. **Report it honestly.** The result is labelled simulated and kept apart from the baseline numbers. It says how many runs fetched the page at all, because the draft can only matter in runs that read it. After the call, if Algolia ships the page, the weekly panel confirms or overturns it.

The agent is never told about the substitution, and the draft never names a competitor, so the stage 1 runs stay blind.

## Schedule

The engine and console are done, about a week and a half ahead of the original three weeks. The work left is about 12 working days, plus runs.

Revised 2026-12-20 (Ron): recommendations come early, so Ron has time to understand them before the call. Runs take minutes, not days, so both batches start on 20 December.

| Dates | Work |
|---|---|
| 20 December (Sun) | Ron starts the pilot baseline (`pilot-baseline`, 135 runs, purpose full, cap $300, about $215 with scoring) and the variant screen (`s1-screen`, 88 runs, purpose prospecting, cap $95, about $86 with scoring) (5, 6). Both scored the same day |
| 21 December (Mon) | Read every drop reason and research-depth number; pilot measurement plan with baseline values (18); optional: Ron sends the three briefs to Algolia for a realism check |
| **22 December (Tue)** | **First draft of recommendations for Ron:** 5 to 8 candidate optimizations, each with the drop reason it answers, the evidence (runs, quotes, how often), the step for Algolia, the measure it should move and a confidence level |
| 23 to 26 December | Ron reads and asks questions; stage 2 and 3 runs to fill gaps (7); cost at load, gates and docs depth (9); belief audit (10) |
| **27 December (Sun)** | **Final pick of 3 to 5 optimizations** with Ron; what-if page chosen from them (13) |
| 28 December to 4 January | Artifacts drafted, then made publish-ready (12); what-if runs (13); ask-it-yourself (14); weekly panel started (15); readout view with category share and the pilot offer (11, 16) |
| 5 to 7 January | Ron's review of the readout, dry run on 7 January (17) |

The pilot adds about 1.5 days (more and publish-ready artifacts, the measurement plan). That fits only if the second surface becomes a stated plan with no runs (8), which is the recommendation anyway. If something else slips, cut ask-it-yourself (14) next, then show category share as a table only (11).

## Decisions and open items

Decided by Ron on 2026-12-19 (PR 11 review):

- **Second surface:** not in the demo. Item 8 is a stated plan with no runs.
- **Budget:** about $400 for the demo, plus about $180 per pilot round after it, at our risk.
- **Pilot bar:** a 15-point rise on about 135 runs a side. Price and terms are in the pilot offer (PR 12).
- **Ron's time:** about 3 hours on 5 to 7 January, plus reviewing the artifacts before the what-if runs and again before they are marked ready to publish.
- **Custom briefs:** a brief built from a vendor's own RFP, or variant sequences they design, is a feature of the full product, not the demo. It goes on the list of topics for the Algolia call. The demo briefs stay as they are.

Still open:

1. Ron's OK on the scope as a whole.
2. **Which page the what-if test replaces.** We don't yet have enough data to say that pricing is the hole. The evidence so far is Ron's prototype runs, where cost at load was the main reason Algolia was dropped, and one live run that chose Algolia. That is a hypothesis, not a finding. So the page is picked from the data: once the variant screen runs are in (around 27 December), we count the drop reasons, and the most common one that a single page could answer sets the what-if page. We report how many runs that reason appeared in, so the confidence is visible. Pricing stays the placeholder until then. The what-if lane is built the same way whichever page wins.

## Topics for the Algolia call

- Custom briefs from Algolia's own RFPs or deal notes, and variant sequences they design, as a feature of the full product.
- The pilot terms (PR 12).
