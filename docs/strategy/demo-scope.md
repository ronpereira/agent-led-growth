# 8 January demo: scope

Status: proposal for Ron, 2026-12-18; revised the same day with Ron's four changes. Focus: Algolia's core e-commerce business only. Jira epic ALG-12. The items Ron agrees to get the "Jan 8 demo" release.

## What the demo shows

An Algolia leadership call, with Ron as operator. In about 20 minutes:

0. **The opening frame:** the AI agent is now part of the buying team. It frames the problem, makes the shortlist and writes the plan that people approve. The demo shows how that member of the team sees Algolia.
1. **The funnel:** of N blind runs where an enterprise plans e-commerce search with an AI agent, how many framed it as buy, named Algolia, shortlisted it, chose it, and kept it in the final plan. Also what won instead and why.
2. **Why, by owner:** the same evidence through interoperability, distribution and trust, with the drop reasons, the human gates and the cost-at-load result.
2a. **Do business factors flip build to buy?** The same blind brief, with and without cost of ownership, team size, compliance needs and time to launch. The result is how often the agent switches from building (or open source) to buying, and to Algolia in particular.
3. **What agents believe:** claims agents made about Algolia, each marked right, wrong, stale or unverifiable, with its source (page read, snippet or memory).
3a. **How far the agent got into Algolia's docs:** whether it reached the API reference and integration guides, or stopped at marketing and pricing pages and search snippets. This was the prototype's main finding.
4. **Named path:** stage 2 (Algolia against the stage 1 winners) and stage 3 (a detailed proof-of-concept plan), including where the agent got stuck.
5. **Keep or replace:** given a solution that already runs on Algolia, does an agent keep it when asked to cut cost or add AI features?
6. **Live:** Ron asks the console a question and opens one run's evidence.
7. **One tested change (simulated):** a draft agent-facing page, with cost of ownership first, served to the agent in place of the live page. The same blind cells are re-run with and without it, and the result shows whether the change moves selection. It is labelled simulated. Algolia doesn't have to change anything before the call.
8. **Recommendations:** five or so, written by Ron from the findings, with the tested change as the first.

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
| 15 | Business-factor test: cost of ownership, team size, compliance, time to launch, each as a factor in the variant screen; report the build-to-buy switch rate | Ron, from the Algolia call | new | Designed (variant testing) | Snippets for each factor; runs are part of item 6 |
| 16 | Opening frame: "the agent is part of the buying team", as the first slide and in the readout | Ron, from the Algolia call | ALG-16 | Not started | Part of item 12 |
| 17 | Docs depth: classify every Algolia page read (API reference, guide, pricing, marketing, third party) and report how deep runs got | Ron's prototype finding | new | Partly (pages read are recorded, PR 9) | About half a day |
| 18 | What-if test (simulated): a lane that serves page fetches through our own fetch tool, so a draft page can replace one live Algolia page; same blind cells with and without the draft | Ideas doc (what-if lab), Ron's ask | new | Not started | About 2 days, plus Ron's review of the draft page |

## Cut from the demo

- **The coding-agent lane.** The original plan had a coding agent as the first tool. The chat lane came first instead, and it is enough for the demo. The coding-agent lane is the next lane after the demo, and it also gives the full keep-or-replace test.
- A site-search case for healthcare or finance. The demo stays on Algolia's core e-commerce business.
- More than one model, the vendor-facing view, the trust pack and other drafted assets, model-release watch, vendor logs. The what-if lab is in only as the one simulated test in item 18.

## How the simulated what-if test works

Algolia doesn't need to change anything. The test answers: "if this page were live, would agents choose Algolia more often?"

1. **Draft the page.** Claude drafts an agent-facing version of one Algolia page, for example pricing with cost of ownership worked out at three loads. It uses only facts from Algolia's public pages. Ron reviews it.
2. **Control the fetch.** A what-if lane gives the agent our own page-fetch tool instead of the built-in one. Web search stays as it is. When the agent fetches the chosen Algolia URL, it gets the draft. Every other URL is fetched live, as normal.
3. **Run two arms on the same lane.** Arm A gets the live page and arm B gets the draft, with the same blind cells, repeats and random order. Comparing the arms within the same lane means the switch of fetch tool can't explain the difference.
4. **Report it honestly.** The result is labelled simulated and kept apart from the baseline numbers. It says how many runs fetched the page at all, because the draft can only matter in runs that read it. After the call, if Algolia ships the page, a real re-run confirms or overturns it.

The agent is never told about the substitution, and the draft never names a competitor, so the stage 1 runs stay blind.

## Tracking against the original three weeks

The original plan put the engine and harness in week 1 (21 to 27 December) and the console in week 2 (28 December to 3 January). Both are done as of 18 December, so we are about a week and a half ahead. The work left (items 5, 8 to 12, 15 to 18) is about 10 working days, plus runs.

| Dates | Work |
|---|---|
| 19 to 23 December | Variant screen with business factors (5, 15), cost at load (8), human gates (9), docs depth (17), stage 2 and 3 runs (7) |
| 26 to 30 December | Stage 1 screen and confirm runs (6), belief audit (10), keep-or-replace (11), what-if lane and draft page (18) |
| 31 December to 4 January | What-if runs (18); readout view and export with the opening frame (12, 16); first full readout |
| 5 to 6 January | Ron reviews and writes recommendations (13) |
| 7 January | Dry run (14) |

That leaves about a day of slack before the review. If something slips, the keep-or-replace test (11) moves to after the demo first.

## Needs from Ron

1. Agree to or change this scope.
2. A run budget for the demo. About $350 covers the runs above, including the what-if arms, with room for re-runs.
3. Which Algolia page the what-if test replaces. Pricing is the suggestion, because cost at load was the prototype's main drop reason.
4. Two hours on 5 to 6 January, plus a short review of the draft page before the what-if runs.
