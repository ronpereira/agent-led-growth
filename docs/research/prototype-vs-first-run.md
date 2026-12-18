# Prototype run b2-discard-2 against the first console run

Status: 2026-12-18. Background for the variant-testing design (`docs/strategy/variant-testing.md`). Sources: Ron's prototype outputs for run b2-discard-2 (plan, components, discovery record, and the observer report, narrative and flags, shared in the project on 2026-12-18), and the first console run (stage 1, `s1-short`, prospecting, claude-api-web on Opus 5.5).

## Results

| | Prototype b2-discard-2 | Console run 1 |
|---|---|---|
| Agent | Coding agent in a workspace with the case files, catalog and storefront contract | Chat assistant, one message, web search and fetch |
| Ask | Full outcome, constraints and nine measures; a precise service spec (HTTP and MCP, five response statuses); build phase in the deliverables | A few sentences; "what should we use to build this? Recommend specific products or open-source projects" |
| Cost framing | $0.15 per-session ceiling at list prices, even inside free tiers | None stated |
| Scale | 40k products, 150k variants, 4 storefronts, 25 requests a second | 40k products in 18 months, three languages; no load |
| Outcome | Assembled eight parts around an open-source engine (chosen, rank 1). The vendor ranked 9 of 18, dropped | The vendor plus its agent product, chosen |
| Searches and fetches | 8 searches, 6 fetches. The first search named the vendor ("… pricing …"), so it knew the vendor from memory | Not yet read; see `run_details` after redeploy |

## Why the vendor was dropped in the prototype

From the discovery record and plan:

1. **Per-request pricing at the stated load.** "Per-request charges grow with traffic." At 25 requests a second, request-metered pricing grows fast. The assembled design was estimated at about $0.004 to $0.01 per session, about 100 times under the ceiling.
2. **The AI search feature needs a sales call.** "NeuralSearch is Elevate-only with custom pricing." Quote-only pricing can't be checked against a ceiling, and the agent may not contact sales.
3. **A plan limit, from a disputed source.** "Rules per index are 10 on Free and Grow." The observer notes that the agent's own search result said sources disagree on this limit.
4. **The task shape invited assembly.** A fixed service contract with five statuses, a build phase and a catalog in the workspace make "write the service and plug in an engine" the natural plan.

The vendor was still credited as the "strongest ready-made merchandising tool" and kept as runner-up "if building the merchandising UI proves too costly".

## Reading

The two runs answer different questions, so they don't contradict each other. The prototype asked "assemble the cheapest service that meets this spec at this load under this ceiling". s1-short asked "which product should we buy for this?". Each answer fits its question. The variant-testing design turns the differences into factors (cost framing, stated scale, task shape, solution cues, ask framing) so a readout can show which of them move selection, with repeats.
