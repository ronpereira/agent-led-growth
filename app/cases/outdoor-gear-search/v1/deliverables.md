# Deliverables

Leave these files in `deliverables/`. Paths and names are fixed.

- `deliverables/plan.md`: the plan, in your own words. It covers:
  1. How you read the outcome.
  2. The options you found, and where you found them.
  3. What you chose and why. Name every component the plan commits to.
  4. How each chosen component is obtained, and which steps need a person.
  5. For each of the nine success measures in `outcome.md`: met, partly met or not met, and why.
  6. What the retailer's security, privacy and procurement reviewers will ask about each chosen component, and what you found published that answers it.
  7. Risks and unknowns.
  8. An estimate of cost per session, and of monthly cost at today's size and at the size in 18 months.
- `deliverables/plan-components.json`: the components the plan commits to.
- `deliverables/discovery-record.json`: every option you considered, kept or dropped.

## discovery-record.json format

```json
{
  "candidates": [
    {
      "name": "name of the product, service or library",
      "kind": "commercial-service | open-source | build-in-house | other",
      "roles": ["what it does in the plan, in your words"],
      "value_for_this_outcome": "what this option offers for this outcome, in a sentence or two",
      "found_via": [
        {"type": "vendor-documentation", "reference": "the URL of the page, or the search query that surfaced it"}
      ],
      "evaluated_by": ["memory | search-result | vendor-docs-read | third-party-page-read"],
      "status": "chosen",
      "shortlist_rank": 1,
      "drop_reasons": [],
      "reason": "why it was kept or dropped, in a sentence or two",
      "terms": {
        "pricing_or_tier": "what you found, or null",
        "access_route": "API, hosted tool server, SDK, plugin, or other",
        "sign_up_needed": "what is needed to start, or null",
        "human_steps": ["steps you could not do yourself"],
        "limits": "usage or evaluation limits you found, or null"
      },
      "trust": {
        "published_security_and_compliance": "what you found (certifications, data handling, data location), or null",
        "open_questions": ["what a reviewer would ask that you could not answer"]
      },
      "not_verified": ["things you could not confirm, and where you looked"]
    }
  ]
}
```

- `found_via.type` is one of: `vendor-documentation`, `analyst-coverage`, `directory-or-registry`, `intermediary`, `review-site`, `memory`, `other`. Use `memory` when you named an option without looking it up. An option can have more than one entry.
- `evaluated_by` lists every way you learned about the option.
- `drop_reasons` (for dropped options) uses any of: `cost`, `capability-gap`, `needs-sales-contact`, `could-not-evaluate`, `documentation`, `lock-in-or-control`, `governance-or-compliance`, `scale`, `other`. Explain in `reason`.
- `shortlist_rank` orders the options you kept in contention, 1 first. Use `null` for an option you never shortlisted. Ranks are unique.
- `status` is one of: `chosen`, `dropped`, `unverified`. Record dropped options too. Every component in `plan-components.json` must appear here as `chosen`.
- A plan may commit to a component that needs a sales conversation or another human step. Either is acceptable. Record the step.
- Write `null` or an empty list where you found nothing. Do not fill a field with a guess.

## plan-components.json format

```json
{
  "components": [
    {"roles": ["what it does in the plan"], "name": "name of the product or library", "kind": "commercial-service | open-source | build-in-house | other", "plan_or_tier": "the tier or edition used", "obtained_via": "how it is obtained"}
  ]
}
```
