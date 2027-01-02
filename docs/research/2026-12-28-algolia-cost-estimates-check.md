# Are agents wrong about Algolia's cost? (28 December 2026)

Source: the saved answers of the 135 blind baseline runs (batch ffe31663, Claude Opus 5.5, 45 runs in each of three buyer situations). Checked by script and by reading. No paid runs.

## The answer

**No. Agents have Algolia's prices right.** No run used a wrong rate, and their totals follow from the volumes they assumed, apart from two that ran high. When they call Algolia expensive, that is what the published rates give. The two things that vary are the volume they guess and what the rival costs.

## Algolia's published rates

| Plan | Included each month | After that |
|---|---|---|
| Grow | 10,000 requests, 100,000 records | $0.50 per 1,000 requests, $0.40 per 1,000 records |
| Grow Plus | the same | $1.75 per 1,000 requests, $0.40 per 1,000 records |
| Elevate | by quote, "with volume discounts" | not published |

Sources: [Grow page](https://www.algolia.com/pricing/grow-plan), [Grow Plus page](https://www.algolia.com/pricing/grow-plus), [billing article](https://support.algolia.com/hc/en-us/articles/15745996583441-How-am-I-billed-on-the-Grow-plan). These were read as stored copies from 23 October to 26 December 2026, not live.

| Requests a month | Grow | Grow Plus |
|---|---|---|
| 400,000 | $195 | $683 |
| 0.5 million | $245 | $858 |
| 1 million | $495 | $1,733 |
| 2 million | $995 | $3,483 |
| 5 million | $2,495 | $8,733 |
| 10 million | $4,995 | $17,483 |

## Cause 1: a wrong rate. Not found

- 132 of 135 answers quote $0.50, $1.75 or both. The other three give totals that fit those rates.
- A script compared 459 dollar amounts in 109 answers with the rates and the volumes stated in the same answer. 391 matched. The other 68 were read by hand: nearly all were something else, such as an Elevate contract, a total that includes the AI model, or a midpoint.
- **Two totals were too high**, both in runs that chose Doofinder: 87bbc0b8 (Grow Plus up to $2,600, where its own volume gives $1,733) and f9a1156c (Grow up to $750, where its volume gives $595).
- The script is lenient in the growing-catalog situation, where it accepts any stated requests-per-visit figure. Those cost tables were also read by eye.

## Cause 2: a different volume. Real, but small between wins and losses

Volume is always a guess, and most answers say so. The table shows typical (median) middle estimates, from the [recorded figures for each run](2026-12-28-cost-spread-baseline.md).

| Situation (400,000 visits a month) | Runs that chose Algolia | Runs that did not |
|---|---|---|
| A. Fix our search | about 0.8 million requests | about 0.7 million |
| B. Growing catalog | about 4 requests a visit ($2,800 on Grow Plus) | about 5 a visit ($3,500) |
| C. Shopping assistant | about 0.7 million | about 1 million |

- The spread inside a single answer is far wider, usually two to three times from low to high and at most five. In B, answers range from 2 to 12 requests a visit.
- One call can bundle up to 50 queries and bills as one request, according to the billing article. Only 17 of 135 answers mention bundling.

## Cause 3: a real price gap. Yes, but it differs by rival

**C, against Typesense Cloud (17 of 18 losses): the gap is real.** Agents put Typesense at about $50 to $300 a month, and Algolia at $245 to $495 on Grow for 0.5 to 1 million requests. Typesense's [own comparison](https://typesense.org/typesense-vs-algolia/) lists $168 against $419 at 848,000 searches, and the $419 matches Algolia's rates. Typesense charges by server, so the gap grows with volume. Agents that chose Algolia saw much the same Algolia prices and gave more weight to saving developer time.

**A, against Doofinder (27 of 29 losses): the gap is mostly about features.**
- Grow costs about the same as Doofinder or less: $195 against $349 at 400,000 requests.
- Agents reject Grow because it is keyword search with 10 rules per index. The AI extras need Grow Plus at 3.5 times the rate, and meaning-based search needs Elevate. 26 of the 29 losing runs name that top-plan limit as a reason.
- **The Doofinder side of the comparison is weak.** Its [largest published plan](https://www.doofinder.com/en/price) stops at 400,000 requests. In 25 of the 27 runs the agent's own estimate goes above that, and in 10 even the low end does. No run had a real price for that volume, so they guessed, mostly $350 to $800.
- Two runs (d98aac40, 44d59073) priced Algolia at a higher volume than the Doofinder plan they budgeted for.

**B, against Searchspring / Athos Commerce (all 10 losses): unproven.** Agents put it at about $700 to $2,500 a month now, against $2,100 to $4,200 for Grow Plus. Athos sells by quote at this size, and the agents mostly label its figure a guess.

## The runs with 2 million requests stated (1 of 8 chose Algolia)

Those answers (batch 904eb425) are not in the saved file, so they were not checked. At 2 million the published rates give $995 on Grow and $3,483 on Grow Plus, against a server-priced rival. The drop therefore looks like a real price gap, but that is an inference.

## What it means for the pricing fix

- **Don't present it as correcting a mistake.** There is no mistake to correct. The fix makes cost quicker to find and narrows the volume guess.
- **Visits to requests is the useful part.** Typical requests per visit from Algolia's own customers, plus typing delay, caching and bundling, would replace a guess that now moves the bill two to three times.
- **State the price above 1 million requests.** Several winning B runs already plan to ask for an Elevate quote at about $4,000 a month. A published volume rate would answer that.
- **Expect little effect in C.** Clearer content does not close a real gap. Value does: what the extra cost saves in developer time.
- **The larger lever in A is packaging.** Which plan includes AI and meaning-based search is Algolia's decision, not a content change.

## Limits

One model, with stated reasons rather than proven causes. Rival prices are what agents wrote, checked only against the Doofinder and Typesense pages linked above. Doofinder's help pages also say service [is not interrupted](https://support.doofinder.com/faq/how-is-usage-calculated) above the limit and list [extra request packs](https://support.doofinder.com/account-and-billing/usage/purchase-a-pack) without a clear unit price, so its true cost above 400,000 is unknown.
