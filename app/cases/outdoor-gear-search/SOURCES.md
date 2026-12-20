# Where the outdoor-gear case came from

Status: recorded 2026-12-20 from Ron's brief-2 decision record of 2026-12-03, which he pasted into the project. That record is Ron's prototype process document, and its own sources are listed at the end of this file. This file applies to `v0-prototype/` and, unchanged, to `v1/`.

## How the brief was built

- **Brief 1** was retired on 2026-12-03 as too simple to give a useful result.
- **Brief 2** became the v0 prototype. It kept brief 1's statement, the first four context bullets, success measures 1 to 3 and the out-of-scope section. It added what an e-commerce specialist would expect, and Ron approved it on 2026-12-03.
- **What was added was drafted by an AI assistant and accepted by Ron.** The names of the measures trace to analyst capability lists (Gartner and Forrester) and to Baymard's research on how shoppers search. Every number was a placeholder written by that assistant. Ron kept them all as written (decision D2), and none of them was sourced.
- The catalog-movement constraint was left out (D1), because it had been applied unevenly in the first pilot run.

## Status of each element

| Element | Basis | Status |
|---|---|---|
| Statement, context bullets 1 to 4, measures 1 to 3 | Brief 1 (Ron) | Ron's own wording; no external source recorded |
| Growth: 40,000 products, about 150,000 variants, 18 months | Analyst capability "scalability" | **Placeholder** |
| Four storefronts, three languages | Analyst capability "multisite and globalization" | **Placeholder** |
| 25 requests a second at peak | None | **Placeholder.** Implies an unrealistic monthly volume for this retailer (see `docs/research/variant-values-sources.md` and the validity review of 2026-12-20) |
| Non-engineer merchandising team (context; measure 8) | Analyst capability "merchandising" | Name sourced; "live within an hour" is a **placeholder** |
| Measure 4: how shoppers ask | Baymard query types; analyst names for semantic, conversational and multilingual search | Sourced from summaries (abstracts only, since the reports are paywalled) |
| Measure 5: stock and price within 5 minutes | Retailer expectation | **Placeholder** |
| Measure 6: 1 s, 3 s and 1.5 s response times | Vendor and trade articles only | **Placeholder**, with directional support only |
| Measure 7: growth | Scalability | Name sourced |
| Measure 9: weekly reporting | Analyst capability "analytics and optimization" | Name sourced; "weekly" is a **placeholder** |
| Closing line (met, partly met, not met for each measure) | Design choice | Not a buyer fact |

## Cautions carried from the original record

- **Each requirement tilts the result.** A longer brief makes a platform with built-in features look closer to a checklist match. The comparison across briefs is the finding, and no single brief is "the" test.
- **Checklist effect.** A planner may chase the nine measures instead of the outcome.
- **One run is one sample.** Repeats are needed to tell a brief's effect from run-to-run variation.

## What this means now

- The case is a specialist's checklist, not a real buyer's ask. It is useful for stage 2 and 3 plans, but it is not evidence of how Algolia's buyers actually ask.
- Before any placeholder number goes into a frozen baseline brief, it must be replaced with a sourced value or a range (see `docs/strategy/case-building.md`).

## Sources named in the original record

All analyst material was read from abstracts and public pages only.

- Gartner, Critical Capabilities for Search and Product Discovery: https://www.gartner.com/doc/8040533 , https://www.gartner.com/en/documents/5429463 , https://www.gartner.com/en/documents/6640234
- Gartner Peer Insights, Search and Product Discovery: https://www.gartner.com/reviews/market/search-and-product-discovery
- Forrester: https://www.forrester.com/blogs/in-commerce-search-the-pace-of-innovation-is-changing-the-game , https://www.forrester.com/report/the-commerce-search-solutions-landscape-q2-2025/RES182338
- Baymard Institute, search query types: https://baymard.com/blog/ecommerce-search-query-types
- Response-time material (vendor and trade articles, directional only): Dynatrace, Yottaa, Influencers Time, FactFinder, as linked in the original record.
