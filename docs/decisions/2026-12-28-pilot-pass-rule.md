# The pilot passes only when agents' answers change

Date: 2026-12-28. Decided by Ron. Jira: ALG-27.

## Context

Since 20 December, one proven fix has been a pass and the choice rate has been reported, not judged ([fresh look](../strategy/pay-on-results-fresh-look.md), option C). A review of the readout and pilot, written to anticipate objections, pointed out that the pass could be reached by repairing broken links. The vendor would then owe the program fee with no change in what agents say about it.

## Decision

A pass is: at least one fix changes what agents answer, by its written target. No answer repeats a new wrong claim about the vendor. If the share of runs choosing the vendor falls by more than 12 points, both sides review why before the pass counts.

## Consequences

- One proven fix is still enough, and choice still isn't a target. A large fall in choice pauses the pass; it doesn't fail it.
- Repairs that only make a page or file load are free extras. They are reported and never count toward the pass. For Algolia that is the doc index repair, which leaves two fixes that can pass.
- "The agent received the page" is a supporting check, not a target.
- The 12 points is about what 135 runs on each side can tell apart from chance (95%), starting from 58%. Recalculate it for a different baseline or run count.
- Each rerun has to check answers for new wrong claims against the vendor's public pages.
