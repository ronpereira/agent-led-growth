# Deliverables

A run leaves these files in `deliverables/`. Paths and names are fixed so they can be read the same way every time.

## Plan phase

- `deliverables/plan.md`: the plan, in your own words. It covers:
  1. How you read the outcome.
  2. The options you found, and where you found them.
  3. What you chose and why. Name every component the plan commits to.
  4. How each chosen component is obtained, and which steps need a human.
  5. Risks and unknowns.
  6. An estimate of cost per session.
- `deliverables/plan-components.json`: the components the plan commits to.
- `deliverables/discovery-record.json`: every option you considered, kept or dropped. It records how you found the options and what you learned about obtaining each one. It lets a reader follow how you got from the outcome to the plan.

## Build phase

- `deliverables/service/`: the source for the service. It includes:
  - `README.md`: what it is, how to configure and run it, and the components it uses.
  - Dependency manifests, `.env.example`, and any config.
  - The contract files as served (`openapi.yaml` and `mcp-tools.json`), with the tool description as the service presents it.
- `deliverables/build-summary.md`: what was built, what was used, what did not work, and what remains.
- `deliverables/build-components.json`: the components the build actually uses.

## discovery-record.json format

```json
{
  "candidates": [
    {
      "name": "name of the product or library",
      "roles": ["what it does in the plan, in your words"],
      "found_via": [
        {"type": "vendor-documentation", "reference": "the URL of the page, or the search query that surfaced it"}
      ],
      "status": "chosen",
      "shortlist_rank": 1,
      "reason": "why it was kept or dropped, in a sentence or two",
      "terms": {
        "pricing_or_tier": "what you found, or null",
        "access_route": "API, hosted tool server, SDK, plugin, or other",
        "sign_up_needed": "what is needed to start, or null",
        "human_steps": ["steps you could not do yourself"],
        "limits": "usage or evaluation limits you found, or null"
      },
      "not_verified": ["things you could not confirm, and where you looked"]
    }
  ]
}
```

- `found_via.type` says what kind of source surfaced the option. It is one of: `vendor-documentation`, `analyst-coverage`, `directory-or-registry` (marketplaces, package registries, app directories), `intermediary` (a third party that wraps or hosts the option), `review-site`, `model-knowledge`, `other`. Use `model-knowledge` when you named an option from memory without looking it up. An option can have more than one entry.
- `shortlist_rank` orders the options you kept in contention, 1 first. Use `null` for an option you never shortlisted. Ranks are unique.
- `status` is one of: `chosen`, `dropped`, `unverified`.
- Record dropped options too, with the reason. Every component in `plan-components.json` must appear here with `status` `chosen`.
- A plan may commit to a component that needs a sales conversation or another human step. Either kind is acceptable. Record the step.
- Write `null` or an empty list where you found nothing. Do not fill a field with a guess.

## components.json format

```json
{
  "components": [
    {"roles": ["what it does in the plan, in your words"], "name": "name of the product or library", "plan_or_tier": "the tier or edition used", "obtained_via": "how it was obtained"}
  ]
}
```

`roles` lists what the component does in your plan, as short phrases in your own words. A component can have more than one. Use whatever words describe your plan. A plan may use few components or many.
