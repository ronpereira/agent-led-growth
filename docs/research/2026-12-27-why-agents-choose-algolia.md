# Why agents choose Algolia (27 December 2026)

Source: the 135 blind baseline runs (batch ffe31663, Claude Opus 5.5), three buyer situations, 45 runs each. Agents chose Algolia in 78 and something else in 57. Method: [`2026-12-27-why-agents-choose.md`](../decisions/2026-12-27-why-agents-choose.md). Scoring cost $3.99.

## The answer

**Agents choose Algolia when they treat the team's time as the scarce thing.** Its staff tools and ready-made parts save work, and the buyer can start without a contract. **They choose a rival when price at volume, or meaning-based search on every plan, matters more.**

The strengths themselves are not unique to Algolia. Agents give much the same reasons for the rivals they pick. What changes is what they weigh most.

## What the 78 winning answers say about Algolia

| Strength stated | Winning runs | Losing runs | Losing runs, if every left-out quote counted |
|---|---|---|---|
| Tools for staff to tune results | 74 (95%) | 23 of 57 (40%) | 26 |
| Ready-made integrations and docs | 66 (85%) | 19 (33%) | 19 |
| Easy to buy: published price, no contract | 65 (83%) | 2 (4%) | 18 |
| Little work for the team | 65 (83%) | 12 (21%) | 12 |
| AI features | 49 (63%) | 17 (30%) | 36 |
| Affordable | 48 (62%) | 3 (5%) | 10 |
| Search analytics | 42 (54%) | 14 (25%) | 14 |
| Search quality | 36 (46%) | 28 (49%) | 28 |
| Scale and reliability | 21 (27%) | 0 | 0 |
| Proven or trusted | 15 (19%) | 6 (11%) | 6 |

- **Search quality does not separate wins from losses.** Agents credit Algolia with it about equally often either way.
- **Don't use the AI features gap.** It disappears if the left-out quotes from losing runs are counted (63% against 63%).

## What decided it, by situation

This compares like with like: the short reason the first scoring saved for whichever product each run chose. Counts are by hand from those notes. A note is brief, so a reason it lacks may still be in the answer.

| Situation | Why Algolia, when chosen | Why the rival, when chosen |
|---|---|---|
| A. Fix our search (16 Algolia, 29 not) | Failed-search reports, connectors, no contract (12 of 16) | Doofinder in most: the same reports and low effort, plus everyday-language or AI search (17 of 29) |
| B. Growing catalog, run by merchandisers (35, 10) | Merchandiser tools (all 35), with published prices or no contract (32) | Searchspring (Athos Commerce): merchandiser tools (all 10), with a price that stays flat or predictable as traffic grows (6) |
| C. Shopping assistant (27, 18) | Ready-made parts that save two developers' time (24) | Typesense Cloud in 17, Meilisearch Cloud in 1: priced by server, not by search (17 of 18) |

Cost was a stated drop reason in all 57 losing runs, and a capability gap in 37. That includes runs where another reason came first, such as e1cacf29.

## How far to trust this

- **The left-out quotes did not create the gaps.** The scoring left out 175 quotes because they weren't used in Algolia's favour: 106 from winning runs and 69 from losing ones. The last column of the first table is the worst case. Every clear gap except AI features survives it.
- **Labels are slightly generous to winning runs.** A hand check of the Algolia passages in 8 runs from situations B and C (4 chose it, 4 didn't) found all the quotes real, with 5 of 56 labels weak. All 5 were in winning runs. For example, "Start an Algolia trial" counted as easy to buy in a winning run, while the same kind of step was left out in losing runs. Counting only quotes about contracts, published prices or paying monthly, easy to buy falls from 65 to 62.
- **These are justifications, not causes.** An answer that picks a product argues for it, so part of every gap is built in. To test a cause, change one thing and re-run.
- **One model, three situations.** This is Claude Opus 5.5 with web search. Counts for one situation are small, especially the 10 losing runs in B.

## What it suggests for the fixes

- **Keep and make easier to find:** published prices, no contract, the staff tools and the connectors. These are what winning answers lean on, so a move to quote-only pricing would put them at risk.
- **Fix:** predictable cost at volume. It supports candidate 1 in the [recommendations](2026-12-20-first-recommendations.md): in situation C, 17 of 18 losing runs picked a rival priced by server.
