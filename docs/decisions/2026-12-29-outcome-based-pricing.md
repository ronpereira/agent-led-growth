# Outcome-based pricing: what is decided and what is proposed

Date: 2026-12-29. Jira: ALG-27.

Status: **one part decided by Ron; the rest is a proposal he hasn't confirmed.** Research and reasoning: [outcome-based pricing](../research/2026-12-29-outcome-based-pricing.md).

## Context

Ron wants a foundational base plus pricing tied to the outcomes Algolia wants to improve. The program today is a flat $6,000 a month ([terms](2026-12-28-program-contract-terms.md)), and nothing in that price depends on results after the pilot.

## Status of each part

| Part | Status |
|---|---|
| Free pilot, then the program at $6,000 a month, cancelled with 30 days' notice | **Approved earlier, unchanged.** It is what the pilot page says |
| Under a base-plus-results price, the base covers upkeep of a capped number of proven fixes, with no maintenance fee per fix | **Decided** (Ron, 2026-12-29) |
| Option C: a smaller base plus a fixed fee for each proven improvement Algolia chose | Proposed |
| Base of $4,000 a month | Proposed |
| Fee of $5,000 per proven improvement, paid once | Proposed |
| At most two fees a quarter | Proposed |
| Five as the number of proven fixes the base keeps up | Proposed |
| Price of the higher base once Algolia passes that number | Not set |

## Decision

If the program moves to a base plus results, the base covers upkeep for a set number of proven fixes. There is no separate maintenance fee per fix, because that would charge twice for work the base covers, and it would grow with every success. Beyond the set number, Algolia agrees to a higher base or retires fixes it no longer needs.

## Consequences

- The live readout and pilot pages don't change.
- [business-model.md](../strategy/business-model.md) stays as it is until Ron confirms option C. It already holds a results-based fee until lifts can be measured reliably.
- No published fix has been measured yet, so how often a fix succeeds is unknown. The proposed amounts are starting points to test.

## Still to confirm

1. Option C as the direction, with a guarantee on the flat fee as the fallback.
2. The base, the fee, the quarterly limit and the upkeep number.
3. The price of the higher base.
