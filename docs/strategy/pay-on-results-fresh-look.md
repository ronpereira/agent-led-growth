# Pay on results, a fresh look for the full cycle

Status: Ron chose option C on 2026-12-20; his decisions are at the end. Jira: ALG-12. Ron asked for this on PR 24: "We've over indexed on choice... I'd like a fresh look at the pay for results thinking in light of being focused on the full cycle vs. just the choice... we should be willing to scrap and re-think." So this starts from the question, not from the current pilot terms.

## The question

When a vendor publishes our fixes, what counts as "it worked", and what do they pay for?

## Why the current pilot doesn't fit

The current pilot (`docs/strategy/pilot-offer.md`, PR 12) passes on a 15-point rise in how often blind agents **choose** Algolia, measured on about 135 runs before and after. That was designed when choice was the only thing we measured, and it now causes four problems:

1. **Fixes at later steps can't show up.** A fix for the trial, integrate or approve steps (a self-serve path, a security answer) acts after the choice. Unless an agent already chose Algolia and went on to plan it, the fix has nothing to act on. A fix that works perfectly can score zero.
2. **It pulls us back to choice.** If only choice pays, we will pick fixes that move choice. That is the narrowing Ron wants to undo.
3. **Choice mixes things we can't fix.** Agents drop Algolia mostly on cost. Where Algolia really is dearer (group 4, a real gap), no page moves choice. Competitors' moves and model updates also move it.
4. **It is the most expensive step to measure.** About 135 runs a side are needed to see 15 points, and the baseline already sits at 58%, so there is less room to rise.

## What can be measured at each step

From outside, without Algolia's data. "Blind" means Algolia isn't named. From step 4 on, the buyer has already chosen, so naming the vendor is realistic there.

| Step | What a fix would change | Measure | Runs |
|---|---|---|---|
| 1 Frame | Buy rather than build | Share of plans that buy a service | Blind; already 133 of 135 |
| 2 Discover | Being named | Share of runs naming Algolia | Blind; already 135 of 135 |
| 3 Evaluate | Being chosen; what agents believe | Chosen share; share of runs with Algolia's price at the stated load right (within an agreed margin); share repeating a wrong claim | Blind |
| 4 Trial | Starting without a person | Share of plans with a sales or other human step before a first working call | Named plan |
| 5 Integrate | Following the docs | Share of plans whose steps cite the right docs pages; agent-doable steps against dashboard-only steps | Named plan |
| 6 Approve | Reviewers' questions answered | Share of standard security, data and procurement questions the plan answers with a link to Algolia's own page | Named plan |
| 7 Operate, 8 Renew | Not measurable for now | | |

The belief and gate measures behave differently from choice. They tend to flip almost completely once a clear page exists (an agent either finds the published price or it doesn't), so a real fix should move them by a lot. My rough estimate is that about 25 runs a side would show a large move. That estimate is unchecked.

**A free check worth doing first.** The baseline briefs already ask for a plan, not only a choice. Some of the 135 blind baseline plans may already say how to get access, what needs a person and what reviewers will ask. If they do, we can score steps 4 to 6 blind, from runs we already paid for. Reading 10 of them answers this.

## The options

### A. Keep choice as the bar (today's pilot)

- **For:** one number a CEO understands, tied to revenue.
- **Against:** all four problems above. Most fixes we would recommend can't pass it.

### B. One full-cycle number

Pass on the share of blind runs where the agent chooses Algolia **and** its plan gets through trial, integrate and approve without a blocker. It is like a funnel's conversion rate from brief to approvable plan.

- **For:** one number, and it covers the cycle.
- **Against:** choice still dominates it, so it keeps problems 2 and 3. It's noisier than choice alone and needs deeper runs, so it costs more.

### C. Proven lifts, fix by fix

Each fix names, before Algolia publishes, its step, its measure, its baseline value and the change that counts. The result is how many fixes proved themselves, for example "a pass is at least 3 of 5". Choice is reported every week as context, but it isn't the bar.

- **For:** this is the north star Ron adopted on 19 December: "optimizations a vendor published that blind reruns showed moved its standing at a step of the cycle." Each fix is judged where it acts. It's cheaper to measure, and every pass adds to the library of proven fixes.
- **Against:** a CEO may say "agents now price us right, so what?" if choice doesn't move. Easy targets could be picked to pass. Guard against that by choosing fixes only from evidenced drop reasons, fixing the bars in writing first, and requiring at least one fix at step 3.

### D. Drop pay on results for now

Offer the first vendors a free design-partner round instead: we build and publish fixes together, measure them as in C, and agree on price after they see the results. Or offer the fixed-price sprint.

- **For:** no fight over measurement while the measures are new. It fits a discovery phase, and the pilot was free anyway.
- **Against:** it loses the strongest line on the call, "you pay only if it works", and the pressure on us to prove a lift.

## Recommendation

**C, with choice reported but not gated.** It is the north star Ron already adopted, it lets every group 1 to 3 fix count at its own step, and it costs less to measure than choice. What follows a pass (the program at $6,000 a month on a handshake, a fee per proven lift, or something else) is a separate decision. This page doesn't change the prices.

What C doesn't settle is whether a CEO will pay for step-level lifts when choice doesn't move. Only buyers can answer that. Ask it on the Algolia call and in the January discovery calls: "Which of these would you pay for: being chosen more, or agents getting your price, trial and security answers right?"

## What it would change for 8 January

- The demo's last screen becomes the proven-lifts pilot.
- The 135-run baseline stays, as the step 3 measure. It is reported, not gated.
- Steps 4 to 6 need their own baseline. Either the free check above shows that the blind plans already cover them, or the stage 3 sample grows. The free check showed the blind plans don't cover them, so Ron chose 24 more stage 3 runs. At about $9 a run that is about $219 (roughly $160 to $315), not the $100 first estimated.
- The what-if test measures one fix on its own step's measure, not on choice.
- PR 12's pilot offer and business model need rewriting to match.

## Decisions (Ron, 2026-12-20)

1. **Option C:** proven lifts, fix by fix. Choice is reported but not part of the pass.
2. **One proven fix is a pass, for now.** Ron wants to explore this with Algolia and validate it on the call.
3. **Yes, do the free check** on the 135 blind baseline plans first.

## For the business model

Ron's concern: a pass anchored on the immediate effect of a few fixes can lose the longer-term value that builds up as optimizations add up over time. The business model and pilot offer (PR 12) should address how that accumulated value is priced and shown, not only the first result.
