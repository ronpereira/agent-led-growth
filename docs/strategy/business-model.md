# Business model and go-to-market (draft)

Status: draft for Ron's review. First version 2026-12-18; revised 2026-12-19 after Ron's feedback across PRs 11, 12 and 13, and 2026-12-20 for his pay-on-results decisions (PR 24). Jira: ALG-27 (related: ALG-5 ideal customer, ALG-17 full-cycle ideas, ALG-40 defensibility). Ron's decisions on PR 13 (2026-12-19, recorded in [docs/decisions/2026-12-19-north-star-and-product.md](../decisions/2026-12-19-north-star-and-product.md)) are marked below; everything else is open. Builds on the [thesis](thesis.md), the [MVP plan](mvp-plan.md), the [full-cycle ideas](full-cycle-ideas.md), the [competitor read](../research/agent-selection-vendors.md) and the defensibility draft (PR 13), revised the same day. This doc follows its framing: the product (its section 1), surfaces (section 3), the buyer side (section 5), risks (section 6) and the north star measure (section 7).

## What changed in this revision

1. **The product is the optimizations, not the assessment.** Measurement is how we choose what to build and how we prove it worked. Value comes when the vendor puts our recommendations and artifacts to use and agents choose, plan and build with them more often.
2. **Every major AI surface, not just Claude.** Buyers and agents arrive through ChatGPT, Codex, Gemini, Copilot, Claude and others. Covering all of them is something no vendor will do for itself, and it is part of the moat.
3. **The buyer lens.** Buying teams and their agencies already run RFPs and solution plans through AI. Here they are a source of real briefs and a channel, not paying customers.
4. **The first risk is that there is no problem.** So go-to-market starts with customer discovery, and the business has to prove that fixes move the needle.

## In one paragraph

We sell **optimizations**: changes a SaaS vendor makes, and artifacts our system builds for the vendor to publish, that improve how AI tools and coding agents find, choose, build with and trust its product on every major AI surface. A blind measurement across those surfaces comes first: it picks the optimizations worth making, and a rerun after they go live proves what moved. We start as a productized service sold to SaaS leadership, with the engine doing most of the work. As the engine learns which optimizations work on which surface, more of the service turns into software. Before we sell, we test whether the problem is real by talking to customers.

## The product: optimizations

| Kind | What it is | Who does the work | Examples |
|---|---|---|---|
| **Recommendations** | Changes only the vendor can make. | The vendor implements; we specify it and measure the result. | Publish prices at stated loads; remove the sales gate on a trial; change a plan limit; list in a marketplace; fix a wrong claim at its source. |
| **Optimizations** | Artifacts our system builds, shaped to how each surface reads and reacts. | We build; the vendor reviews and publishes. | Agent-facing evaluation pages (when to choose us, cost at three loads, honest comparisons); a machine-readable trust pack; reference architectures; starter code repositories and proof-of-concept templates; skills, plugins and MCP server listings; quickstarts that run when pasted. |
| **Optimizations built in place** (optional, with access) | The same artifacts, built inside the vendor's environment. | We work in their docs or code repositories, through pull requests they approve. | Pull requests to the docs site; a reference repository in their GitHub organization; a sandbox seeded with demo data. |

Measurement is what makes these worth paying for. Before a change ships, the what-if lab tests it as a simulated result. After it ships, a blind rerun shows whether it moved the vendor at a step of the cycle and on which surfaces. An optimization without that proof is just advice, and there is plenty of advice for free.

The thesis non-goal "not building solutions for customers" still holds. We build the vendor's agent-facing assets, never the buyer's solution, and the vendor decides what to publish.

## Every surface, not one

Agents and buyers reach a vendor through many surfaces, and each one finds and weighs products differently.

| Who is asking | Where | What it reads |
|---|---|---|
| Business lead or buying team planning a solution | ChatGPT, Gemini, Claude, Microsoft Copilot, Perplexity | Web search, its own model memory, connectors |
| Architect or agency writing a plan or answering an RFP | The same assistants, often with the client's documents | Documents, web, its own memory |
| Developer or coding agent building it | Codex, Claude Code, GitHub Copilot, Cursor, Gemini's coding tools | Docs, package registries, MCP servers, skills, code examples |
| Enterprise agent builders | Agent platforms in the big suites and clouds | Connector catalogs, marketplaces |
| Later: the buyer's own agent | Any of the above | Whatever the vendor publishes for agents to read |

Why this matters for the business:

- **No single vendor will cover it.** Measuring blind across five or more surfaces and several models, rerunning after every model release, and building artifacts shaped to each surface is a standing operation. A product or marketing team might spot-check one assistant. It will not keep a cross-surface panel running.
- **Optimizations are per surface.** A change that moves Codex may do nothing in ChatGPT. Learning which artifact shape works on which surface is the core of the fix library in PR 13, and it gets better with every customer.
- **Independence is a selling point.** Each model provider can only show its own surface. We show all of them, blind.

The engine has one lane today (a Claude chat assistant). Ron set the order (2026-12-19): coding agents next, then the further lanes named in PR 13. The cross-surface view is the promise, so the demo should say which surfaces come next.

## The buyer lens

The demo opens by saying that the AI agent is now part of the buying team. The business model takes that literally in three ways (detail in PR 13, section 5):

1. **Real briefs.** Buying teams, and the agencies and systems integrators who write their plans, already run RFPs and discovery documents through AI. Their real wording makes our measurement credible ("is this what my buyers actually ask?") and is part of the core flywheel. We collect it through a free brief builder and a second opinion across surfaces, with names and figures removed. Buyers pay nothing; they are a source of briefs, not a customer.
2. **Channel.** Agencies and integrators hold many clients' buying tasks and know many vendors. They are a route to vendors, and possibly resellers of optimizations.
3. **"Replace the RFP" (a later bet).** One idea from discovery: vendors' sandboxes arranged in advance, agents build each candidate against the buyer's brief, and the buyer picks without a sales call. It is the strongest two-sided pull heard so far, but it crosses the non-goal "not building solutions for customers" and raises neutrality issues (vendors pay us, buyers must trust us). PR 13 asks Ron whether to keep it as a later bet. The safe step now is to measure, per vendor and surface, whether an agent can get from a real brief to a working prototype without a person.

## Who the customer is

Hypothesis for ALG-5, to be tested in discovery.

| | Hypothesis |
|---|---|
| **Company** | B2B SaaS, roughly $20M to $500M in annual revenue, sold to enterprises, whose product is one part of larger solutions (it has APIs and integrates with other systems). |
| **Categories first** | Business SaaS where agents already plan or build: search and commerce, customer data, communications, workflow, analytics. Whether to go deep in one or two categories is open (see decisions). Not developer tools at first: Armature, Amplifying and Scope already sell there. |
| **Trigger** | A deal lost to "build it in-house", a competitor shipping an MCP server or marketplace listing, a board question about AI, a model release that changed how the product is described. |
| **Sponsor** | The CEO (per the thesis). |
| **Budget holder** | Probably the CMO, Chief Product Officer or Chief Strategy Officer. Untested. |
| **Who acts** | Product, docs, developer relations, partnerships, pricing and security: the owners of the recommendations and the publishers of the optimizations. |

## Offers and packaging

| Offer | What the vendor gets | Its job |
|---|---|---|
| **Agent standing snapshot** (free) | One page from cheap blind runs on one or two surfaces: how often the vendor was chosen, what won instead, the top reason it lost. | Opens a conversation. It is also our main discovery tool. |
| **Baseline readout** | The funnel across surfaces, the three dimensions by owner, and a ranked list of optimizations with the expected lift and the surface each targets. One of them is built and tested in the what-if lab. | Diagnosis, and proof that we can build something that works. |
| **Optimization sprint** (about 90 days) | About five optimizations built and tested before they ship, recommendations specified for the owners, optional work in place, and reruns at 30, 60 and 90 days on every surface. | The first real sale. It is paid for by what ships and what moves. |
| **Optimization program Plus** (annual, Ron's idea 2026-12-20) | Everything in the program, plus custom brief panels: briefs and variants shaped with the vendor's input (its buyer segments, real loads and stacks, anonymized RFPs or lost-deal descriptions), reported apart from the standard baseline. | Lets the vendor measure the buyers it cares about most. It also brings in real buyer wording. |
| **Optimization program** (monthly) | 2 to 3 new fixes each quarter; every published fix tested weekly on Claude and monthly on other assistants, and refreshed when a model release weakens it; a quarterly review for leadership; and later a leadership view they can question themselves (Ron, 2026-12-29). | Recurring revenue: agents and models keep changing, so the optimizations have to as well. |

What used to be the "detailed assessment" is now the optimization sprint. The assessment work is still in it, but the vendor pays for what gets built and shipped.

## Pay-on-results pilot (Ron's idea, 2026-12-19)

**The offer:** the system drafts fixes, Ron reviews them and presents them with the baseline, the vendor publishes them, we rerun the same tests over 4 weeks, and the vendor pays only if a fix proves itself. Since 2026-12-20 (Ron's option C in the [fresh look](pay-on-results-fresh-look.md)), each fix is judged at its own step of the cycle, against a measure, baseline and target written down before it goes live. One proven fix is a pass, for now; Ron will validate this with Algolia. How often the vendor is chosen is reported weekly but isn't part of the pass. The one-page version to hand a vendor, with Algolia as the example, is in [pilot-offer.md](pilot-offer.md).

**How it fits the ladder.** It sits between the readout and the program, and for the first customers it replaces the paid sprint:

snapshot (free) → baseline readout (free) → **pilot (pay on results)** → optimization program

A pass turns straight into recurring revenue: the vendor agrees on a handshake, up front, to sign up for the program at $6,000 a month if the pilot passes (Ron, 2026-12-19). The program is monthly, and the vendor can cancel with 30 days' notice ([decision](../decisions/2026-12-28-program-contract-terms.md)). What counts as a pass is written down and confirmed by email before they publish. The fixed-price sprint stays available for vendors who would rather pay a known amount, or who want more than 3 to 5 optimizations.

**Why it fits.**
- It sells the outcome, which is what Ron said the product is, and each pass is a proven lift, which is the north star.
- It tests the second-biggest risk (fixes don't move the needle) with real vendors in weeks, at a cost of a few hundred dollars in runs per pilot.
- It is the easiest "yes" for a leadership team that is not yet sure the problem is real, so it helps with the first risk too.
- It meets the condition Ron set for building after the demo: build only if Algolia will pay for something.

**Where it strains.**
- **Cash arrives late and isn't certain.** Ron's time on a failed pilot is unpaid. Keep it to the first 3 to 5 vendors and to optimizations that already showed a simulated lift.
- **Only live-search surfaces can move in 4 weeks.** Model memory and coding-agent package choices change on model releases, not weeks. The pilot result covers only part of the surface map, and the program covers the rest.
- **It depends on the vendor's publishing speed.** The clock starts on the day they publish, and the pilot lapses if nothing ships in 2 weeks.
- **Measurement has to be fixed in advance:** for each fix, its step, measure, baseline, target and runs per side; pinned models; and run logs open to the vendor. Without these, there will be disputes. Steps 4 to 6 need their own baseline from named plans (the fresh look's free check on the 135 blind plans comes first).
- **Easy targets.** Fix-by-fix passes could be gamed by picking trivial targets. Fixes come only from evidenced drop reasons, and the targets are written down before publishing. The fresh look also suggests keeping at least one fix at step 3.
- **A handshake can be walked back.** Ron accepts that risk (2026-12-19). The written, confirmed definition of a pass is what makes the handshake hard to dispute, and it avoids a procurement process before any value is shown.
- **Anchoring on the first effect** (Ron's concern, 2026-12-20). A pass judged on one or two fixes after 4 weeks undersells the value that builds up as fixes accumulate and are kept alive through model releases. See the next section.
- **It does not scale as the default.** After the first pilots, use their results to price the program and the sprint. Keep a results-based component (a bonus per proven lift) instead of free work.

## Showing and pricing the value that builds up over time

The pilot proves the method on one fix; the program is where most of the value is. That accumulated value has to be visible, or renewals will be judged on the first effect alone.

**How it's shown: the standing ledger.** Each vendor gets one running record:

| What it shows | Why it matters |
|---|---|
| Every published fix, with its step, its target and its result every week since launch | Shows lifts that hold, and catches the ones that fade |
| Lifts that held or faded after each model release, and what was refreshed | Shows the main reason to keep paying: models keep changing |
| The whole cycle against the first baseline: steps improved, proven lifts to date | The cumulative picture leadership sees each quarter |
| How often the vendor is chosen, as a trend against the first baseline, with competitors | Shows the effect on choice that individual fixes can't show alone |

The ledger is the same data as the fix library and the proven-lifts north star (PR 13), seen from one vendor's side.

**How it's priced.**

- **The program price pays for keeping and adding to the ledger,** not for the pilot's one fix: 2 to 3 new fixes each quarter, testing every published fix weekly on Claude and monthly on other assistants, and refreshing the ones that fade (Ron, 2026-12-29). $6,000 a month after a pass is unchanged, billed monthly.
- **Staying is judged on the ledger,** not on the pilot. The vendor can cancel with 30 days' notice, so the ledger has to show its worth all year; a yearly review shows proven lifts held, added and lost.
- **Later, once lifts can be measured reliably:** add a results-based part, such as a fee per proven lift that still holds at renewal, or a price tier set by the number of steps the vendor covers. Test this with the first program customers; don't offer it on 8 January.

## Standard briefs and custom brief panels (Ron's idea, 2026-12-20)

**Standard briefs are simple and best effort.** The first runs use short, general briefs we write from public sources. We say plainly that we are not experts in the vendor's domain. New briefs from 31 December 2026 are written as an experienced buyer would write them ([decision](../decisions/2026-12-31-cases-from-domain-experience.md)). Later runs use briefs the vendor has validated (Ron, 2026-12-20). Validation checks realism only: the vendor can't add requirements, and a changed brief starts a new baseline. Standard briefs are the same for every vendor in a category, so results can be compared across vendors, and they are the only briefs the blind baseline, the pilot targets and proven lifts are measured on.

**Custom brief panels are a paid tier.** The vendor helps shape extra briefs and variants for the buyers it cares about: segments, loads, existing stacks, compliance needs, and wording from real RFPs or lost deals. This belongs in the program, as "Program Plus", not in the free pilot.

**The neutrality risk, and the rules that handle it.** A vendor writing its own test can tilt it toward its strengths and inflate its numbers. So:

1. **The vendor gives inputs; we write the briefs.** We turn its segments, constraints and RFP wording into briefs, the same way we write standard ones.
2. **Briefs stay blind.** No vendor name, aliases or product-only terms. The existing leak check runs on every custom brief.
3. **We check for leading wording.** We reject a brief that asks for a feature only the vendor has, or that rules out building in-house and open source by assumption. Our standard panel decides those questions, not the vendor.
4. **Reported apart, labeled "vendor-shaped".** Custom panel results never feed the standard baseline, the pilot targets, category benchmarks or the proven-lift count.
5. **Real buyer wording beats vendor wording.** Where an agency or IT team has given us a real brief in the same segment (the buyer side), it is used in place of the vendor's version.

**Why it fits.** It answers the "your test prompts aren't what my buyers ask" objection without weakening the standard measure. It gives the program a second price point. And the RFP and lost-deal wording it brings in feeds the real-brief catalog.

## Pricing hypotheses

Prices for comparable products, for context only (none sells the same thing):

- **Answer-engine visibility tools** (how a brand appears in AI answers to people) charge marketing teams about $100 to $1,500 a month, and enterprise plans are priced on request ([Rework comparison, Oct 2026](https://resources.rework.com/tools/aeo-ai-visibility/best-scrunch-alternatives)). Profound retired its $399 and $499 self-serve plans in September 2026 and now sells enterprise only ([Profound pricing](https://www.tryprofound.com/pricing)).
- **Armature and Amplifying** don't publish prices. Both sell after a sales call ([competitor read](../research/agent-selection-vendors.md)).

| Offer | Price to test | Why |
|---|---|---|
| Snapshot | Free | It costs a few dollars in runs. |
| Baseline readout | Free during discovery and for the first 5 friendly customers. After that, $7,500, credited against a sprint signed within 90 days. | Its job is to convert, not to earn. |
| Pay-on-results pilot | Free. On a pass (at least one fix changes what agents answer, by its written target; [full rule](../decisions/2026-12-28-pilot-pass-rule.md)), the vendor signs up for the program at $6,000 a month, agreed on a handshake up front. On a partial result (no fix reaches its target, but at least one moved the right way), one free second round: we revise, the vendor republishes, and we rerun for 4 weeks against the original baselines. | Prices the outcome. It costs about $180 per round in blind stage 1 reruns (demo scope estimate), plus about $9 per stage 3 run for fixes at steps 4 to 6 (about $220 for 24 runs), plus Ron's time. |
| Optimization sprint | $30,000 (test $25,000 to $40,000), with work in place as an add-on | It is priced on what gets built: about $6,000 per tested optimization. |
| Optimization program | $6,000 a month, monthly, cancel with 30 days' notice (test $4,000 to $10,000) | In line with an enterprise visibility tool, but it ships artifacts and proves lift, which a tool doesn't. |
| Optimization program Plus | About $8,500 a month (test $7,500 to $10,000), with up to 3 custom brief panels a quarter | Each custom panel costs about 100 to 150 runs (about $100) plus brief writing and review. Most of the price is for the extra measurement and judgment. |
| Later: a fee tied to results | For example, a bonus per proven lift. | It fits "the product is the outcome". Test it once reruns show we can measure lift reliably. |

**Cost to deliver.** The first live run cost $0.88. A readout across stages and two surfaces is about 300 to 600 runs, roughly $300 to $1,000 in model cost. Building artifacts adds Claude time and Ron's review. Ron's hours are the real cost. Track them per readout and per optimization from the start.

**Illustration, not a forecast.** 10 readouts lead to 3 sprints ($90,000), and 2 of those continue into the program ($144,000 a year). That proves the model; the program and the software are where scale comes from.

## Go-to-market

| Phase | When | How | What it proves |
|---|---|---|---|
| **0. Customer discovery** | Now through February 2027, alongside the 8 January demo | 10 to 15 SaaS leaders (CEO, CPO, CMO) and 5 to 10 people on the buying side (enterprise architects, IT teams, procurement, agencies and integrators), before more building. Show a free snapshot where possible. Two conversations so far, recorded in PR 13's research note. | Whether the problem is real and urgent (see the first risk below). |
| **1. Friendly customers** | January to March 2027 | Free readouts in Ron's network, each with optimizations ready to publish and a pay-on-results pilot offer. Algolia first. | Vendors publish, reruns show lifts, and passes convert to the program. Thesis target: 3 of the first 10 readouts lead to a paid next step. |
| **2. Recruited vendors** | From readout 6 | Snapshot outreach to CEOs; investor portfolio teams (one relationship reaches several CEOs); agencies and integrators who hold buying tasks; anonymized category research as content (never a public leaderboard). | Someone outside Ron's network pays. |
| **3. Scale** | Late 2027 | Partners who resell or deliver optimizations; marketplaces; self-serve snapshots that feed the program. | The engine does most of the work. |

**What discovery has to answer**, as questions to ask, not to pitch:

- *Vendors:* Have you lost a deal, or seen a buyer arrive with a plan, where an AI tool made the choice? Do you know how ChatGPT, Gemini or Codex describe you today? Who owns that internally, and is there a budget? What have you already tried? What would you need to see before you paid for a fix?
- *Buyers and agencies:* Which AI tools do you use to plan a solution or write an RFP? How much do you trust the shortlist? What does it leave out? Would you share a brief, with names removed, in exchange for a second opinion?

**How we'll read it.** If fewer than half of the vendor leaders can name a deal, a buyer behavior or a board question where AI tools shaped selection, the problem is not urgent yet. Then we narrow the categories, change the pitch, or wait. If most can, and several ask what it would cost, go ahead with phase 1 as planned.

## Competitors

| Who | What they do | Who buys | How we differ |
|---|---|---|---|
| **Armature, Amplifying, Scope** | Measure whether coding agents pick, install and use a developer tool, and rerun after changes. | Developer-tool and infrastructure companies | Business SaaS chosen while a solution is planned, across chat and coding surfaces; the full cycle, including approval and renewal; blind runs; artifacts built and proven. Risk: they move into business SaaS. |
| **Answer-engine visibility tools** (Profound, Scrunch, Peec and others) | Track how a brand appears in AI answers to people. | Marketing teams | They measure mentions. We build and prove optimizations across the cycle. The thesis rules out becoming one of them. |
| **Free readiness scores and checklists** | Static audits ("do you have llms.txt, an MCP server"). | Anyone | A checklist is a commodity. Our value is the built artifacts and the proven lift. |
| **Consultancies and agencies** | Advice based on opinion. | CEOs and CMOs | Our advice comes with external, repeated evidence and artifacts. They are more likely partners than rivals. |
| **The vendor doing it in-house** | A team that prompts one assistant by hand. | Not applicable | We run blind across every surface and keep a fix library they can't build alone. |
| **Model providers** | Could offer vendors their own analytics or readiness checks. | Not applicable | Each one covers only its own surface. Our independence across all of them is the hedge. |

## Should the work read a vendor's logs or work in its systems?

**Recommendation:** yes, as an optional add-on to the optimization sprint. It is never the default, and it comes on three levels of access.

| Level | What we get | What it adds |
|---|---|---|
| **None** (the default) | External evidence only. We deliver artifacts and the vendor publishes them. | The thesis rule holds: nothing depends on the vendor's systems. |
| **Logs, read only** | The vendor runs a query we provide on its API and MCP logs and sends back counts and a sample: agent callers, first-call success, error loops, abandoned sign-ups. We never connect to their systems or see customer data. | Shows step 7 of the cycle (does the product keep working when agents call it), and checks lift against real traffic. |
| **Work in place** | Pull requests to the docs site or code repositories, which the vendor approves. | Optimizations ship faster, and more of them ship. |

Log findings are labelled as vendor data and kept apart from the blind numbers. All of it runs under a data agreement and is deleted at the end of the engagement. It is not the default because asking for access triggers a security review, which slows the first sale.

## Biggest risks

| # | Risk | What would show it | What we do |
|---|---|---|---|
| 1 | **There is no problem, or it isn't urgent yet.** Agents don't shape enough business SaaS purchases today for leadership to pay. | Discovery: vendors can't name a deal or buyer behavior; buyers say AI tools don't affect their shortlists. | Customer discovery first (phase 0). If it fails, narrow to the categories where agents already build, or wait. |
| 2 | **Fixes don't move the needle.** This has four parts: | | Without proven lift there is no sprint, no program and no flywheel. Test it before scaling. |
| 2a | Hard to identify what will move it | Recommendations are generic, or the what-if lab shows no difference | Start from the drop reasons (cost at load, sales gates, wrong beliefs), which point at a specific fix. Test in the what-if lab before recommending. |
| 2b | Hard to implement | Vendors agree but don't ship | We build the artifact instead of asking for it. Prefer optimizations the vendor only has to publish. Work in place where allowed. |
| 2c | Hard to measure | Reruns are too noisy to separate a lift from luck | Enough repeats for intervals, pinned models, a fixed panel and controls. Report "no detectable change" honestly. |
| 2d | The lift doesn't last, or is overtaken by model releases | Gains vanish after the next model release | The program's model-release watch. This risk is also the reason to buy the program. |
| 3 | **Model providers do it themselves.** | Native vendor analytics or readiness tools from a provider | Cover every surface, blind. Watch quarterly. |
| 4 | **Ron's time doesn't scale.** | Hours per readout and per optimization don't fall | Automate every step done twice. The engine drafts; Ron reviews. |

## Key assumptions to test

| # | Assumption | How we test it | Signal |
|---|---|---|---|
| 1 | The problem is real and urgent for vendor leaders. | Discovery conversations | Most can name a deal or buyer behavior shaped by AI, and several ask about price. |
| 2 | Buyers and agencies plan with AI and will share briefs. | Buyer-side conversations; a free second opinion | At least 3 share a real brief. |
| 3 | An optimization we build moves selection. | What-if lab, then reruns after it goes live | A measurable rise for at least one vendor, on at least one surface. |
| 4 | Vendors publish what we build. | Friendly-customer readouts | At least half of the delivered optimizations ship within 60 days. |
| 5 | Readouts convert to a paid sprint. | Thesis metric | 3 of the first 10 within 90 days. |
| 6 | They will pay about $30,000 for a sprint. | Debriefs; different quotes to recruited vendors | At least 2 accept $25,000 or more. |
| 7 | Covering every surface is valued over a single surface. | Discovery; readout reactions | Leaders ask about surfaces other than the one shown. |
| 8 | The engine, not Ron, does the work. | Hours per readout | Halved by readout 5. |
| 9 | Vendors accept pay-on-results terms and publish fast. | Pilot offers after friendly readouts | At least 2 sign; most publish within 2 weeks. |

## Already decided (Ron, 2026-12-19 and 2026-12-20)

1. **The product is the optimizations.** The assessment is the way in and the yardstick. Offers and pricing above follow that.
2. **North star measure: proven lifts.** Optimizations a vendor published that blind reruns, on real buyer briefs and across surfaces, showed moved its standing. The readout-to-assessment metric in the thesis stays as the early commercial gate; the thesis text is unchanged.
3. **Discovery first.** January discovery calls come before further build work after the 8 January demo, unless Algolia gives more direct feedback and is willing to pay for something.
4. **Buyer side: yes.** Test the brief builder and second opinion by hand with agencies and IT teams in January. Buyers are a source of briefs, not customers.
5. **Surfaces:** coding agents are the next lane after the assistants lane.
6. **Pilot terms** (2026-12-19 and 2026-12-20): free pilot; handshake on the program at $6,000 a month on a pass; a pass is one proven fix, judged fix by fix at its own step (option C, to validate with Algolia; tightened 2026-12-28 so that agents' answers must change); targets confirmed in writing up front; the program is monthly, cancelled with 30 days' notice (2026-12-28); a partial result gets one free second round; vendors 2 to 5 get the same terms. The standing ledger answers the concern about anchoring on the first effect (Ron, 2026-12-20).

## What this changes for the 8 January demo (PR 11)

- End with the pilot offer: fixes ready to publish, each with its step, measure, baseline and target, on one page ([pilot-offer.md](pilot-offer.md)). The demo page ([demo-must-prove.md](demo-must-prove.md)) is the reference for what the call must prove.
- The 135-run blind baseline stays as the step 3 measure, reported but not gated. Steps 4 to 6 need their own baselines.
- Show the standing ledger as the reason to continue after a pass.
- Draft 3 to 5 optimizations in publishable form, not just described.
- Lead with the optimization: the simulated what-if test (demo item 18) is the headline, not an extra at the end. "Here is what we built, and here is what it did in blind runs."
- Present the recommendations as optimizations, each with an owner, the surface it targets, the expected lift and a rerun date, so proven lifts can be counted later.
- Say which surfaces come next, even though the demo shows one.
- Treat the call as a discovery conversation too: ask the discovery questions above, and ask whether there is something Algolia would pay for, since that decides whether building continues before discovery ends.

## Decisions for Ron

1. **Category depth** (passed here from PR 13): go deep in one or two categories, starting with e-commerce search and its neighbors, and serve competing vendors under neutrality rules (recommended), or spread across categories? Depth makes the benchmark and fix library compound faster; the cost is a neutrality policy (no customer's findings or artifacts shown to another, category data only anonymized, no public leaderboard) and some vendors refusing to share a provider with a rival.
2. **Discovery pass mark:** most of 10 to 15 vendor leaders can name a deal, buyer behavior or board question shaped by AI tools, and several ask about price. Accept this, or set another?
3. **Prices to test:** snapshot free; readout free for the first 5, then $7,500 credited; sprint $30,000; program $6,000 a month; a results-based fee considered once lifts can be measured?
4. **Access:** optional add-on with three levels (none, logs read only, work in place through pull requests), as recommended?
5. **Custom brief panels:** sell them as Program Plus at about $8,500 a month, under the five neutrality rules above, and never in the pilot?
6. **First channel after friendly customers:** agencies and integrators (they also bring briefs, recommended now that the buyer side is a yes), or investor portfolio teams?
