# Targets for Algolia's trust and pricing fixes

Date: 2026-12-30. Decided by Ron. Jira: ALG-27.

## Context

The [pass rule](2026-12-28-pilot-pass-rule.md) says a fix must change what agents answer, by a written target. The two fixes that can pass had no numbers yet.

## Decision

Both fixes count toward a pass. One hitting its target is enough, as long as no answer repeats a new wrong claim. A miss on one doesn't cancel a pass on the other.

**Trust.** After publishing, agents' rollout plans answer at least one more of the 12 security questions, on average, with a link to Algolia's site. This compares 24 plans after with the [24 before](2026-12-30-trust-starting-point.md). Before, plans answered 2.13 on average, so the target is at least 75 linked answers across 24 plans, up from 51.

**Pricing.** Both of these hold in at least two of the three buyer situations, on 144 runs after publishing (48 for each situation):

1. The high end of agents' monthly cost estimates is at most this many times the low end. The highest and lowest tenth are left out.

| Situation | Baseline | Target |
|---|---|---|
| Fix our search | 2.1 | 1.7 |
| Growing catalog | 1.7 | 1.4 |
| Shopping assistant | 2.3 | 1.8 |

2. The typical (median) estimate falls inside a range Algolia supplies for that store before it publishes. Without this, agents could pass by agreeing on a wrong number.

**The four weeks start when our agents first receive the new page,** not on the day Algolia publishes. Agents can be given an older stored copy for a while, and those runs would count against the fix. This replaces the earlier pilot term.

## Consequences

| | Trust | Pricing |
|---|---|---|
| Chance a real improvement passes | 91% to 96% if as large as in the simulated test, about 70% if a third smaller | 94% if estimates move 40% closer, 30% if 25% closer, before the range condition |
| Chance of passing by luck | 1% to 4% | Under 1% |
| Cost | About $50 | About $90 to $220 |

- **The range condition can only lower the pricing odds.** Replaying the baseline estimates with a 40% improvement: 94% if Algolia's range runs 20% either side of what agents typically say, 88% at 10% either side, and 80% if a 20% range is centred 20% away. If agents land outside the range, it can't pass.
- Algolia has to supply three ranges, one for each buyer situation, before publishing. If it doesn't, the pricing fix can't be judged.
- The pricing fix has not been tested, even in a simulation. Trust is the stronger route to a pass.
- The trust odds assume agents open the new page about as often as they did in the simulated test. If only half the plans use it, the chance of passing falls to about 40%. In the December runs, 11 of 12 plans opened the Trust Center or the address that leads to it, so where Algolia publishes the page matters.
- After Algolia publishes, we check whether agents receive the new page before starting the four weeks.
- The live pilot page doesn't show these terms yet.
- **For a second vendor:** the method carries over. The numbers come from Algolia's baseline and need recalculating.
