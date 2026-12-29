# Test the trust page before the 8 January call

Date: 2026-12-28. Ron chose the trust page and the budget of about $50. The measure and rule below were written before any run, and Ron approved the page's content on 28 December, before any run. Jira: ALG-46 (test), ALG-45 (page).

## Context

The readout has no proof yet that a fix changes what agents answer. In the December rollout test, 10 of 12 plans opened Algolia's Trust Center and got only a title and a welcome text. Most plans then left questions open that Algolia answers elsewhere, such as encryption at rest and penetration tests.

## Decision

Run the same rollout questions with and without our draft trust page: 3 buyer situations, 4 runs each, 24 runs in total. On the "with" side, the draft replaces the page at `trust.algolia.com` and the old address that redirects to it. Everything else is read live on both sides. The agent isn't told.

**Measure.** For each plan, how many of 12 fixed reviewer questions it answers with a link to Algolia's own site, without contradicting what Algolia publishes. 11 of the questions are shared by every vendor (`app/whatif/trust-questions.json`); the twelfth, on Agent Studio, and Algolia's published facts are in `app/whatif/algolia-trust-page/whatif.json`. Code checks each quote and link, and the scorer isn't told which side a plan is on.

**Rule.** The page changed the answers if all three hold:

1. Plans with the page answer more of the 12 questions on average.
2. Shuffling the sides within each buyer situation gives a difference this large less than 5% of the time (exact, two-sided).
3. No more plans make a wrong claim with the page than without it.

Every plan counts, including any "with" plan that never opened the page. How many plans received the page is reported as a supporting check. The result is reported whichever way it goes.

**Order.** Run 1 of each (6 runs) first, to check the setup and the cost on real pages. If nothing needs changing, run the other 18 and count all 24. If the draft or the code changes, the first 6 don't count.

## Consequences

- It is simulated. Algolia has published nothing, and the result must be labelled that way everywhere.
- Algolia is named in the question, so the result says nothing about being chosen.
- It shows whether a readable page changes answers once it is live at that address. It doesn't show how soon agents would find it.
- The questions cover what the page covers, so the test shows that agents use the content, not that these are the only questions that matter.
- Compare the two sides only with each other, not with the December plans. Pages are opened by our own tool here, because the built-in one can't be given a draft. Pages arrive whole up to a length cap, and the agent may open an address it hasn't seen in a search.
- The $50 comes from December's average of $1.91 a run plus about $0.07 a plan for scoring. Whole pages could cost more, which the first 6 runs will show. Sending stops at the budget.

## How to run it (Ron, from the console)

1. "Plan the experiment s3-trust-page-whatif in outdoor-gear-search/v1 for algolia, 1 repeat."
2. "Start it on the lane claude-whatif-algolia-trust-page, 1 repeat, budget $15."
3. After checking the 6 runs: "Start the experiment s3-trust-page-whatif in outdoor-gear-search/v1 for algolia on the lane claude-whatif-algolia-trust-page, 3 repeats, budget $42." The console asks to confirm the repeat. The first 6 cost $2.12 a run, so the $35 left of the first budget would stop short of 12 plans a side.
4. "Score the trust test for both batches, budget $4", then "Show the trust test results for both batches".

## Correction to the published facts, after the first 6 runs

The first scoring (batch 34bffc5b, 28 December) marked two plans without the page as wrong for saying Algolia gives 30 days' notice of sub-processor changes. They were not wrong. Algolia's [Data & Privacy FAQ](https://assets.marketplace.awsstatic.com/vendor-trust/prod/documents/prod-po7s72xz34rb4/13f5b7f3573c1753206aef6f03427b6f234b0132ef3e5f67e8db18a8f1092936.pdf) says: "Changes to the list of Sub-processors are flagged by email to our Subscribers with a 30-day's prior notice." Our facts held only the DPA's terms, which give no number of days.

- **What changed:** that one fact, and the scoring version, so every plan on both sides is read again against the same facts. The page, questions, prompts, model and rule are unchanged, and the agents never see the facts.
- **The order rule above** says the first 6 don't count if the draft or the code changes. It is there so all 24 plans are made the same way, and they still are. Ron chose on 28 December to keep the 6. That is still an exception made after seeing their scores, so report it with the result.
- **First scoring, for the record:** questions answered were 2, 2 and 7 without the page, and 5, 8 and 10 with it. The correction can only help the plans marked wrong, which were both on the side without the page.
- **Also checked:** Algolia's DPA as a PDF, its SOC 3 report for 2024, its ISO 27001 certificate, its security measures and its privacy policy. None contradicts another fact.

## Result, 28 December 2026

**By the rule: the page changed the answers.** This is simulated. Batches 34bffc5b (6 runs) and 79ec08af (18 runs), all 24 scored with the corrected facts.

| | Without the page | With the page |
|---|---|---|
| Plans | 12 | 12 |
| Questions answered of 12, mean | 4.17 | 5.92 |
| Lowest and highest | 2 to 7 | 3 to 8 |
| Plans with a wrong claim flagged | 0 | 0 |

| Buyer situation | Without, each plan | With, each plan |
|---|---|---|
| Search that doesn't understand shoppers | 7, 3, 3, 4 | 8, 6, 6, 4 |
| Growing catalog, merchandisers in control | 3, 7, 5, 5 | 5, 6, 6, 3 |
| Shopping assistant | 4, 3, 4, 2 | 8, 7, 7, 5 |

| Question | Without | With |
|---|---|---|
| AI training | 1 | 8 |
| Uptime commitment | 6 | 11 |
| Encryption at rest | 3 | 7 |
| Agent Studio audit scope | 2 | 4 |
| Breach notice | 0 | 2 |
| Data location | 3 | 5 |
| Sub-processors | 11 | 12 |
| Audit reports | 9 | 10 |
| Data processing agreement | 6 | 7 |
| Deletion | 1 | 2 |
| Penetration tests | 3 | 2 |
| Two-factor sign-in | 5 | 1 |

The p-value is 0.0238. It was recalculated from the scores above by the test's own code and by a separate count of all 343,000 ways to split them.

**What limits it:**

- **Not even across situations.** Most of the gain is in the shopping assistant plans. The growing catalog plans show none (20 linked answers on each side), though they gave more answers in total (41 against 28).
- **Scoring varies.** On the first scoring, one plan with the page got 10. On the second, no plan got more than 8. Correcting the one fact can't explain that drop. If a single plan with the page had scored 2 lower, the p-value could have been as high as 0.06, which would miss the rule.
- **Many answers carry no link.** The page covers all 12 questions, but plans that received it answered only about half with a link.
- **Two-factor sign-in went down**, from 5 plans to 1, because of missing links and not missing answers. All 12 plans with the page answered it, against 9 without. No plan on either side opened Algolia's two-factor article.
- **A link only has to be in the plan** and on Algolia's site. At least one plan linked an article it isn't shown opening.
- **No wrong claims were flagged**, including any whose quote couldn't be found in the plan. But the check only finds claims that go against the facts we wrote down. It isn't proof that every statement is right.
- **The answer key was corrected** after the first 6 scores were seen, and Ron chose to keep those runs.
- **Links to other sites don't count**, including Algolia's own FAQ on AWS Marketplace.
- One Claude model, Algolia named in the question, and nothing published. It says nothing about being chosen.

**Answers with or without a link.** We looked at this after seeing the result, to check whether the gain was only better linking. It isn't part of the rule and doesn't change the verdict. The counts come from the saved scores of all 24 plans, and their linked answers add up to the same 50 and 71.

| | Without the page | With the page |
|---|---|---|
| Answered, with or without a link, mean of 12 | 6.33 | 10.58 |
| Answered with a link, mean of 12 (the rule's measure) | 4.17 | 5.92 |
| Share of answers that carry a link | 66% | 56% |

So the gain comes from more answers, not from more linking. Every one of the 12 plans with the page answered at least 9 questions, and no plan without it answered more than 9. The clearest case is breach notice: all 12 plans with the page answered it, and none without. Only 2 of those 12 gave a link.

| Question | Without, answered | With, answered |
|---|---|---|
| Encryption at rest | 4 | 12 |
| Audit reports | 9 | 10 |
| Penetration tests | 9 | 11 |
| Two-factor sign-in | 9 | 12 |
| Data processing agreement | 6 | 8 |
| Sub-processors | 12 | 12 |
| Data location | 12 | 12 |
| Breach notice | 0 | 12 |
| Deletion | 5 | 11 |
| AI training | 2 | 11 |
| Uptime commitment | 6 | 12 |
| Agent Studio audit scope | 2 | 4 |

A few of these answers couldn't be checked, because Algolia's facts as we wrote them say nothing either way.

**Cost:** $51.81 for 24 runs and $2.65 for scoring, $54.46 in total.

## Open points on the page

Moved here from the review notes when Ron approved the page.

- **Three gaps stay open.** Algolia hasn't published a breach-notice time in hours, an uptime commitment for Grow or Grow Plus, or whether its audits cover Agent Studio. The page says so or tells the reader to ask.
- **One line Algolia may not like.** The page says the uptime agreement doesn't name Algolia's current plans. That is true of the public page, and Ron agreed to keep it.
- **Check before the 8 January call.** The page says "Last checked: 28 December 2026", but the data processing, product terms, uptime and Elevate pages were read from copies stored between 19 and 27 October. Open those four links once: [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum), [product-specific terms](https://www.algolia.com/policies/product-specific-terms), [Service Level Agreement](https://www.algolia.com/policies/sla/) and [Elevate plan](https://www.algolia.com/pricing/elevate).
- **Notice of new sub-processors.** The page gives the DPA's terms, which are correct, but not the 30 days in Algolia's FAQ. Add it once the test is done, because changing the page now would mean starting the runs again.
- **ISO 27001 certificate.** The [copy found](https://www.algolia.com/pdf/Algolia-ISO-27001-Certificate-Award_2-26-2025.pdf) expired on 10 March 2026. Check for a newer one before the call, because the page says Algolia is certified.
- **Not published.** Algolia hasn't seen or approved the page. It approves every pricing and security statement before publishing.
