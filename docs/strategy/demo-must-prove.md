# What the 8 January demo must prove, and how

Status: draft for Ron, 2026-12-20. Jira: ALG-12. Once Ron approves it, every demo step and answer is checked against this page. If it conflicts with another doc, this page names the conflict instead of choosing (see the end).

Built only from: the [thesis](thesis.md) (Ron's wording, unchanged), [full-cycle ideas](full-cycle-ideas.md), defensibility and its decision record (`docs/strategy/defensibility.md` and `docs/decisions/2026-12-19-north-star-and-product.md`, PR 13, not merged yet), the [demo scope](demo-scope.md), the pilot offer (`docs/strategy/pilot-offer.md`, PR 12, not merged yet) and the [first recommendations](../research/2026-12-20-first-recommendations.md), with Ron's corrections of 20 December.

## The goal

Show Algolia's leadership where AI agents drop Algolia across the **whole eight-step buying cycle**, and why. Then hand them **3 to 5 fixes they can publish in days**, show that at least one works, and offer the **pay-on-results pilot**.

The differentiator is the full cycle (frame, discover, evaluate, trial, integrate, approve, operate, renew) and the agent's question at each step. Being chosen is one step of the eight, not the story. (Ron, 20 December; full-cycle ideas, "What sets us apart".)

## What success on the call looks like

1. **Leadership wants the fixes.** They accept some or all of them and name who publishes them.
2. **Leadership agrees to the pilot** on a handshake, with the pass definition to be confirmed by email before they publish (pilot offer).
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
| 2 | **The cycle** | Where Algolia drops out across the eight steps, with a count per step, and the agent's reasons |
| 3 | **Why, sorted** | Each drop reason in one of the four groups, with evidence (runs, quotes, how often) |
| 4 | **The fixes** | 3 to 5 publish-ready fixes from groups 1 to 3, each tied to its step, its drop reason, the measure it should move and its re-run date. They should cover more than one step |
| 5 | **The proof** | One fix tested with and without (simulated), labelled as such, with how many runs actually read the page |
| 6 | **Advice for leadership** | The group 4 gaps, with evidence, owned by pricing or product |
| 7 | **The pilot offer** | Last screen: free, publish, 4 weekly re-runs, pass at a 15-point rise, $6,000 a month on a pass |

Supporting views, if time allows: category share, the three dimensions by owner, "ask it yourself" against blind, a live question in the console.

## Evidence each part needs, and its status

| Part | Evidence | Status |
|---|---|---|
| 2 Cycle, steps 1 to 3 | Pilot baseline (135 blind runs) and variant screen (88 runs) | **Done.** Algolia is framed as a buy in 133 of 135 runs, named in 135, shortlisted in 111, chosen in 78 (58%) |
| 2 Cycle, steps 4 to 6 | Stage 3 plans (`s3-plan-briefs`, 9 named runs) | **Not run.** Registered, $50 cap |
| 2 Cycle, steps 7 and 8 | Live sandbox or vendor logs (7); keep-or-replace test (8) | **Not in the demo.** Shown as a stated plan |
| 3 Sorting | Belief audit on stage 1 drop explanations and stage 3 plans; the 26 "capability gap" explanations in brief A | **Not started.** Free (reading existing runs) |
| 4 Fixes | Seven candidates in the first recommendations, all from step 3 so far, none sorted into groups yet | **Draft.** Final pick is due 27 December; the artifacts aren't written |
| 5 Proof | What-if lane, two arms, same cells | **Not built.** About 2 days of build. Depends on agents fetching the page (see conflict 6) |
| 6 Advice | Group 4 from the belief audit | **Not started** |
| 7 Pilot | Frozen baseline, pass bands, supporting measures with baseline values | Baseline **done** (batch ffe31663). Measurement plan (demo scope item 18) **not written** |

## Steps left, in order, with cost

Budget for the demo is about $400 (Ron, 19 December). By my estimate from the logged run costs, about $310 is already spent (baseline about $215, screen about $86, cost checks and single runs about $10). That leaves about $90. **These numbers are estimates: check the real spend in the console before the next batch.**

| # | Step | Cost | Sorts into |
|---|---|---|---|
| 1 | Belief audit: read the drop explanations of about 10 cost-driven drops and the "capability gap" runs; check each claim against Algolia's pages | Free | Groups 1, 2, 4 |
| 2 | Stage 3 plans, 9 runs | About $37 | Groups 2, 3 at steps 4 to 6 |
| 3 | Belief audit on the stage 3 plans | Free | Groups 1, 2, 4 |
| 4 | Pick 3 to 5 fixes from groups 1 to 3, tied to steps; list group 4 as advice (27 December) | Free | |
| 5 | Write the fixes publish-ready; Ron reviews | Free (Ron's time) | |
| 6 | Build the what-if lane and test one fix | About 2 days plus runs; the run cost isn't estimated yet (for example 2 arms of 20 runs at about $1.50 is about $60) | |
| 7 | Pilot measurement plan, readout view, dry run on 7 January | Free (build and Ron's time) | |
| 8 | Weekly drift panel | About $10 to $15 a week | |

Steps 2 and 6 together likely go **over the $90 left**, by about $10 to $50 plus the panel. Ron decides whether to raise the budget or shrink the what-if test.

## Out of scope for 8 January

- Steps 7 (operate) and 8 (renew) as measurements. Both are shown as a stated plan.
- A second surface with runs. Claude only; the other surfaces are a stated plan (Ron, 19 December).
- Coding-agent lane, keep-or-replace, trust pack, model-release watch, vendor logs.
- Custom briefs from Algolia's own buyers (a paid feature and a topic for the call).
- Building solutions for customers, and product changes we would make for Algolia. Group 4 is advice only.
- Choosing briefs or cells to reach a target Algolia share (Ron, 20 December: never select by outcome).

## Where the docs conflict (for Ron to decide)

1. **Order of the demo.** The approved demo scope puts the optimizations first and the funnel after them (scope item 16; defensibility section 8, "Lead with optimizations"). Ron's correction today makes the cycle the differentiator, and this page shows the cycle first and the fixes after it. Which order?
2. **The pilot measures choice only.** The pilot's pass bar is a 15-point rise in Algolia's chosen share, which is step 3. Fixes from groups 2 and 3 at steps 4 to 6 (trial, approve) may not move choice at all, and their supporting measures would rest on 9 stage 3 runs, too few to show an improvement beyond noise. Do we keep the bar as it is and choose fixes that also touch step 3, or add a cycle measure to the pilot?
3. **The cycle may show losses only at step 3.** Steps 1 and 2 are near 100%. If the stage 3 plans also show few drops, the cycle chart becomes mostly a choice chart. That's a finding worth showing honestly, but it weakens "the full cycle" as the headline for Algolia specifically.
4. **"Real buyer briefs."** The demo scope and the defensibility north star ("proven lifts on real buyer briefs") assume briefs grounded in real buyer asks. Ron decided on 20 December that the baseline uses our own simple, best-effort standard briefs. The demo scope's wording is out of date.
5. **Keep-or-replace.** Ron said "build it early" on the full-cycle ideas (18 December), and the demo scope moved it to after the demo. Step 8 is therefore a stated plan only.
6. **The proof depends on agents reading pages.** One stage 1 run read no pages at all, and the screen's ask cells read none. The what-if test only works if agents fetch the page we replace. The fetch rate in the baseline hasn't been counted yet.
7. **Surface map.** Defensibility section 8 asks to show the ten surface classes and where Algolia stands on each. The demo scope doesn't include it. Is it in or out?
8. **Unmerged sources.** The defensibility doc and its decision record (PR 13), the pilot offer (PR 12) and the moved-up schedule (PR 21) are still open pull requests, though Ron decided on them. This page treats them as decided.
