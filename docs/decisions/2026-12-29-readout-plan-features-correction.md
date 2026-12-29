# Correction: Algolia does publish which plans include Merchandising Studio and Agent Studio

Date: 2026-12-29. Jira: ALG-16. PR: #63.

## Context

Two rows in the Algolia readout's appendix said the plan pages don't show which plan includes these products. That was wrong. The table on Algolia's pricing page has a yes or no for each plan, but as marks in the page's code. Our page reader dropped them, as it does for agents, and we took that to mean the answer wasn't published.

The research notes also said agents that assume Merchandising Studio is on Grow Plus are "likely wrong". They are right.

## Decision

Correct both rows, and the same rows in the [research notes](../research/2026-12-20-first-recommendations.md):

| Product | Plans that include it |
|---|---|
| Merchandising Studio | Grow Plus and Elevate |
| Agent Studio | Every plan, including Free |

Source: [Algolia's pricing page](https://www.algolia.com/pricing), fetched directly on 29 December 2026. Each plan's value is in the `data-value-type` attribute of the table's cells.

## Consequences

- The finding behind the pricing fix stands: 11 of 12 rollout plans got the table without readable marks.
- The verdicts and counts stay the same. "Couldn't verify" covers facts that are published but that agents couldn't confirm.
- Before saying a vendor doesn't publish something, check the page's own code or a browser, not only an AI page reader.
