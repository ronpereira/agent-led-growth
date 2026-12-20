# Where the s1-screen variant values come from

Status: 2026-12-20, for ALG-41 (PR 15). Ron asked that the variant values be grounded in public sources, so they feel valid to Algolia's team. This note gives the source for each value in `app/cases/outdoor-gear-search/v1/experiments/s1-screen.json` and flags the ones that are still judgment calls.

No source here is used inside a run. The agent only sees the prompt text. Sources marked "vendor" were written by a search vendor and read with that bias in mind.

## Values and sources

| Factor | Value in the prompt | Source | Confidence |
|---|---|---|---|
| Baseline | `s1-short`, word for word | Ron's prototype brief, carried into the v1 case | Ron's own |
| Team size | "Our engineering team is two developers, and they also run the storefront." | Eightx's planning baseline puts the median e-commerce engineering headcount at 2 for a $10M-revenue brand and 3 to 4 at $25M ([Eightx](https://eightx.co/blog/average-ecommerce-engineering-headcount-by-revenue-band-2026)). That is a modelled baseline, not a survey. A comparable Algolia customer's CTO team is "five software engineers" in all ([Blindster story, vendor](https://www.algolia.com/files/live/sites/www/files/resource-center/ebooks/blindster.pdf)). Rugs.com describes "a small team" whose members "wear many hats" ([Rugs.com story, vendor](https://www.algolia.com/files/live/sites/www/files/Customer%20stories/EN/CaseStudy_rugscom.pdf)). | Medium. Assumes a retailer of about $10M revenue. The case doesn't state revenue. |
| Launch time | "We need this live before our spring season, in about ten weeks." | Huckberry, an outdoor-gear retailer with 1,800 to 4,000 products, did a fully custom Algolia implementation in "approximately four to six weeks" ([Huckberry story, vendor](https://www.algolia.com/customers/huckberry)). Rugs.com was "up and running in less than a day" ([vendor](https://www.algolia.com/files/live/sites/www/files/Customer%20stories/EN/CaseStudy_rugscom.pdf)). Ten weeks is tight for a build and comfortable for a hosted service. | Medium. The seasonal deadline is a common pattern, not a sourced figure. |
| Compliance | "We sell into the EU, so our security team will need a SOC 2 report and a GDPR data processing agreement from anyone who handles shopper data." | GDPR applies to a business that offers goods to people in the EU, wherever it is based ([GDPR Article 3(2)(a)](https://gdpr.eu/article-3/)). Algolia lists GDPR, CCPA, SOC 2, ISO 27001, ISO 27017 and C5 ([Algolia support](https://support.algolia.com/hc/en-us/articles/4406981951889-What-is-Algolia-s-product-compliance)) and publishes a [data processing addendum](https://www.algolia.com/policies/data-processing-addendum.). A search RFP template tells buyers to ask about "the vendors' certifications" ([Coveo, vendor](https://www.coveo.com/blog/search-product-discovery-rfp-template/)). | High that a buyer would ask this. **Changed:** "SOC 2 Type II" became "a SOC 2 report", because Algolia's page says SOC 2 without naming the type, and the guess shouldn't tilt the test. "We sell into the EU" was added, because Spanish and French alone don't imply the EU. |
| Cost of ownership | "We care about total cost of ownership over three years, including the engineering time to run it, not just licence fees." | Build-or-buy pieces from search vendors make engineering time the main hidden cost, for example "Every quarter spent maintaining retrieval infrastructure is a quarter not spent improving revenue per visitor" ([Coveo, vendor](https://www.coveo.com/blog/build-vs-buy-ecommerce-search/)). | Medium. **Still a judgment call:** three years is a common procurement horizon, but I found no public source that fixes it for search. |
| Peak load | "At peak we expect about 25 search requests a second across about 150,000 product variants (sizes and colours)." | Ron's prototype brief. It matters because Algolia's Grow plan charges $0.50 per 1,000 search requests after 10,000 free, and $0.40 per 1,000 records after 100,000 ([Algolia billing](https://support.algolia.com/hc/en-us/articles/15745996583441-How-am-I-billed-on-the-Grow-plan)). | Ron's own figure, not checked against public traffic data. Peak and average load differ a lot, and only peak is stated, as a real buyer would. |
| Budget (new) | "Our budget for search is about $1,000 a month, all in." | Derived: at Grow prices, 150,000 records is about $20 a month over the free allowance, and about 2 million searches a month is about $1,000. So the cap sits where per-request pricing starts to bite. A competitor's worked example puts a startup at about $205 a month ([Meilisearch, competitor](https://www.meilisearch.com/blog/algolia-pricing)). The prototype's per-session cost ceiling was a main reason it dropped Algolia. | **Low: a judgment call.** No public source gives typical search budgets for a retailer this size. This is the value most worth checking with Algolia. |
| The ask | "Recommend products" (baseline), "build or buy?", an open question | `docs/strategy/variant-testing.md`, from the prototype vs first-run comparison | Design choice |

## Not used

- Site-search usage shares (often quoted as 30 to 50% of visitors) come from vendor blogs that don't name the original study ([Hello Retail](https://helloretail.com/en/blog/2026-02-24-ecommerce-search-statistics/)). They don't change any value, so they're left out.

## Questions for a 10-minute check with Algolia

1. For a retailer with about 350 products growing to 40,000, selling in three languages, who is usually in the buying conversation, and how many engineers do they have?
2. When do these buyers need to be live? Is a seasonal deadline of about ten weeks typical?
3. Which security and compliance documents do they ask for first: a SOC 2 report, ISO 27001, a GDPR data processing agreement, or something else?
4. Do they state a monthly budget for search up front? If so, roughly what? Is about $1,000 a month realistic, low or high?
5. Do they ask about peak load (for example a holiday sale) when comparing options, and how do they describe it?
6. Do they compare total cost of ownership, and over how many years?
