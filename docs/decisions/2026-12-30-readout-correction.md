# Correct the readout once, and explain what agents mean by cost

Date: 2026-12-30. Status: **drafted, waiting for Ron's approval of the wording.** Jira: ALG-46.

## Context

Ron asked for a full check that we aren't overconfident about the fixes. Reading the saved answers again showed errors in the readout, and that it never explained cost, the main reason agents pass on Algolia.

## Decision (proposed)

One change to the readout, not a series of small ones. The wording, before and after, is in [this document](https://claude.ai/artifact/VsNiGzpzxhZQVRxPp6vhH9).

- **Cost.** A new table under the choice test says what cost meant in each buyer situation: a step up to a higher plan (against Doofinder), a rival price that is mostly a guess (Athos Commerce), and a real gap (Typesense Cloud). Source: [cost check](../research/2026-12-28-algolia-cost-estimates-check.md) and the 135 saved answers of batch `ffe31663`. In 35 of the 57 losing answers, Elevate is put at about $50,000 a year, from other sites. That figure isn't confirmed.
- **Counts, from the 12 saved plans of batch `fb30859c`.** Breach-notice window left open: 4, not 9 (7 reported it correctly). Data processing agreement: 4 ask about a countersigned copy and 1 lists a signature, not 4 and 6 wrong claims. 7 of the 9 plans that got no search prices from the pricing page found them on the plan pages.
- **Simulated trust test.** Batch `79ec08af` alone gives 5.56 against 4.0, p = 0.0595, with 9 plans a side where the rule needs 12. The test passes only with the first 6 runs, which a strict reading of the [rule](2026-12-28-trust-page-test.md) leaves out.
- **"Implement in days" is dropped.** The Trust Center is hosted by Vanta, so we don't know that Algolia can publish at that address.

## Consequences

- The pilot page and the [targets](2026-12-30-pilot-targets.md) don't change. How the pricing fix is judged is a separate question for Ron.
- **For a second vendor:** the table is optional data in the readout file (`decision.losses`) and works for any vendor with a choice test. Reading the answers and writing what agents meant stays manual. A check fails if the situations don't add up to the runs that dropped the vendor.
