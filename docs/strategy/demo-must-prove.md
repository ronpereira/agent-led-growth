# What the 8 January demo must prove, and how

Status: draft for Ron, 2026-12-20. Jira: ALG-12. Once Ron approves it, every demo step and answer is checked against this page. If it conflicts with another doc, this page names the conflict instead of choosing (see the end).

Built only from: the [thesis](thesis.md) (Ron's wording, unchanged), [full-cycle ideas](full-cycle-ideas.md), defensibility and its decision record (`docs/strategy/defensibility.md` and `docs/decisions/2026-12-19-north-star-and-product.md`, PR 13, not merged yet), the [demo scope](demo-scope.md), the pilot offer (`docs/strategy/pilot-offer.md`, PR 12, not merged yet) and the [first recommendations](../research/2026-12-20-first-recommendations.md), with Ron's corrections of 20 December.

## The goal

Hand Algolia's leadership **3 to 5 fixes they can publish in days**, show that at least one works, and offer the **pay-on-results pilot**.

**The optimizations are the product** (decision record, 2026-12-19). The eight-step buying cycle (frame, discover, evaluate, trial, integrate, approve, operate, renew) is their context: it shows where agents drop Algolia and why, and so why each optimization exists and which step's result it should improve. What sets us apart is that our optimizations can reach every step of the cycle, not only whether the vendor gets chosen, which is one step of the eight. (Ron, 20 December; full-cycle ideas, "What sets us apart".)

## What success on the call looks like

1. **Leadership wants the fixes.** They accept some or all of them and name who publishes them.
2. **Leadership agrees to the pilot**, with what counts as "it worked" confirmed in writing before they publish.
3. **A recorded decision with action items.** This is the thesis's own success metric: a readout that leads to further work.
4. **Discovery signal.** Whether they say the cycle matters and ask what comes next. This is the first test of the biggest risk, that there is no problem leaders will pay to fix (defensibility, risk 1).

## Where fixes come from: four groups

Every reason an agent drops Algolia, at any step, gets sorted into one group.

| Group | What's true | The fix | Where it goes |
|---|---|---|---|
| **1. Agents are wrong** | The agent overstates the price, misses a feature, or quotes a stale limit | A page that sets the record straight | Pilot fix |
| **2. Agents can't find it or work it out** | The fact is true but missing or hard to reach, such as cost at a stated load or the EU data answer | A page or doc the agent can read | Pilot fix (probably the largest group) |
| **3. A person is in the way** | "Contact sales", card required, a gated feature | A self-serve path or published terms | Pilot fix |
| **4. Agents are right: a real gap** | A real pricing or product gap | No page fixes it | Advice for leadership in the readout (for example a mid-market plan or packaging), not something we publish |

Fixes from groups 1 to 3 go into the pilot, because Algolia can ship them in days. Group 4 goes into the readout as advice. This matches the thesis ("actions can be recommended for changes in product and leadership enacts the changes") and defensibility risk 3.

**How drops get sorted.** The **belief audit** checks each claim the agents made about Algolia against Algolia's public pages and marks it right, wrong, stale or unverifiable. Wrong or stale points to group 1, unverifiable or not found to group 2, and right to group 4 (if it caused the drop). The **stage 3 plans** show the trial, integrate and approve steps, where human gates (group 3) and missing answers, such as security and data questions (group 2), show up.

## What the demo shows, in order

| # | Part | What it must prove |
|---|---|---|
| 1 | **The frame** | The agent is now a member of the buying team, on every surface buyers use |
| 2 | **The fixes, on the cycle** | 3 to 5 publish-ready fixes from groups 1 to 3. Each is shown on the cycle: the step where agents drop Algolia, how often, the agent's reason, its group, the measure it should move and its re-run date. Together they should cover more than one step |
| 3 | **The proof** | One fix tested with and without (simulated), labelled as such, with how many runs actually read the page |
| 4 | **The evidence behind them** | The whole cycle with a count per step, so leadership sees that the fixes target the steps where Algolia actually loses, and nothing large was left out |
| 5 | **Advice for leadership** | The group 4 gaps, with evidence, owned by pricing or product |
| 6 | **The pilot offer** | Last screen: what Algolia pays for and what counts as "it worked". Open until Ron decides on the [fresh look](pay-on-results-fresh-look.md) |

Supporting views, if time allows: category share, the three dimensions by owner, "ask it yourself" against blind, a live question in the console.

## Evidence each part needs

| Part | Evidence it needs |
|---|---|
| 2 Cycle, steps 1 to 3 | Blind stage 1 runs: the frozen pilot baseline and the variant screen |
| 2 Cycle, steps 4 to 6 | Stage 3 plans with Algolia named: access steps and which need a person, integration steps with docs, reviewer questions answered or not, cost at the stated load |
| 2 Cycle, steps 7 and 8 | Not measured for the demo (needs a live sandbox or vendor logs for 7, the keep-or-replace test for 8). Shown as a stated plan |
| 3 Sorting | The belief audit on stage 1 drop explanations and the stage 3 plans |
| 4 Fixes | Each fix traced to a drop reason in the runs, its group, its step and the measure it should move; every fact sourced to Algolia's public pages |
| 5 Proof | The what-if lane: the same blind cells with and without the draft page, with the count of runs that read it (see conflict 5) |
| 6 Advice | The group 4 drop reasons, with the runs and claims behind them |
| 7 Pilot | Depends on the [fresh look](pay-on-results-fresh-look.md): a baseline for each measure that counts, fixed in writing before Algolia publishes |

## Out of scope for 8 January

- Steps 7 (operate) and 8 (renew) as measurements. Both are shown as a stated plan.
- A second surface with runs. Claude only; the other surfaces are a stated plan (Ron, 19 December).
- Coding-agent lane, keep-or-replace, trust pack, model-release watch, vendor logs.
- Custom briefs from Algolia's own buyers (a paid feature and a topic for the call).
- Building solutions for customers, and product changes we would make for Algolia. Group 4 is advice only.
- Choosing briefs or cells to reach a target Algolia share (Ron, 20 December: never select by outcome).

## Where the docs conflict (for Ron to decide)

1. **The pilot measures choice only.** The pilot passes on a 15-point rise in Algolia's chosen share, which is one step. Ron asked for a fresh look rather than an adjustment: see [Pay on results, a fresh look](pay-on-results-fresh-look.md). Until he decides, the pilot offer below is open.
2. **The cycle may show losses only at step 3.** Steps 1 and 2 are near 100%. If the stage 3 plans also show few drops, every fix lands on step 3 (evaluate). That's a finding worth showing honestly, but then the fixes don't show that we reach beyond choice, for Algolia specifically.
3. **"Real buyer briefs" (decided, Ron, 20 December).** We won't have real buyer briefs unless the two-sided part works from the start, which is nearly impossible. So the wording changes: the first runs use briefs Agent Catalyst writes from public sources, and later runs use briefs the vendor has validated. The demo scope and the defensibility north star ("proven lifts on real buyer briefs") still say "real buyer briefs" and get this wording once this page is approved.
4. **The renew step (keep or replace).** Step 8 of the cycle asks: once a solution is built on Algolia, do agents keep it when the solution changes? The test for it (idea 16 in the full-cycle ideas) gives a coding agent a working store search already built on Algolia, and asks it to cut cost, add a feature or change the design. We count how often it keeps Algolia, upgrades it, or replaces it, and with what. On 18 December Ron said to build this test early. The demo scope, approved on 19 December, moved it to after the demo to make room. So the demo can only describe step 8, not measure it. Keep it after the demo, or bring it forward?
5. **The proof depends on agents reading pages.** The with-and-without test swaps in our draft page only when an agent opens that page. One stage 1 run opened no pages at all, and the screen's "ask" cells opened none. If few baseline runs open Algolia's pages, a draft page can't move much, however good it is. **Recommendation:** before building the test (about 2 days), count from the 135 logged baseline runs how many opened any Algolia page, and which ones. This is free, because every page fetch is already logged. If enough runs open the page a fix targets, test that page. If not, test a fix for steps 4 to 6 on the named stage 3 plans, where agents are asked to research the docs and are far more likely to open them.
6. **Surface map.** Defensibility section 8 asks to show the ten surface classes and where Algolia stands on each. The demo scope doesn't include it. Is it in or out?
