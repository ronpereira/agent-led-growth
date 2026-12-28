# Baseline: how far apart are agents' Algolia cost estimates? (28 December 2026)

Purpose: the "before" figure for the pricing fix. Source: the saved answers of the 135 blind baseline runs (batch ffe31663), 45 in each situation. No paid runs. Figures for each run: [`2026-12-28-algolia-volume-estimates.csv`](2026-12-28-algolia-volume-estimates.csv).

## Use this measure: spread across runs

**For the same store, the high estimate is about twice the low one.** Each answer gives one middle estimate. The spread divides the 90th percentile of those by the 10th, which leaves out the most extreme answers at each end. A spread of 1.0 would mean full agreement.

| Situation | Usable answers | Low (10th) | Typical (median) | High (90th) | Spread | 95% range |
|---|---|---|---|---|---|---|
| A. Fix our search (priced on Grow) | 45 of 45 | $237 | $370 | $495 | **2.1 times** | 1.7 to 2.6 |
| B. Growing catalog (Grow Plus) | 45 of 45 | $2,082 | $2,782 | $3,482 | **1.7 times** | 1.5 to 2.0 |
| C. Shopping assistant (Grow) | 42 of 45 | $255 | $382 | $595 | **2.3 times** | 1.7 to 2.8 |

Don't pool the three: they describe different stores, so a pooled spread mixes real differences with disagreement.

## Second measure: the range inside one answer

| Situation | Answers with a low and a high | Typical high-to-low ratio | Middle half of answers |
|---|---|---|---|
| A | 44 of 45 | 2.7 times | 2.0 to 3.3 |
| B | 40 of 45 | 2.4 times | 2.0 to 2.5 |
| C | 31 of 45 | 2.5 times | 2.0 to 2.9 |
| All | 115 of 135 | 2.5 times | 2.0 to 2.9 |

## Why the first one

- It works on 132 of 135 answers, against 115. In C, 14 of 45 answers give no range.
- It measures the agreed question: how far apart agents are for the same store.
- A range inside an answer partly reflects writing style. Some give a likely range, and others compare two set-ups, such as with and without caching.
- Its weakness is that it is one figure per group of runs, so a small group can't show a change. The 95% ranges above come from 42 to 45 runs. The "after" needs about the same number in each situation, and only a large narrowing would be clear.

## How to repeat it

1. Record the monthly request volume the answer assumes for the store's current size, site search only. If it gives only a cost, work back from that plan's rate.
2. Use the answer's own likely figure if it states one. Otherwise take the point halfway between its low and high.
3. Price every volume on one plan: Grow for A and C, Grow Plus for B. **This removes the mixing of plans.** Grow Plus costs 3.5 times as much for the same volume, so mixed figures would look like disagreement.
4. Calculate the 90th percentile divided by the 10th, separately for each situation.
5. Apply the same rules to the before and after runs, without knowing which is which.

**Also check that estimates move to the right place.** If the fixed page publishes typical requests per visit, agents may simply repeat it. A narrower spread shows the page is being used, not that the number is right for the store.

## Limits

- One reader (Claude) recorded the figures by hand. A script confirmed that each stated figure appears in its answer, directly or through the published rate, within 4%. It can't confirm that the right figure was picked. Nobody has repeated the reading.
- The middle was stated in 66 answers, counting 17 that gave a single figure. For the other 66 it is the halfway point.
- Three answers in C gave no usable estimate. Two in C (6a92db82, ca7c23a0) include the assistant's own searches, which add a little.
