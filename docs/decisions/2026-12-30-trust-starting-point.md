# Use the rollout plans we already have as the trust starting point

Date: 2026-12-30. Ron approved it that day, at about $2. Jira: ALG-46.

## Context

The pilot needs a count of security questions answered before Algolia publishes its trust page. The simulated test's 4.17 of 12 (plans without the page) can't be that number: its plans opened pages with our own reader, because a draft page can't be served any other way. The pilot will use the ordinary reader, so a change could come from the reader and not from the page.

## Decision

Score the ordinary rollout plans we already have, on brief `c4449a92`, with the same 12 questions, facts and scorer as the simulated test ([method](2026-12-28-trust-page-test.md)). Project notes put them at 24 plans, 8 for each buyer situation. The free check in the console confirms the count, lane and model before any money is spent.

- **All or nothing.** Every full run of the brief queued before 31 December 2026 (UTC) counts. No run can be left out because of its score.
- **What counts.** Answers with a link to Algolia's site. Answers without a link are reported beside them.
- **Whatever it shows is the starting point.** The number is recorded here once scored.

## Consequences

- No new runs. If Algolia publishes after January, or changes its security pages first, a fresh set of 24 costs about $50.
- Ron approved the [pilot target](2026-12-30-pilot-targets.md) (at least one more question answered) the same day. The four weeks start when agents first receive the new page.
- **For a second vendor:** the console tools work for any vendor with a folder under `app/whatif/` and rollout runs. Picking the brief and the date stays manual.
