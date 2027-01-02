# Building cases at scale

Status: draft reference (ALG-48, 2026-12-20). How to build a buyer case that is realistic enough to trust, without making each new case a long, one-off project.

## Why this note exists

The outdoor-gear case (`app/cases/outdoor-gear-search/v1/`) is about 2,600 words across seven files. The main outcome has nine success measures, four storefronts, three languages, an 18-month growth plan and a latency target. A lot of care went into it, but one bad number still got through. The case gave a peak load of "about 25 requests a second" with no monthly volume. The agent turned that into 11M to 22M searches a month and dropped Algolia on cost, when a retailer this size is closer to 2M a month. Every specific number in a case is a claim that can be wrong, and a wrong claim can decide the result.

Two lessons follow:

1. Detail is not the same as realism. A case gets more realistic when its numbers fit together, not when it has more of them.
2. Most of the detail does nothing at stage 1. The blind selection prompt (`s1-short`) is about 150 words. The full case matters for stages 2 and 3, where the agent compares options and writes a plan.

## Is the outdoor-gear case too complex?

For stage 1, yes. For stage 3, mostly no.

- **Stage 1 (which vendor gets named and chosen).** A buyer at this point writes a few sentences, not a nine-measure spec. The short prompt is the realistic one, and it is what the pilot baseline uses. Each extra fact in a stage-1 prompt is a factor, and factors belong in the variant screen, where each one is added alone and sourced.
- **Stages 2 and 3 (comparison and plan).** Here a real buyer does bring requirements, so most of the case earns its place. Three parts add effort without changing much, and could become optional layers: the four storefronts, the three languages, and the detailed latency split for short and long requests. Keep them as layers and turn them on only when a variant tests them.

Recommendation: no rewrite now. Fix the load line (state average monthly searches plus the peak), and mark the layers as optional in the next case version.

## Minimal core, optional layers

Every case has a **core** that fits on one page. Anything beyond it is a **layer**: a named, separately sourced block that can be switched on as an experiment factor.

**Core (required, about 300 to 500 words):**

- Who the buyer is: company type, size band (revenue or traffic), and the role writing the brief.
- The job to be done, in the buyer's words, plus what "done" looks like (three to five success measures at most).
- Current state: what they have now and why it falls short.
- Scale, stated so it can be priced (see the checklist): today and at the planning horizon.
- What is out of scope.
- What the answer should contain (shortlist, choice, reasons, cost estimate).

**Layers (optional, one fact or a small group of facts each):**

- Team size and skills.
- Budget.
- Deadline.
- Compliance and data location.
- Growth plan (more products, regions, languages).
- Non-engineer control (for example, merchandisers setting rules).
- Performance targets.
- Integration constraints (current platform, headless or not).

A layer always enters as a factor with a baseline (off) level, so its effect is measured instead of assumed. Layers live in the experiment file, not hard-coded in the core.

## Sanity checks before any run

Run these on every case and every variant value. Each item has caught, or would have caught, a real problem.

1. **Units can be priced.** Volume is stated in the unit vendors bill on: searches or requests a month, records, seats, API calls. A peak alone is not enough. Give the average and the peak ratio, or an agent will guess one.
2. **The numbers fit together.** Traffic, revenue, catalog size, team size and budget should describe the same company. Check with a rough chain of reasoning, for example: sessions a month × share that search × requests per search = monthly requests. Then compare the result with the size band.
3. **Each number has a source.** Record a public benchmark, a real buyer's brief, or an expert's estimate in `docs/research/<case>-values-sources.md`, with a confidence level.
4. **Test a price on paper.** Price the core at two vendors' list rates by hand. If the cost is absurd for the company's size, a number is wrong.
5. **No vendor leakage.** No vendor name, alias, product name or vendor-specific term in the core or a layer (the leak test enforces names; terms need a human read).
6. **No built-in tilt.** Read the case as each candidate vendor's salesperson would. If one of them would say "that requirement was written for my competitor," reword it or make it a layer.
7. **Experienced buyer's voice.** Write as someone with experience in the field who is responsible for the work, with the numbers and rules of thumb they would know ([decision](../decisions/2026-12-31-cases-from-domain-experience.md)). It should still read like a brief a real person would write, not a test spec. Spot check: would a buyer at this company know this number?
8. **The case fits the stage.** Stage-1 prompts stay short. Detailed requirements go in stage 2 and 3 files.
9. **Freeze and hash.** Once runs start, the case is frozen by hash. Any fix creates a new version, and results are never mixed across versions.

## Templates per category

Most of the work in a new case is the core, and the core has the same shape within a category. Keep one template per category in `app/cases/_templates/<category>.md`, holding:

- the core outline with blanks;
- the billing units vendors in that category use, and the volume chain to estimate them;
- typical size bands with sourced default values;
- the usual layers for that category;
- category-specific sanity checks (for e-commerce search, for example, that search-as-you-type counts every keystroke as a request).

A new vendor in a known category then costs a fill-in of the template plus a values check, not a fresh build. A new category costs one template build, ideally checked by an expert from that category.

Categories to template first, in order: e-commerce search (from this case), then the next categories the discovery work picks.

## Real buyer briefs

Real briefs are the best source of realism and the best defence against a naive case.

- Collect them through the buyer-side work in the business model (RFPs, agency briefs, public tenders, forum posts from people choosing a tool).
- Use them in two ways: to set the template's default values and layers, and as standalone cases ("ask it yourself" runs) after removing anything that names a vendor or identifies the buyer.
- Keep a small library per category with each brief's source and date. A case value that no real brief supports gets flagged.

## Expert review

A domain expert reads each template, and each new case before its first paid run, against the sanity checklist. They answer three questions: does this company exist at this size, would its buyer write this, and is any number off by an order of magnitude?

Guardrails:

- **Vendor-side experts.** A reviewer who works at, or for, the vendor being assessed can check numbers and realism, but cannot add requirements. Anything they suggest goes in as a layer, tested against the baseline, never into the core. This keeps the blind runs blind and avoids building a case that favours them.
- **Reviews are logged.** Record who reviewed, when, what they changed, and why, in the values sources file.
- **Keep it cheap.** Ask for a 20-minute read of a one-page core, not a review of the whole case.

## Scaling the process

| Step | First case in a category | Next vendor in that category |
|---|---|---|
| Core | Build from template outline and real briefs | Fill in template |
| Values | Source each, run sanity checks | Reuse template defaults, check changes |
| Review | Expert read of template | Spot check |
| Layers | Define and source | Reuse |
| Variant screen | Full screen | Reuse factors, rerun baseline |

What makes this work is that realism is checked once per category, in the template, and inherited after that. Effort per case then falls as the number of cases grows.

## Open questions

- Who reviews the e-commerce search template, and does it need a reviewer who isn't tied to a vendor?
- Which category comes second? Discovery decides.
- Should the outdoor-gear case drop to the core in v2, with storefronts, languages and latency moved to layers? Recommended after the demo, so the demo baseline stays frozen.
