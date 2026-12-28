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
3. After checking the 6 runs: "Start it again with 3 repeats, budget" and what is left of $48. The console asks to confirm the repeat.
4. "Score the trust test for both batches, budget $3", then "Show the trust test results".

## Open points on the page

Moved here from the review notes when Ron approved the page.

- **Three gaps stay open.** Algolia hasn't published a breach-notice time in hours, an uptime commitment for Grow or Grow Plus, or whether its audits cover Agent Studio. The page says so or tells the reader to ask.
- **One line Algolia may not like.** The page says the uptime agreement doesn't name Algolia's current plans. That is true of the public page, and Ron agreed to keep it.
- **Check before the 8 January call.** The page says "Last checked: 28 December 2026", but the data processing, product terms, uptime and Elevate pages were read from copies stored between 19 and 27 October. Open those four links once: [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum), [product-specific terms](https://www.algolia.com/policies/product-specific-terms), [Service Level Agreement](https://www.algolia.com/policies/sla/) and [Elevate plan](https://www.algolia.com/pricing/elevate).
- **Not published.** Algolia hasn't seen or approved the page. It approves every pricing and security statement before publishing.
