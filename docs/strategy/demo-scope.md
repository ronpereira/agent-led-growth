# 8 January demo: scope

Status: proposal for Ron, 2026-12-18. Jira epic ALG-12. The items Ron agrees to get the "Jan 8 demo" release.

## What the demo shows

An Algolia leadership call, with Ron as operator. In about 20 minutes:

1. **The funnel:** of N blind runs where an enterprise plans e-commerce search with an AI agent, how many framed it as buy, named Algolia, shortlisted it, chose it, and kept it in the final plan. Also what won instead and why.
2. **Why, by owner:** the same evidence through interoperability, distribution and trust, with the drop reasons, the human gates and the cost-at-load result.
3. **What agents believe:** claims agents made about Algolia, each marked right, wrong, stale or unverifiable, with its source (page read, snippet or memory).
4. **Named path:** stage 2 (Algolia against the stage 1 winners) and stage 3 (a detailed proof-of-concept plan), including where the agent got stuck.
5. **Keep or replace:** given a solution that already runs on Algolia, does an agent keep it when asked to cut cost or add AI features?
6. **Live:** Ron asks the console a question and opens one run's evidence.
7. **Recommendations:** five or so, written by Ron from the findings.

## Scope and where each item stands

| # | Item | Source | Jira | Status | Work left |
|---|---|---|---|---|---|
| 1 | Clean-run engine: fresh context, leak check, frozen briefs, logging, repeats | Original plan | ALG-13 | Done (PRs 3 to 9) | None |
| 2 | Operator console: chat, tools, cost per run, run details | Original plan | ALG-14 | Done, live on Railway | Small fixes as they come |
| 3 | Algolia briefs for stages 1 to 3, reviewed against the prototype | Original plan | ALG-15 | Done (v1 case) | Add the stated-load wording for item 8 |
| 4 | Scorer with ported observer evidence | Prototype review | ALG-16 | Done (PR 9) | Check against live runs |
| 5 | Programmatic variant screen: generator, budget stop, interleaving, intervals | Variant-testing design | new | Not started | About 2 days |
| 6 | Stage 1 full runs: screen plus confirm, about 100 to 150 runs | Original plan | ALG-16 | 1 prospecting run | Runs over about 2 days, about $100 to $150 |
| 7 | Stage 2 and stage 3 runs | Original plan | ALG-16 | Briefs ready, no runs | Register and run, 10 to 20 runs each |
| 8 | Cost at load (idea 3): brief states the load; scorer records whether the agent could price it, its figure, and "pricing needs sales" | Ideas doc | new | Partly (cost estimate field) | About half a day |
| 9 | Human-gate inventory (idea 4), counted per funnel step | Ideas doc | new | Partly (stage 3 human steps, judgment items) | About half a day |
| 10 | Belief audit (idea 2): extract claims about Algolia, check each against Algolia's public pages | Ideas doc | new | Partly (basis per claim, PR 9) | About 1.5 days. A checker reads the pages; Ron spot-checks |
| 11 | Keep-or-replace (idea 16), chat-lane version | Ideas doc, Ron's yes | new | Not started | About 1 day. Not blind by nature; labelled so |
| 12 | Readout view: funnel across the top, three dimensions by owner, belief audit, export to PDF | Original plan, ideas 1 and Ron's answer | ALG-16 | Not started | About 2 days |
| 13 | Ron's review and recommendations | Original plan | ALG-16 | Waiting on runs | About 2 hours of Ron's time, 5 to 6 January |
| 14 | Dry run, 7 January | Original plan | ALG-16 | Planned | None |

## Cut from the demo

- **The coding-agent lane.** The original plan had a coding agent as the first tool. The chat lane came first instead, and it is enough for the demo. The coding-agent lane is the next lane after the demo, and it also gives the full keep-or-replace test.
- More than one model, the vendor-facing view, the what-if lab, the trust pack and drafted assets, model-release watch, vendor logs.

## Tracking against the original three weeks

The original plan put the engine and harness in week 1 (21 to 27 December) and the console in week 2 (28 December to 3 January). Both are done as of 18 December, so we are about a week and a half ahead. The work left (items 5, 8 to 12) is about 7 to 8 working days, plus runs.

| Dates | Work |
|---|---|
| 19 to 23 December | Variant screen (5), cost at load (8), human gates (9), stage 2 and 3 runs (7) |
| 26 to 30 December | Stage 1 screen and confirm runs (6), belief audit (10), keep-or-replace (11) |
| 31 December to 4 January | Readout view and export (12); first full readout |
| 5 to 6 January | Ron reviews and writes recommendations (13) |
| 7 January | Dry run (14) |

That leaves about four days of slack before the review.

## Needs from Ron

1. Agree to or change this scope.
2. A run budget for the demo. About $250 covers the runs above, with room for re-runs.
3. Two hours on 5 to 6 January.
