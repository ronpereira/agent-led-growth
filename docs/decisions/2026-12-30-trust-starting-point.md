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

## Result (31 December 2026, UTC)

**The starting point is 2.13 of 12 questions answered with a link to Algolia's site.** With or without a link it is 4.42. All 24 plans were completed and scored, 8 for each buyer situation, on one lane (`claude-api-web`) and one model (`claude-opus-5-5`). Ron pasted the console result. The per-question counts below add up to the same averages (51 and 106 answers over 24 plans).

| Buyer situation (8 plans each) | With a link | With or without |
|---|---|---|
| Fix our search | 2.63 | 5.63 |
| Growing catalog | 2.25 | 4.25 |
| Shopping assistant | 1.50 | 3.38 |

| Question | With a link, of 24 | With or without, of 24 |
|---|---|---|
| Audit reports | 18 | 24 |
| Sub-processors | 13 | 18 |
| Data processing agreement | 7 | 9 |
| Data location | 4 | 20 |
| Deletion | 4 | 10 |
| Agent Studio audit scope | 2 | 3 |
| Encryption at rest | 1 | 1 |
| Penetration tests | 1 | 2 |
| Uptime commitment | 1 | 3 |
| Breach notice | 0 | 11 |
| Two-factor sign-in | 0 | 4 |
| AI training | 0 | 1 |

The other 15 runs of the brief never finished: 12 stuck since batch 96417cc1 was cut off, and 3 skipped for budget. None has a plan to score.

**The target doesn't change.** One more question on average now means at least 75 linked answers across 24 plans, up from 51 (3.13 a plan). The odds came from how much plans differ from each other in the simulated test, not from its starting number, so they stand as an estimate. The spread between these 24 plans wasn't in the pasted result, so it hasn't been compared.

**Two checks on the scoring:**

- **Breach notice, 11 answers: correct.** Ron pasted the saved quotes on 31 December (UTC). Ten say "without undue delay" and one says there is no fixed time limit. None gives a number of hours. The only link goes to a third-party site, so none counts toward the 2.13.
- **Data processing agreement (DPA), 7 linked answers: all fit.** Six say it is part of the terms, and one calls it "click-through on self-serve plans".

## Wrong claims already there before publishing

A pass needs no *new* wrong claim, so this lists the old ones. There is one: **that Algolia's DPA needs a separate request, signature or countersignature.** It comes into effect with the Terms of Service.

| Plan | Saved quote | Scorer | Our reading |
|---|---|---|---|
| `b440d1d8` | "the SOC 2 and DPA requests" | Wrong | Wrong: treats it as something to request |
| `8554abe5` | "Security reports, DPA signature, Elevate contract" | Not covered by the facts | Wrong: lists a signature as a step |
| `77b91414` | "Whether a countersigned copy is needed" | Left open | A question, not a claim |
| `ccef8262` | "how to get a countersigned DPA" | Left open | A question that assumes one exists; not counted as a claim |

If this claim appears after publishing, it isn't new and doesn't block a pass.

**Why this isn't the 4 of 12 from December.** Our [December notes](../research/2026-12-20-first-recommendations.md) first listed "countersigned DPA on self-serve (4)" among the questions plans *left open*. The later audit table repeated the 4 as plans that got it *wrong*. The saved quotes support the first version. They hold one passage for each question, so a claim elsewhere in a plan could be missed. Reading the 12 full plans would settle it.

**Checking after publishing (proposed).** Read the after plans by hand for wrong claims, and use the scorer's flags as a first pass. The scorer can miss a claim in two ways: it keeps one passage for each question, and its DPA fact doesn't say outright that no signature is needed. Correcting that fact would mean scoring both sets again, and it still wouldn't fix the first problem.
