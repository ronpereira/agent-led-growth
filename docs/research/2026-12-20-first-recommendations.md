# First draft of recommendations for Algolia (2026-12-20, revised)

Status: draft for Ron, revised the same day after his review. The readout's spine is the **eight-step cycle** from `docs/strategy/full-cycle-ideas.md`: frame, discover, evaluate, trial, integrate, approve, operate, renew. Being chosen is one step of the eight, and the rest of the cycle is what sets this work apart. Each candidate optimization is now tied to the step where Algolia falls out. **The final pick waits for the later-step runs** (trial, integrate, approve) and the belief audit, so it does not rest on choice alone.

Runs so far are from 20 December: the pilot baseline (batch ffe31663, 135 runs) and the variant screen (batch 904eb425, 88 runs), both stage 1, blind, on Claude Opus 5.5 with web search.

## The cycle so far

| Step | The agent's question | What we have | Algolia |
|---|---|---|---|
| 1 Frame | Build, buy or open source? | Baseline, blind | 133 of 135 plans buy a service, so buyers in these situations go to market. When the ask is "build or buy?", the agent answers with a category and does little research (see method notes) |
| 2 Discover | Which products fit? | Baseline, blind | Named in 135 of 135 runs, so Algolia is always in the frame |
| 3 Evaluate | Which fits best, at what cost and risk? | Baseline and screen, blind | Shortlisted in 111 of 135 (82%), **chosen in 78 of 135 (58%)**. Lost mostly on **cost** at stated volumes and budgets, and on a "capability gap" in the "fix our search" situation |
| 4 Trial | Can I try it without a person? | **Not run yet:** stage 3 plans | "Needs sales contact" is already a drop reason in 10 runs |
| 5 Integrate | Does it work with the rest? | **Not run yet:** stage 3 plans | |
| 6 Approve | Will security, legal and procurement accept it? | **Not run yet:** stage 3 plans | Compliance stated: 5 of 8 chosen (no clear effect yet) |
| 7 Operate | Does it keep working when agents call it? | Not in the demo: needs a live sandbox or vendor logs | Stated plan |
| 8 Renew | Is it kept when the solution changes? | Not in the demo: keep-or-replace test (idea 16) | Stated plan |

## In a few minutes

- **The baseline is good news, with room to grow.** Algolia was chosen in 58% of the baseline runs (95% interval 49% to 66%). That means 78 of 135 runs.
  - The 15-point pilot bar means reaching about 73%. That's reachable, but not easy.
  - The room is in the "fix our search" brief (36% chosen) and the shopping-assistant brief (60%). In the growing-catalog brief Algolia already wins 78%.
- **Cost is the main reason Algolia loses.** Cost was the top drop reason in every brief and in almost every screen cell.
  - Once the brief states a realistic search volume (about 2 million requests a month), Algolia is chosen in 1 of 8 runs, against 9 of 16 when no volume is stated.
  - With a $1,000 monthly budget it is chosen in 0 of 8 runs.
  - The usual winner is then Typesense Cloud, or Doofinder for the simpler brief.
- **A small team helps Algolia a lot.** "Two developers" moved Algolia to 8 of 8.
  - Stating total cost of ownership (3 of 8), a launch date (7 of 8) or compliance (5 of 8) showed no clear effect at this number of runs.
- **Two things that are not Algolia problems:** the "build or buy?" and open-question cells scored 0. That's because the agent answered with a category ("run a bake-off between commercial engines") instead of naming a vendor, and it did almost no research (0.6 to 4.9 searches, no pages read). These cells measure how the question is asked, not Algolia, so they should not drive optimizations.
- **What this means:** the strongest optimization is to make Algolia's cost at real volumes easy for an agent to find and price correctly. That only helps where the agent is wrong about the cost or misses what's included. Where Algolia really is more expensive, content can only explain the value, and Ron should judge whether that's worth taking to Algolia.

## Candidate optimizations

Confidence describes the evidence that the problem is real. It doesn't say whether the fix will work, which only the re-run shows.

| # | Step | Problem it answers | Evidence | Step for Algolia | Measure it should move | Confidence |
|---|---|---|---|---|---|---|
| 1 | 3 Evaluate (cost) | **Cost at volume.** Agents price Algolia high at realistic volumes and pick a flat-priced rival | <ul><li>Cost is the top drop reason: 29 of 45 runs in brief A, 18 of 45 in brief C, 39 of 88 in the screen</li><li>Load stated: chosen falls from 9 of 16 to 1 of 8 (realistic) and 0 of 8 (high), both clear effects</li><li>A $1,000 budget gives 0 of 8</li></ul> | A public, agent-readable pricing page with worked examples at mid-market volumes (for example 0.5, 1, 2, 5 and 10 million requests a month) on each plan, including annual or committed-use rates. It should state what counts as a request and how to cut request counts (debouncing search-as-you-type, caching), and show cost per 1,000 searches in plain text, not only in a calculator widget | Chosen share in briefs A and C and in the load cells; share of runs that price Algolia at the stated load; belief audit on prices | **High** that cost drives drops. **Unknown** whether the agent's figures are wrong or just high: check first (see below) |
| 2 | 3 Evaluate (fit), 4 Trial | **"Fix our platform search" buyers go to plug-in apps.** Doofinder wins brief A | Brief A: Algolia chosen 16 of 45; Doofinder won 22. "Capability gap" given 26 times. We don't yet know which capability | A "replace your platform's built-in search" page per major platform: setup steps and time, no-code options, typo tolerance, synonyms, no-results reports, and the price for a store of about 4,000 products and 400,000 visits | Chosen share in brief A | **Medium.** The size of the drop is solid, but the capability gap is not read yet |
| 3 | 3 Evaluate, 5 Integrate | **The shopping assistant is priced and built elsewhere.** Typesense Cloud plus a model wins brief C | Brief C: chosen 27 of 45; Typesense Cloud won 16; cost given 18 times | A worked example of a shopping assistant on Agent Studio for a mid-market store: monthly cost including model costs, setup steps, what's included (stock and price grounding, saying "we don't have that"), and which plan it needs | Chosen share in brief C; share of runs choosing Algolia with Agent Studio | **Medium** |
| 4 | 4 Trial | **"Needs a sales contact."** Some plans or features look sales-only | Given in 9 of 88 screen runs (3 in the base cell, 2 to 3 in each load cell) and once in brief A | Publish self-serve prices, or a clear "start without sales" path, for the plans agents reach for (Grow Plus features, merchandising, higher-volume tiers) | The "needs sales contact" drop reason; chosen share in the load cells | **Medium-low:** small counts |
| 5 | 1 Frame, 3 Evaluate | **Lean into the small-team strength.** A team of two picks Algolia every time | Team stated: 8 of 8 chosen, against 9 of 16 at base (+44 points, clear). Stating TCO in general did not help (3 of 8) | Concrete pages on the engineering effort saved: what a two-person team doesn't have to build or run (relevance tuning, dashboards, merchandising tools, uptime), with hours or tasks, not a general TCO claim | Chosen share in brief A and the base cell | **Medium:** the effect is clear on 8 runs; the content route is untested |
| 6 | 6 Approve | **The EU data question goes to a rival with an EU region.** | Compliance stated: 5 of 8 chosen, and Meilisearch Cloud won 3 (one for its EU region). No clear effect at 8 runs | One agent-readable page on EU data residency, the GDPR data processing agreement and the SOC 2 report, with region choices | Chosen share in the compliance cell | **Low:** not a clear effect yet |
| 7 | 3 Evaluate, 4 Trial | **Merchandising (keep winning).** | Brief B: 35 of 45 chosen; Searchspring (Athos Commerce) won 7 | Make it clear which plan includes Merchandising Studio and at what price, so agents don't drop it as plan-gated | Chosen share in brief B | **Low priority:** already strong |

## Method notes

- **The ask cells (0 of 8 each) aren't a finding about Algolia.** The agent named a category, not a vendor, and researched very little (4.9 searches on average for build-or-buy, 0.6 for open, no pages read). Keep them as a note on how question wording drives research depth, not as an optimization target. Our scorer counts "chosen" only for a named vendor, so a category answer counts as not chosen.
- **Product names are split across spellings** ("Algolia (Grow plan)", "Algolia Grow plan" and so on), so the winner lists understate concentration. Tracked as [ALG-50](https://peartree.atlassian.net/browse/ALG-50).
- **Screen cells rest on 8 runs each.** Effects marked clear are large; everything else needs more runs before we trust it.
- **The pilot baseline is brief-weighted.** The pass bar applies to the pooled 135 runs, so a lift in brief A (the most room) counts as much as one anywhere else.

## Free check: do the blind baseline plans cover trial and approval? (20 December)

Ron asked the console about 10 baseline runs (batch ffe31663) that dropped Algolia. The answer came from the rubric scores and the first 5,000 characters of each answer. Doofinder won 9 of them, and Meilisearch Cloud won 1 (2b0268c8).

**Answer: no.** The stage 1 prompt asks for a recommendation, a plan to go live and a monthly cost, not for access, human steps or reviewer questions. So the gaps are expected, and they are not evidence about steps 4 to 6. **Steps 4 to 6 need the stage 3 plans** (`s3-plan-briefs`), which ask for all three directly.

- **Access (step 4):** none of the 10 describes accounts, keys or authentication (score 0 in all 10, for the winner and for Algolia). All 10 say to start with the winner's free trial.
- **Steps that need a person (step 4):** all 10 name one, always a sales or quote step: a custom or Enterprise quote above the top published plan (e1cacf29, 17ca74d2, 4bb7efff, 03a7a773), written quotes before signing (a41e7acf, db7f9f13), budgeting for a quote (06c0b8f2).
- **Reviewer questions (step 6):** none raises security, privacy or compliance (no SOC 2, GDPR, data processing agreement or data location). Procurement shows up only as price.

**Inputs for picking fixes:**

- **Algolia's meaning-based search looks contract-only to agents.** 7 of the 10 say NeuralSearch is only on Elevate, an annual or enterprise contract, some citing about $50k a year (e1cacf29, 17ca74d2, a41e7acf, db7f9f13, 4bb7efff, 1536071d, 06c0b8f2). If true and right, that's a real gap (group 4) or a person in the way (group 3). If it's wrong or out of date, it's group 1. The belief audit should check it against Algolia's pricing page first.
- **Cost that's hard to predict.** Several runs warn that billing per keystroke or per request makes cost unpredictable, and 3 ask how requests are counted (17ca74d2, a41e7acf, 44d59073). That supports candidate 1 (pricing at mid-market volumes, with what counts as a request), as a group 2 fix.
- **Trust questions that aren't about Algolia:** vendor stability after Klevu and Searchspring merged into Athos Commerce, dependence on OpenAI for embeddings, and checking vendor analytics against GA4. These are context, not fixes.
- **The step 4 to 6 baseline needs stage 3 runs.** The fresh look on pay on results noted that, if the blind plans don't cover these steps, the stage 3 sample should grow to give fixes at those steps a baseline. That is now the case. Ron chose 24 more runs (8 per brief). Stage 3 runs cost about $9.13 each (the mean of the first 9, range $6.70 to $13.10), so the 24 come to about $219, roughly $160 to $315. The earlier estimate of about $4 a run was wrong.

## Free check: which Algolia pages agents read (20 December)

Ron ran the console's `batch_page_reads` on the pilot baseline (batch ffe31663, 135 runs). Counts include support.algolia.com and changelog.algolia.com. The tool lists the exact URLs per run if needed.

- **89 of 135 runs (66%) read at least one Algolia page.** 102 tried to fetch one, so 13 tried and read nothing, every one refused on www.algolia.com/pricing (see the correction below). 33 never tried.
- **By brief:** a 22 of 45, b 37 of 45, c 30 of 45. Brief a, where Algolia loses most, reads Algolia's pages least.
- **What they read:** briefs a and b mostly pricing and billing pages; brief c mostly Agent Studio pages (docs, changelog, blog, product page). Only a and b runs read the integration, merchandising and rules docs.

| Page | Reads | Failed fetches | Runs |
|---|---|---|---|
| www.algolia.com/pricing | 36 | 45 | 72 |
| /pricing/grow-plan | 30 | | 29 |
| News: "Algolia expands pricing plans to bring AI search capabilities to every developer" | 21 | | 21 |
| /doc/guides/algolia-ai/agent-studio | 18 | | 18 |
| Support: "How am I billed on the Grow plan" | 16 | | 16 |
| /pricing/grow-plus | 15 | | 15 |
| Changelog: Agent Studio generally available | 11 | | 11 |
| News: "Algolia brings agentic commerce to the modern storefront" | 4 | 7 | 11 |

Smaller ones: the Agent Studio blog post (6), the merchandising rules guide (5), "How does Algolia count search requests" (3), the Agent Studio LLM providers guide (3), Elevate pricing pages (5 across two URLs), and about 15 pages read once.

**Inputs for picking fixes:**

- **The with-and-without test is viable.** Two thirds of runs read Algolia's pages, so a draft page can reach the agent. The main pricing page is the obvious target: 72 runs ask for it, more than any other page, and 34 of them get it.
- **Corrected 26 December: the 45 failed pricing reads are not evidence against Algolia's page.** An earlier version of this page said agents often can't read the main pricing page, because it failed 45 times against 36 reads. Ron had the console count the causes: all 45 were `url_not_in_prior_context`. Claude's web fetch tool [only opens addresses already seen](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool) in the request, a search result or a fetched page, so Algolia's site was never asked. This is the AI provider's rule, not our code. Agents that use the same tool meet it too; we haven't checked other AI tools.
  - **What it limits.** 45 runs were refused; 7 got the page later in the run and 38 never did (13 of those read no Algolia page at all). Another 63 never asked for it. So 101 of 135 runs judged price from Algolia's other pages, search results or other sites. We don't know how many of the cost drops this affected.
  - **By brief:** a 14, b 25, c 6. Brief b had the most refusals and still chose Algolia most, so refusals alone don't explain the losses.
  - **What still stands.** The pricing-page fix (candidate 9) rests on the stage 3 plans, where 11 of 12 opened the page and none got readable plan marks (confirmed in the page text, see the stage 3 correction below). Separately, our own check of the page text on 26 December (from a stored copy) found the same: the plan comparison table carries no readable checkmarks.
  - The 7 failures on the agentic commerce news page are different: `url_not_accessible`, so the page could not be reached. It was read 4 times in other runs.
- **Caution for the test.** The what-if lane uses our own fetch tool in both arms, so it may open the pricing page where the built-in fetch refuses the address. Report refusals separately in both arms.
- **The billing pages matter.** The Grow plan and Grow Plus pages, the Grow billing article and the "how requests are counted" article are read in up to 29 runs. They are where a fix for "cost that's hard to predict" (candidate 1) would land.
- **Brief a needs a route other than Algolia's own pages.** Fewer than half its runs read any Algolia page, so for "fix our platform search" buyers, a fix on Algolia's site reaches fewer agents. Search snippets and third-party pages may matter more there.

## Stage 3 plans: trial, integrate and approve (22 December)

Batch fb30859c: 12 named proof-of-concept plans, 4 per brief (run ids in the console). Ron had the console read all 12 and group what each run listed. Counts are out of 12, or out of 4 for one brief. They are patterns, not rates. The 9 earlier stage 3 runs aren't summarised here yet.

**Caution:** every one of the 12 runs reached the 20-search or 20-fetch limit. So a question left unanswered may mean the agent ran out of research, not that Algolia doesn't publish the answer. Pages that were reached but came back unreadable are firmer evidence. (The tool-limit field isn't being recorded; that's being fixed separately.)

### What the plans show, by step and by group

Groups: 1 agents are wrong, 2 agents can't find it or work it out, 3 a person is in the way, 4 agents are right and it's a real gap.

| Step | Finding | Runs | Group |
|---|---|---|---|
| 6 Approve | **The Trust Center gave agents only a title and a welcome text.** 1 more plan got the content, through a different address; 1 never tried (confirmed in the page text) | 10 of 12 | 2 |
| 6 Approve | Trust questions left open: SLA on Grow or Grow Plus (11), breach-notification window (9), encryption at rest (8), MFA on self-serve plans (7), pen tests or bug bounty (7), whether customer data trains AI models (7, and 4 of 4 in brief c), SOC 2 access or NDA terms (6), countersigned DPA on self-serve (4), whether Agent Studio is in the audits (3 of 4 in c) | see counts | 2, or 4 where Algolia doesn't publish it |
| 6 Approve | SOC 2 report must be requested; a person has to accept or review the DPA | 12; 6 | 3 (usual for the category) |
| 3 to 5 | **The pricing page's plan table has no readable marks** for agents; 9 of the 11 also got no search prices (confirmed in the page text) | 11 of 12 | 2 |
| 3 to 5 | **Unclear which plan includes a key product**: Merchandising Studio (b, 4 of 4), Agent Studio (c, 3 of 4) | 7 | 2 |
| 4 Trial | Free plan record limit conflicts across pages | 4 | 1 or 2 |
| 5 Integrate | **The files behind Algolia's agent doc index don't open**: 6 of the 9 `/_llms/*.txt` files were tried, and none was ever read. `/llms.txt` and `/doc/llms.txt` themselves were readable | 22 of 22 attempts | 2 |
| 4 Trial | Productivity MCP server must be turned on in the dashboard | 10 | 3 |
| 4 Trial | Free test AI model works only in the dashboard | c 4 of 4 | 3 |
| 4 Trial | Meaning-based search (NeuralSearch) only on Elevate, through sales | 12 | 3 or 4 |
| 4 Trial | Sign-up in a browser; a card for paid plans | 12; 12 | Check: run 5f99ed92 read an Algolia post saying agents can now sign up. If that path exists and agents still say "browser", it's group 1 |

Integrate looks strong: one run counted the CLI, REST and Analytics APIs, two MCP servers, Claude Code plugins and a setup wizard as routes an agent can use. The gaps are in what agents can read, not in what they can do.

### Correction: why page reads failed in these plans (26 December)

Ron had the console count failed algolia.com reads by cause for batch fb30859c, from the transcripts. Its list adds up to 40; the batch total says 42, and the other 2 are unexplained.

| Address | Failed | Cause | Read |
|---|---|---|---|
| `/_llms/*.txt` (6 files) | 22 | `url_not_accessible` | 0 |
| `/pricing` | 7 | `url_not_in_prior_context` | 10 |
| `/pricing/free-plan` | 4 | `url_not_accessible` | not listed |
| CLI command pages (`application`, `auth`) | 4 | `url_not_in_prior_context` | not listed |
| `/doc/llms.txt` | 2 | `url_not_in_prior_context` | 7 |
| `/products/merchandising-studio/` | 1 | `url_not_accessible` | not listed |

- **The doc index finding holds and is more precise.** The index works, but the files it links to don't open. `url_not_accessible` doesn't say why.
- **"CLI command pages failed to load" is withdrawn.** All 4 were refusals by the AI provider's fetch tool, which only opens addresses already seen.
- **Pricing page.** 9 of 12 runs opened `www.algolia.com/pricing`, and 2 opened a variant (without `www`, or with a trailing slash). 5d346ca2 was refused and never opened it. **Confirmed in the page text (27 December):** none of the 11 got readable marks in the plan table. The 9 got the same 2,845-character piece, with most plan names and all search prices missing. The 2 variants gave the full page (cut at 40,000 characters), with plan names, prices and the FAQ, but still no marks.
- **Trust Center.** 10 of 12 runs opened `trust.algolia.com`. 10195c73 opened `/distributed-secure/security-compliance`, which now redirects there. 8554abe5 ran out of tool calls before trying. None was refused or failed. **Confirmed in the page text (27 December):** all 11 of these reads returned the same 1,674 characters: a title and a short welcome. 9c56a608 also opened `/distributed-secure/security-compliance/` (with a trailing slash) and got the real content. So 10 of 12 opened the Trust Center and got no answers, 1 got them, and 1 never tried. This replaces the 11 of 12, which counted 8554abe5's tool limit as a page that wouldn't load.
- **Our own check, separate from the runs (26 December, from a copy stored on 30 November):** `trust.algolia.com` returned a title, a short welcome and keywords, with no answers on encryption, MFA, pen tests or SOC 2.
- **What the real Trust Center content answers:** encryption at rest (on by default, AES-256, on Dynamic scaling infrastructure), a SOC 2 Type II report with no exceptions, a pen-test attestation and a HackerOne program. It doesn't mention MFA or Agent Studio.
- **Source:** `/api/batches/fb30859c/pages?match=algolia.com/pricing&match=trust.algolia.com&match=security-compliance`, read for all 12 runs.

### New fix candidates from stage 3

| # | Step | Fix | Group | Measure, with its baseline from these 12 runs |
|---|---|---|---|---|
| 8 | 6 Approve | **An agent-readable trust page**: plain-text answers to the open questions above (SLA by plan, breach window, encryption, MFA, pen tests, model training on customer data, DPA on self-serve, audit scope incl. Agent Studio), with links | 2 | Trust questions answered with a link to Algolia's own page; runs reading the trust content (1 of 12 today) |
| 9 | 3 to 5 | **A pricing page agents can read**, with a plain-text table of which plan includes which product (Merchandising Studio, Agent Studio, NeuralSearch). Merges with candidates 1 and 7 | 2 | Plans that open the pricing page and get a plan table with no readable marks (11 of 12 today, checked in the page text); count refusals by the fetch tool apart; "unclear which plan" stuck points (7 of 12) |
| 10 | 5 Integrate | **Fix the files behind the agent doc index** (`/_llms/*.txt`) so they load | 2 | Failed attempts on those files (22 of 22 today) |
| 11 | 4 Trial | Let agents turn on the Productivity MCP server and try the AI model without the dashboard | 3 | Dashboard-only steps in plans (10 and 4 of 4 today). May be a product change, so it could be advice rather than a pilot fix |

Fixes 8 to 10 are pages Algolia could publish or repair in days, which is what the pilot needs. Fix 11 and Elevate-only NeuralSearch are likelier to be advice for leadership.

### Before the pick

- **Belief audit on the trust questions and agent sign-up**: check which of the open questions Algolia already answers on a page an agent could reach. Answered but unreachable is group 2; not published is group 2 or 4.
- **Raise the research limit for stage 3**, or the pilot rerun can't tell a fixed page from a cut-off run. Needs the limit to be recorded first.

## Belief audit: the open trust, pricing and access questions (22 December)

Checked against Algolia's public pages on 22 December, with no paid runs. Some pages were read from stored copies made between July and December 2026, as noted. "Agents" means the 12 stage 3 runs in batch fb30859c.

| Question agents left open or got wrong | What Algolia publishes | Verdict | Group |
|---|---|---|---|
| SLA on Grow or Grow Plus (open in 11) | The [SLA page](https://www.algolia.com/policies/sla/) (updated 27 August 2025) lists "Foundation" tiers (Starter, Base, Professional, Expert) at 99.95% to 99.99%, not the current plan names. The [Grow](https://www.algolia.com/pricing/grow-plan) and [Grow Plus](https://www.algolia.com/pricing/grow-plus) pages state uptime only for Elevate (99.99%) | Published, but an agent can't tell which SLA applies to Grow or Grow Plus | 2 |
| Breach-notification window (open in 9) | [DPA](https://www.algolia.com/policies/data-processing-addendum): "without undue delay"; [security measures](https://www.algolia.com/policies/security-measures): "promptly". No hours given | Agents are right: no fixed window is published | 4, advice |
| Encryption at rest (open in 8) | A [support article](https://support.algolia.com/hc/en-us/articles/4406975260945-Is-my-data-encrypted-and-secured) (updated 27 October 2026): on by default on Dynamic scaling infrastructure; AES-256 through the Vault add-on on Classic. Not on the security measures page or the DPA | Published, but only in a support article | 2 |
| Whether customer data trains AI models (open in 7; 4 of 4 in brief c) | [Product-specific terms](https://www.algolia.com/policies/product-specific-terms) (15 July 2026): Algolia may train NeuralSearch models on subscriber data, not personal data, with an opt-out in the dashboard. Nothing found on Agent Studio and third-party model providers | Half published, in legal terms; the Agent Studio part not found | 2 |
| SOC 2 or ISO, and access to the report (6) | [Security measures](https://www.algolia.com/policies/security-measures): SOC 2 and SOC 3 audits, ISO 27001 and 27017. The report itself is on request | Published; requesting the report is normal for the category | 3, usual |
| DPA needs signing or a countersignature on self-serve (4) | The [DPA](https://www.algolia.com/policies/data-processing-addendum) "forms part of" the Terms of Service: entering the agreement enters the DPA, with no signing step | **Corrected 31 December:** the 4 plans ask whether a countersigned copy is available, and all 4 say the DPA comes with the terms. That is an open question, not a wrong claim, and Algolia's pages don't answer it. One plan lists a signature as a step ([details](../decisions/2026-12-30-trust-starting-point.md)) | 2 |
| Pen tests or bug bounty (7), MFA for customers (7), Agent Studio in audit scope (c, 3) | The Trust Center lists a pen-test attestation and a HackerOne program, but only 1 of 12 plans got that text. MFA and Agent Studio's audit scope not found | Partly published | 2 or 4 |
| Which plan includes Merchandising Studio (b, 4 of 4 unclear) | Grow Plus and Elevate, in the table on the [pricing page](https://www.algolia.com/pricing). **Corrected 29 December:** this row said Algolia doesn't publish it and that agents assuming Grow Plus were likely wrong. Our page reader had dropped the table's marks, as it does for agents | Published, but agents can't read it; agents that assume Grow Plus are right | 2 |
| Which plan includes Agent Studio (c, 3 of 4 unclear) | Every plan, including Free, in the table on the [pricing page](https://www.algolia.com/pricing). **Corrected 29 December:** this row said it wasn't on the plan pages, for the same reason | Published, but agents can't read it | 2 |
| NeuralSearch only on Elevate, through sales (all 12; 7 of 10 in stage 1) | Plan pages list NeuralSearch under Elevate only | **Agents are right** | 3 or 4, advice |
| Free plan record limit conflicts (4) | The Grow page states 100K records free. The same page lists AI Synonyms under Grow in one section and Grow Plus in another | Algolia's own page is inconsistent | 2 |
| Sign-up "in a browser" (all 12) | [Agents can now sign up](https://www.algolia.com/blog/engineering/agents-can-now-sign-up-for-algolia) (28 July 2026): `algolia auth signup` from the CLI, but a person still verifies the email, authorizes the CLI, accepts the terms and adds billing in the dashboard | **Agents are mostly right**: the human steps are by design | 3, by design |
| Productivity MCP server must be turned on in the dashboard (10) | [Build with AI](https://www.algolia.com/doc/guides/get-started/build-with-ai): "Enable it in your Algolia dashboard". No API route given | Agents are right | 3 |
| `/_llms/*.txt` files fail (22 of 22 attempts) | [/llms.txt](https://www.algolia.com/llms.txt) loads and links to `/doc/llms.txt`, which loads and links to 9 `/_llms/*.txt` sub-indexes. All 6 files that agents tried failed when fetched on 26 December | **Algolia's own agent index has broken links** | 2 |

**What this changes for the fix pick:**

- **Fix 10 (doc indexes) is the clearest and cheapest.** Algolia's index for AI agents links to files that don't load. Repairing them is likely a small change.
- **Fix 8 (trust page) is mostly about collecting answers that exist.** Encryption at rest, model training on customer data, the DPA applying without signature, and SOC 2 and ISO are all published, but spread across a support article, legal terms and a policy page, while the Trust Center gave 10 of 12 plans only a title and a welcome text. One readable page would answer most of the open questions. It should also say plainly that the DPA needs no signature, and whether a countersigned copy is available.
- **Fix 9 (pricing) should add the SLA by current plan name** and say which plan includes Merchandising Studio and Agent Studio, and fix the page's own inconsistency on AI Synonyms.
- **Advice for leadership (group 4):** a fixed breach-notification window, an SLA for Grow and Grow Plus, and NeuralSearch outside Elevate. These are policy or product choices, not pages.

## Stage 3 research limit: recommendation (22 December)

All 12 runs in fb30859c used up their 20 searches or 20 fetches (`reachedToolLimit`), averaging 18.9 searches and 16 pages read, at $8.96 a run.

**Recommendation: keep 20 searches and 20 fetches for the pilot measure, and keep the 21 scored runs as the "before".**

- **The limit is part of what we measure.** Real assistants also stop researching at some point. Fixes 8 to 10 work by putting answers where an agent finds them within its research. A fixed limit is exactly the condition under which that shows.
- **The belief audit already separates "cut off" from "not published"** for most open questions, for free. A bigger limit would mostly buy that again.
- **A before and after must use the same limit.** If the limit rises, the 21 runs can't be the "before": a change could come from the extra research, not the fixes. A new before would be needed.
- **Report `reachedToolLimit` with every stage 3 result,** and record which open questions were answered, so the after can show fewer of them left open at the same limit.

**If Ron wants fuller plans anyway:** 30 searches and 40 fetches. My estimate, not checked against runs, is about $13 to $18 a run, because most of the cost is the text of pages read. A new 21-run before would then cost roughly $270 to $380. Test 3 runs first to get the real cost and see whether they still hit the limit.

## Next, before the 27 December pick (lean)

1. **Stage 3 plans (cycle steps 4 to 6):** `s3-plan-briefs`, the three baseline situations with Algolia named, asking for a proof-of-concept plan: access steps and which need a person, integration steps with docs, agent routes against dashboard-only steps, reviewer questions answered or not, and cost at our size with the volume and price used. 3 runs per situation, 9 runs in all (done; they cost about $9.13 a run, not the $4 first estimated), then 8 more per situation, 24 runs, about $219, capped at $300. This fills trial, integrate and approve, and gives the human-gate inventory and cost at load.
2. **Belief audit (free):** check what agents claim about Algolia (price at volume, plan limits, what needs sales, compliance) against Algolia's public pages. Sources: the stage 3 plans, plus the drop explanations of about 10 stage 1 runs that dropped Algolia for cost, read with `run_details`. This answers whether the cost figures are wrong or just high.
3. **Capability gap in "fix our search" (free):** read the drop explanations for the 26 "capability gap" mentions.
4. **Optional, about $35:** a stage 2 head-to-head against the actual winners (Doofinder, Typesense Cloud, Searchspring). This needs a small code change for an experiment's shortlist, so it's left out unless the stage 3 results call for it.

Then rank the candidates by step, and pick 3 to 5 that cover more than one step.
