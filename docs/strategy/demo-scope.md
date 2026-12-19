# 8 January demo: scope

Status: proposal for Ron. First drafted 2026-12-18 with Ron's four changes; revised 2026-12-19 to carry his feedback on the defensibility, business-model and demo docs (PRs 11 to 13) and his PR 13 decisions (docs/decisions/2026-12-19-north-star-and-product.md). Focus: Algolia's core e-commerce business only. Jira epic ALG-12. The items Ron agrees to get the "Jan 8 demo" release.

## The story in one line

Agents are now part of the buying team on every surface. Here is how they see Algolia today, here are the optimizations that would change that, and here is one of them already tested.

## What changed in this revision

- **The product is the optimizations, not the assessment.** The demo now leads to two or three built artifacts and the test of one, and the evidence is there to justify them.
- **Several surfaces.** Buyers and their agents use ChatGPT, Codex, Gemini, Copilot and Claude. The demo adds a second surface, or at least states the plan for covering them.
- **The buyer lens.** Briefs read like the way an enterprise really buys (an RFP or a requirements list), and category share is shown across the whole candidate set, not only Algolia.
- **Risks.** A section says what the demo starts to test about the two biggest risks: that there is no problem leaders will pay to fix, and that fixes are hard to find, build or measure.
- **Proven lifts is the north star.** Every artifact and recommendation names the buying step and the measure it targets, and the date of the re-run that will show whether it worked.
- **Lane order after the demo:** coding agents next, then the services channel or suite studios. Build work after the demo waits for the discovery calls, unless Algolia asks for and will pay for something sooner.
- **Keep-or-replace moves to just after the demo** to make room.

## What the demo shows

An Algolia leadership call, with Ron as operator. In about 20 minutes.

### 1. The frame

The AI agent is now part of the buying team, on whichever surface the buyer uses: ChatGPT, Codex, Gemini, Copilot or Claude. It frames the problem, makes the shortlist and writes the plan that people approve. The demo shows how that member of the team sees Algolia, and what Algolia can do about it.

### 2. The product: optimizations

- **Two or three artifacts, built.** For example: an agent-facing pricing page with cost of ownership worked out at three loads; a short integration quick-start the agent can follow to a proof-of-concept plan; a page that answers the claims agents get wrong. Each one carries the drop reason it answers, the buying step it targets (for example shortlist or final plan), the measure it should move (for example chosen rate in the blind runs) and the date of the re-run that checks it.
- **One artifact tested (simulated).** The same blind cells are run with and without the draft page, and the result shows whether selection moves. It is labelled simulated. Algolia doesn't have to change anything before the call. How it works is below.
- **What Algolia would do next:** ship the tested page, and let us build and test the rest.

### 3. The evidence behind them

- **The funnel, across surfaces:** of N blind runs where an enterprise plans e-commerce search with an AI agent, how many framed it as buy, named Algolia, shortlisted it, chose it and kept it in the final plan. Shown for Claude and a second surface side by side, and what won instead and why.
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
| 6 | Stage 1 full runs on Claude: screen plus confirm, about 100 to 150 runs | Original plan | ALG-16 | 1 prospecting run | Runs over about 2 days, about $100 to $150 |
| 7 | Stage 2 and stage 3 runs | Original plan | ALG-16 | Briefs ready, no runs | Register and run, 10 to 20 runs each |
| 8 | Second surface: one lane on another agent surface (ChatGPT/OpenAI or Gemini), same briefs, same clean-run rules; a smaller set of runs | Ron, several surfaces | new | Not started | About 1.5 days. Needs Ron's choice and an API key in Railway Variables |
| 9 | Cost at load, human gates and docs depth, recorded per run | Ideas doc, prototype | new | Partly (PR 9) | About 1 day in total |
| 10 | Belief audit, light: extract claims about Algolia, check the top ones against Algolia's public pages | Ideas doc | new | Partly (basis per claim) | About 1 day. Ron spot-checks |
| 11 | Category share by tier, from the candidate set | Buyer lens | new | Partly (stage 1 summary has tiers) | About half a day, in the readout |
| 12 | Optimization artifacts: two or three drafts, each with its drop reason, target step, measure and re-run date, from Algolia's public facts only | Ron, product = optimizations | new | Not started | About 1 day, plus Ron's review |
| 13 | What-if lane (simulated): our own fetch tool serves one draft artifact in place of one live Algolia page; same blind cells with and without | Ideas doc, Ron | new | Not started | About 2 days |
| 14 | Ask it yourself vs blind: a few named questions per surface, shown next to blind results | Buyer lens | new | Not started | About half a day |
| 15 | Standing weekly panel: a fixed small set of blind runs each week, trend stored | Ron, measuring impact | new | Not started | About 1 day; about $10 to $15 a week |
| 16 | Readout view: frame, optimizations first, then funnel, category share, three dimensions by owner, beliefs; export to PDF | Original plan, Ron | ALG-16 | Not started | About 2 days |
| 17 | Ron's review and recommendations; dry run on 7 January | Original plan | ALG-16 | Waiting on runs | About 3 hours of Ron's time, 5 to 7 January |

## Risks the demo starts to test

The demo is also customer discovery. It can't settle these risks, but it can give a first signal on each.

- **There is no problem leaders will pay to fix.** Signal: does Algolia's leadership agree the funnel matters, ask for the artifacts, or ask what the next step costs? Ron notes the reaction against the business model's offers. One call is one data point; the GTM plan's discovery calls carry the rest.
- **Fixes are hard to find.** Signal: can every artifact be tied to a specific drop reason in the evidence? If not, it doesn't go in the demo.
- **Fixes are hard to implement.** Signal: each artifact is something Algolia could publish in days (a page, a doc), not a product change. The demo says so for each one.
- **Fixes don't move the needle, or the move can't be measured.** Signal: the what-if test. If the draft page doesn't move selection, the demo says so, and says what we'd test next. The weekly panel is how a shipped change gets measured after the call.

## Cut from the demo

- **Keep-or-replace** (given a solution on Algolia, does an agent keep it?). Moves to just after the demo, with the coding-agent lane.
- **The coding-agent lane.** The chat lane is enough for the demo. Coding agents are the next lane class, then the services channel or suite studios. That build waits for the discovery calls, unless Algolia asks for and will pay for something sooner.
- **More than two surfaces.** The demo shows two, or one plus the stated plan; full coverage is the moat and comes after.
- A site-search case for healthcare or finance. The demo stays on Algolia's core e-commerce business.
- The vendor-facing view, the trust pack, model-release watch, vendor logs.

## How the simulated what-if test works

Algolia doesn't need to change anything. The test answers: "if this page were live, would agents choose Algolia more often?"

1. **Draft the page.** Claude drafts an agent-facing version of one Algolia page, for example pricing with cost of ownership worked out at three loads. It uses only facts from Algolia's public pages. Ron reviews it.
2. **Control the fetch.** A what-if lane gives the agent our own page-fetch tool instead of the built-in one. Web search stays as it is. When the agent fetches the chosen Algolia URL, it gets the draft. Every other URL is fetched live, as normal.
3. **Run two arms on the same lane.** Arm A gets the live page and arm B gets the draft, with the same blind cells, repeats and random order. Comparing the arms within the same lane means the switch of fetch tool can't explain the difference.
4. **Report it honestly.** The result is labelled simulated and kept apart from the baseline numbers. It says how many runs fetched the page at all, because the draft can only matter in runs that read it. After the call, if Algolia ships the page, the weekly panel confirms or overturns it.

The agent is never told about the substitution, and the draft never names a competitor, so the stage 1 runs stay blind.

## Schedule

The engine and console are done, about a week and a half ahead of the original three weeks. The work left is about 12 working days, plus runs.

| Dates | Work |
|---|---|
| 19 to 23 December | Variant screen with business factors (5), cost at load, gates and docs depth (9), stage 2 and 3 runs (7), second-surface lane (8) |
| 26 to 30 December | Stage 1 screen and confirm runs on Claude (6), second-surface runs (8), belief audit (10), artifacts drafted (12), what-if lane (13) |
| 31 December to 4 January | What-if runs (13), ask-it-yourself (14), weekly panel started (15), readout view with category share (11, 16), first full readout |
| 5 to 7 January | Ron's review and recommendations, dry run on 7 January (17) |

That leaves about half a day of slack. If something slips, cut in this order: the second surface becomes a stated plan with no runs (8), then ask-it-yourself (14), then category share shown as a table only (11).

## Needs from Ron

1. Agree to or change this scope.
2. Whether the demo needs a second surface at all. Your lane order covers lane classes (coding agents next) but not surfaces within the chat class. If yes: ChatGPT/OpenAI or Gemini, with its API key put in Railway Variables (never in chat). If no, item 8 becomes a stated plan and the budget drops to about $400.
3. A run budget for the demo. About $450 covers the runs above, including the second surface, the what-if arms and two weeks of the panel, with room for re-runs.
4. Which Algolia page the what-if test replaces. Pricing is the suggestion, because cost at load was the prototype's main drop reason.
5. A real RFP or requirements list for e-commerce search, if you can share one (anonymized is fine). Without one, the briefs stay as they are.
6. About 3 hours on 5 to 7 January, plus a short review of the draft artifacts before the what-if runs.
