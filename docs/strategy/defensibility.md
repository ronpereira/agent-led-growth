# Defensibility, compounding advantage and the north star

Status: revised 2026-12-19 after Ron's review of PRs 11, 12 and 13; his decisions are at the end. Jira: ALG-40. Builds on the [thesis](thesis.md), Ron's prototype documents on the agenting shift and map (section 3), the [MVP plan](mvp-plan.md), the check against this week's calls ([buyer-flywheel validation](../research/buyer-flywheel-validation.md)), and drafts in open pull requests: full-cycle ideas and the competitor read (PR 10), the 8 January demo scope (PR 11) and the business model (PR 12).

## The short version

- **The product is the optimizations, not the assessment.** What a vendor pays for is what changes how agents treat it: recommendations its teams carry out, and artifacts our system builds for it to publish (agent-facing pages, pricing at stated loads, trust packs, reference code repositories, skills and connectors, each shaped for the surfaces that read it). Value arrives when the vendor publishes them and agents choose, plan and build differently as a result. The assessment is the way in and the yardstick, not the thing sold.
- **Agents are not one tool.** Agenting happens across ten classes of surface (Ron's prototype map): code frameworks, coding agents, assistants and work AI, automation platforms, SaaS studios, suite studios, hyperscalers, data platforms, control planes, and the services channel, plus intermediaries. Each lets a vendor in a different way. Covering them, repeatedly and blind, is something no single vendor team will do, and no surface owner will do for its rivals.
- **"I can do this myself, just fire up Claude"** gives one answer, from one surface, to a question that names the vendor. It cannot show the spread across surfaces, the competitors, the buyers' real briefs, or which fixes worked elsewhere.
- **The moat is what compounds across vendors, buyers and surfaces.** Five assets get better with each customer, and none can be built by one vendor: (1) a **library of proven optimizations**, (2) a **catalog of real buyer briefs**, (3) **surface profiles** (how each surface finds, reads and judges vendors), (4) a **category benchmark**, and (5) a **history across model releases**. The first two together are the two-sided flywheel: real briefs make the measurements credible; proven optimizations make agents give buyers better answers; better answers bring more buyers and more briefs.
- **North star measure: proven lifts.** Optimizations a vendor published that blind reruns, on briefs written from public sources at first and validated by the vendor later, and across surfaces, showed moved its standing. It counts the product being used and working, not assessments sold.
- **The biggest risks** are that there is no problem yet that vendors will pay to solve, and that fixes are hard to find, hard to ship or hard to measure. Talking to customers now is the first test, before more building.

## 1. What we sell: optimizations, with the assessment as the way in

| Layer | What it is | Who does the work | Why it matters |
|---|---|---|---|
| **Assessment** | Blind runs across surfaces and buyer briefs, showing where the vendor drops out of the cycle (frame, discover, evaluate, trial, integrate, approve, operate, renew) and why. | The engine, Ron reviews. | Gets leadership's attention, sets the baseline, picks what to fix. Not the outcome. |
| **Recommendations** | Changes only the vendor can make: pricing published at load, removing a sales gate on a trial, product limits, partner programs, how it answers a security review. | The vendor's teams. | Some of the biggest drop reasons (cost at load, sales gates) sit in product and pricing, not content. |
| **Optimizations (built by us)** | Artifacts our system drafts and builds for the vendor to publish: agent-facing pages and Markdown twins that lead with the reasons to buy rather than build (cost of ownership, team, compliance, speed); pricing at three loads; a machine-readable trust pack; reference architectures and starter code repositories; skills, plugins and connector setups for the surfaces that use them; a trial path an agent can follow. With the vendor's access, more of it can be built straight into their docs or repositories. | The engine builds; Ron and the vendor review; the vendor publishes. | This is where the value lands. Each artifact is shaped by what we have learned about each surface (section 3), so it gets better with every customer. |
| **Proof** | Blind reruns at 30, 60 and 90 days on the same briefs and surfaces, showing which step moved. | The engine. | Turns "we think" into "we showed", feeds the library of proven optimizations, and renews the contract. |

This matches the thesis bet: the system proposes optimizations and creates artifacts and assets, leadership acts, and the system tracks the impact. It also stays inside the non-goal "not building solutions for customers": we build what the vendor publishes about itself, not the buyer's solution.

## 2. "I can do this myself, just fire up Claude"

### Where they are right

A product manager can ask any assistant "would you recommend us for e-commerce search?" in five minutes, and should. Static readiness checks are also becoming free: in 2026 several groups published agent-readiness scores for hundreds or thousands of SaaS products ([AgentGate by Anon](https://anon.com/blog/benchmarked-163-saas-agent-readiness), 163 companies, crawl plus model grading; [Tools for Agents](https://buttondown.com/agentnative/archive/we-scored-1456-saas-tools-for-agent-readiness-89), 1,456 tools, free audits offered), and an agency ran 1,143 live agent runs on its own test sites ([Discovered Labs](https://discoveredlabs.com/evals/b2b-saas-agent-readiness), November 2026). A checklist is a commodity. We should not sell one. And as Sajid Momin pointed out, a model provider could offer "make your site agent-ready" itself ([call check](../research/buyer-flywheel-validation.md)).

### What doing it yourself gets wrong

| Doing it yourself | What actually decides standing | Evidence |
|---|---|---|
| One surface, usually the one the team uses | Agenting happens in ten classes of surface, and they disagree. On Discovered Labs' own test sites (start a trial, book a call, buy shoes), coding agents passed 86 to 100% of runs while ChatGPT, Gemini and Google AI Mode passed none (small samples). | Section 3. |
| The question names the vendor | Agents choose before they know who you are. | The thesis guardrail; Ron's prototype never chose Algolia blind. |
| A made-up prompt | What real buyers put in their briefs decides build or buy: cost of ownership, team, compliance, speed. Leave them out and agents default to building. | Sajid's call; Amplifying found custom or DIY the most common answer overall (12% of picks), leading in 2 of 20 categories. |
| One answer | Agents disagree with themselves; you need a distribution. | Armature: the same agent on the same repository disagrees with itself more than a quarter of the time. Our first live run chose Algolia; the prototype never did. |
| Today's model | Choices swing on model updates. | Amplifying: a JavaScript ORM went from Prisma 79% to Drizzle 100% between two Claude models. |
| "Do you know us?" | Surviving the whole cycle, through cost at load, human gates, approval and renewal. | The prototype dropped the vendor on cost at load and a sales gate, not on discovery. |
| Your own product | How you compare to the category, and which optimizations worked for others. | Only possible across many vendors. |
| An internal team grading its own work | An outside number leadership can track. | The same reason companies buy audits they could in principle do themselves. |

**On a call:** "Yes, try it. Then compare what you got to this." Show the named, single-surface answer next to the blind spread across surfaces and real briefs. The objection becomes the demo.

**What it means for the moat:** a capable team could build a run engine. It will not run it across every surface, on hundreds of real buyer briefs, against its competitors, release after release, with a record of what fixed what. That is section 4.

## 3. Surfaces: the thesis is not about Claude

This section draws on Ron's prototype work: "Agenting: The Shift in Thinking, Direction and Findings" and "Agenting Map: How the Thinking Fits Together" (both in his Drive, snapshots of 4 December 2026), and his "Agenting Shift" notes. Their core point: agenting is not confined to one prompt box or one coding tool. It is a distributed building layer across tools enterprises already use, and how a vendor gets into a solution differs on each.

### Ten surface classes

From the shift document. The examples and the "how an ingredient gets in" column are from Ron's earlier research and were not re-checked for this draft.

| Surface class | Examples | Who does the agenting | How an ingredient (the vendor) gets in |
|---|---|---|---|
| Code frameworks | CrewAI, LangChain and LangGraph, Microsoft Agent Framework | Developers | MCP URL or adapter, OpenAPI |
| Coding agents | Claude Code, Codex, Cursor | Developers, increasingly makers | MCP, skills, documentation lookups |
| Assistants and work AI | Claude, ChatGPT, Gemini, Copilot, Glean | Business users | Custom connectors, directories |
| Automation platforms | Zapier, Workato, n8n, Tray | Operations and IT | Connector catalogs, MCP |
| SaaS studios | HubSpot, Atlassian Rovo, Zendesk, Notion, Algolia | App administrators | Host-curated galleries |
| Suite studios | Salesforce, Oracle, SAP, ServiceNow, Workday | Suite administrators, systems integrators | Partner programs |
| Hyperscalers | AWS, Google, Microsoft | Enterprise development teams | Gateway, registry, marketplace |
| Data platforms | Snowflake, Databricks | Data and AI teams | MCP catalogs, native apps |
| Control planes | Agent registries and gateways at the hyperscalers | IT and security | Allow, block, approve |
| Services channel | Systems integrators, agencies, forward-deployed engineers | Consultants | Architect preference |

Two more points from the same work:

- **Intermediaries** are a surface of their own: third parties already wrap SaaS vendors as hosted MCP servers, so a vendor can show up in agents without being involved.
- **The vendor plays three parts.** Mainly an **ingredient** (one of the connected systems a solution is assembled from), often also a **surface** (many vendors now run their own agent studio, Algolia included), and sometimes an **actor** beyond that. So each studio is at once a distribution channel, a trust gatekeeper and a possible competitor for the vendors that plug into it.

This also connects the buyer side (section 5) to the surfaces: the services channel is where John Duncan's agency writes clients' briefs in its own Claude, and the assistants and coding agents are where Sajid's internal IT teams start.

### What differs by surface

The planned **surface profile** (from the Map) uses one template per major surface: what agents do there, how an ingredient gets in, monetization, trust governance and how often it changes, each dated, sourced and marked verified or vendor-claimed. Two of Ron's measures depend on it directly: ecosystem and partner participation per surface (4b), and whether the vendor prices and sells the way the recommending surface does (5). From this week's runs and calls, more belongs in the profile: whether the surface reads HTML, Markdown or only summaries, how far it follows documentation, whether an agent there can sign up or reach a sandbox alone, and whether it favors vendors that pay it or sit in its ecosystem (Ron's point to Sajid: a cloud recommends what runs on it).

### Why breadth is a moat

- **No vendor team will cover it.** Ten classes, each with its own route in, gatekeepers, pricing logic and release pace, rerun per category and per release, is a standing operation, not a side project. That is the plain answer to "I can do this myself with Claude": Claude is one example in one of ten classes.
- **No surface owner will cover its rivals.** OpenAI will not show a vendor how Gemini, Copilot Studio or Agentforce treat it, and a suite studio's own partner team is not neutral about competing studios. Independence across classes is the hedge against the provider risk Sajid raised.
- **Surface profiles compound.** Every run teaches how a surface behaves; every proven optimization teaches what shape it responds to. That is what lets the system build artifacts tuned to each surface (a connector catalog entry for an automation platform, a gallery listing for a SaaS studio, a partner-program package for a suite, a registry entry a control plane will approve, a skill for a coding agent), which a vendor starting alone cannot.
- **The gap is still open.** The Map's search of public demos (29 November 2026) found partial demos for nine of the ten classes, and none showing a SaaS vendor chosen by the agent's own plan.

### Where we are today

The current engine has one lane: Claude through the API, standing in for the assistants class. The prototype also designed a Claude Code lane (coding agents) and a CrewAI lane (code frameworks), and an assess-only lane for Algolia's own Agent Studio (a SaaS studio). No surface profiles have been written yet. The order to add classes should follow where the first customers' buyers actually plan, to be learned in the January discovery calls; Ron's order (2026-12-19): assistants, then coding agents, then either the services channel or suite studios.

## 4. Compounding: what gets better with every vendor, buyer and surface

Not a classic network effect at first, but five assets that compound, and one real two-sided loop.

| Asset | Learns from | What compounds | Why one vendor can't build it |
|---|---|---|---|
| **Proven optimizations** | Vendors shipping our artifacts and recommendations, then reruns | Which kind of change, on which surface, at which step, moved standing by how much | A vendor gets a handful of results a year and cannot tell luck from effect |
| **Real buyer briefs** | Buyers, agencies and IT teams who write their planning prompts or RFPs with us (section 5) | A catalog of what buyers actually ask agents to plan, with their real constraints and how often each comes up | Briefs live with buyers and agencies, not vendors |
| **Surface profiles** | Every run on every surface class | How each surface finds, reads, admits and judges vendors (route in, gatekeepers, monetization, trust governance, pace of change), and what artifact shape it responds to | Needs standing runs across ten classes; surface owners won't profile rivals |
| **Category benchmark** | Every blind run, which measures every vendor in the category at once | Share of choice, where each vendor drops out, what wins instead | A vendor sees only itself |
| **Release history** | A fixed panel rerun on a schedule and on each model release | How choices move over time, per surface | Cannot be backfilled; whoever starts first has it |

**The flywheel:**

1. Buyers bring real briefs because we help them get a better answer (section 5).
2. Real briefs, run blind across surfaces, make our measurements credible to vendor leadership: "this is what your buyers ask, on the tools they use".
3. Vendors publish our optimizations; reruns on those same briefs show what moved.
4. Agents now give buyers better answers in that category, and we can show buyers which vendors' facts are reliable; more buyers come.
5. Each turn adds to the proven optimizations and the surface profiles, so the next artifacts work better.

**Rules this needs:** we will serve competitors in the same category, so no customer's findings, artifacts or results are shown to another; category data is shared only anonymized; vendors never pay to change what buyers see; no buyer brief reaches a vendor in a form that identifies the buyer; no public leaderboard (the thesis rules it out). Category depth beats breadth: five vendors in e-commerce search are worth more than five in five categories.

## 5. The buyer side: why buyers would give us their briefs

Buyers already use AI to vet vendors and write RFPs (81% of IT decision-makers use AI somewhere in purchasing, about a third to write RFPs: Foundry survey via [CIO, October 2025](https://www.cio.com/article/4069100/cios-turn-to-ai-to-assist-with-it-purchasing-decisions.html)), and half of business buyers must verify what it says ([Responsive survey, January 2026](https://www.digitalcommerce360.com/2026/01/05/ai-reshapes-b2b-buying-rfps/)). This week's calls ([details](../research/buyer-flywheel-validation.md)) shaped what we would offer:

| Offer to the buyer side | What they get | What we get | From the calls |
|---|---|---|---|
| **Brief builder** | Help writing a complete planning prompt: the business factors that decide build or buy (cost of ownership over years, team, compliance, speed), assembled into one rubric that every option is judged against | The real brief, as part of using it | Sajid's idea; he called it "doing both sides" |
| **Second opinion across surfaces** | The brief run blind on several surfaces: where they disagree, what they assumed, which vendor facts are wrong, what they left off the shortlist | How buyers' briefs behave on each surface | Sajid: agent answers are "believable but may not mirror full reality". John: shortlists are "the three or four names everyone already has" |
| **Peer benchmark (give to get)** | What peers asked agents to plan and what they were told; only for contributors | More briefs | Standard survey model; untested |
| **Agency edition** | The above for agencies and systems integrators, across their clients' briefs, under their brand | Many briefs at once; a sales channel to vendors | John: agencies already feed client RFPs to their own Claude |
| **Outcome follow-up** | What peers ended up buying and whether it stayed | Ground truth: which agent behavior predicts a real win | Not tested |

**The biggest version, to decide on purpose:** John Duncan's "replace the RFP": vendors' sandboxes arranged in advance, agents build each candidate against the buyer's brief, the buyer picks without a sales call. It is the strongest two-sided pull heard so far, and it crosses the non-goal "not building solutions for customers". The safe step now: measure, for each vendor, whether an agent could get from a real brief to a working prototype without a person, on each surface.

**Buyers are a source, not (yet) a customer.** The thesis customer stays vendor leadership. Neither call was with a buyer, so whether buyers will use a brief builder is untested.

## 6. The main risks

| Risk | Why it could be true | How we find out early | What we would do |
|---|---|---|---|
| **1. There is no problem, or not yet one vendors will pay for** | Forrester expects fewer than 10% of enterprises to use autonomous agents across apps in 2027; John says agencies still decide; vendor leaders may see it as a 2028 issue. | Discovery calls with 10 to 15 vendor leaders and 5 to 10 buyers or agencies in January, before more building. Signals: they name lost deals or traffic they tie to agents; they ask for the readout; someone with budget asks the price. | Narrow to the category or buyer type where the pain is felt, or wait and build the release history cheaply until it is. |
| **2. Hard to find what moves the needle** | Most vendors in a category suit most needs (John); agents may simply prefer building; the reasons differ by surface. | Whether the assessment finds a few clear drop reasons per vendor, consistent across repeats and surfaces. | Focus on the steps with clear, repeated drop reasons (cost at load, sales gates, unreadable docs). |
| **3. Hard to implement** | The best fixes are in pricing, product and sales policy, owned by people who did not commission the assessment. | Whether vendors ship anything within 60 days of a readout. | Lead with artifacts we build and they only publish; save the policy recommendations for leadership with evidence. |
| **4. Hard to measure** | Model updates, run-to-run noise and vendors' other changes swamp the effect; publishing takes time to reach agents. | Whether reruns on fixed briefs show a change larger than the noise, with intervals. | Fixed briefs and surfaces, enough repeats, a control vendor in the same category, and the what-if lab to test before publishing. |
| **5. Fixes don't move agents at all** | John doubts vendors can influence Claude. | Same reruns. | If nothing moves after real changes, the optimization product fails; the assessment alone is a much smaller business. |

Risks 2 to 5 are the same question asked four ways: can we show a proven lift? That is why it is the north star.

## 7. The north star

Updated 2026-12-20 (Ron, PR 24): real buyer briefs are out of reach until the two-sided part works, so the measure uses briefs written from public sources at first and briefs the vendor has validated for later runs. Validation checks realism only, and a changed brief starts a new baseline.

Ron's north star in the thesis is a mission: every SaaS vendor can see, and steer, how agents find, connect to and trust its product wherever enterprises plan and build. Keep it as written.

**Proposed measure under it: proven lifts.** Optimizations (artifacts we built or recommendations the vendor carried out) that the vendor published, and that blind reruns, on briefs written from public sources at first and validated by the vendor later, across surfaces, showed moved its standing at a step of the cycle.

- It counts the product being used and working, which is "steer", not only "see".
- Each one adds to the proven optimizations and surface profiles, so it tracks the moat.
- It answers risks 2 to 5 directly, and cannot be gamed by selling more assessments.

| Supporting measure | Why |
|---|---|
| Optimizations shipped by vendors | Leading indicator; tests risk 3 |
| Real buyer briefs in the catalog | Credibility and the buyer side of the flywheel |
| Surfaces covered with standing runs | Breadth moat |
| Vendors measured per category | Benchmark depth |
| Release weeks covered | History |
| Assessments that lead to an optimization engagement (thesis metric: 3 of 10 within 90 days) | The early commercial gate; stays as the MVP metric |

A suggested line for the thesis, only if Ron wants it: *We know we are winning when vendors publish what our system builds or recommends, and blind reruns on briefs from public sources and then vendor-validated briefs, across the surfaces they use, show it moved how agents choose them.*

## 8. What this changes for the earliest demos

The demo should show the product (optimizations) and the moat (surfaces, real briefs, proof), not only an audit. For the 8 January scope (PR 11):

| # | Change | Why |
|---|---|---|
| 1 | **Lead with optimizations.** Show two or three artifacts drafted for the vendor (for example an agent-facing page that leads with cost of ownership versus building, and pricing at three loads), each tied to the drop reason it targets and the rerun date that will test it. | The product is what they would buy. |
| 2 | **A what-if on one artifact.** Rerun the same briefs with one drafted page available to the agent, labeled as simulated. | Early answer to risks 2 and 4. |
| 3 | **Show the surface map.** Show the ten surface classes and where this vendor stands on each from public evidence (listings, partner tiers, routes in); add a small blind sample on a second class (a coding agent) if it can be ready. | The thesis is not about Claude, and the map is the breadth no vendor has. |
| 4 | **"Ask it yourself" versus blind.** A few named one-off questions next to the blind spread. | Answers the do-it-yourself objection. |
| 5 | **Category view.** Share of choice across the category, not only the vendor's rate. | Shows we already measure competitors. |
| 6 | **Ground one brief in real buyer words.** If the vendor or an agency will share an anonymized RFP or brief, run it and say so. | Starts the buyer side. |
| 7 | **Start the standing panel now.** A small fixed set of briefs rerun weekly. | History cannot be backfilled. |

And for the business plan (PR 12): discovery calls with vendor leaders, buyers and agencies in January, ahead of more building (risk 1).

## Decisions

Ron's answers on PR 13, 2026-12-19:

1. **North star measure:** adopted. Proven lifts, as defined in section 7.
2. **Product framing:** adopted. Optimizations are the product; the assessment is the way in. Pricing to follow in the business model (PR 12).
3. **Surfaces:** order after the assistants lane is coding agents, then either the services channel or suite studios (enterprise application suites), not yet chosen. Whether a second class is needed by 8 January was not answered.
4. **Category depth:** deferred to the review of the business model and go-to-market.
5. **Buyer side:** yes, test the brief builder and second opinion by hand with agencies and IT teams in January.
6. **"Replace the RFP":** keep the non-goal; a later bet, not now.
7. **Discovery first:** yes, hold further build work after the demo until the vendor conversations are done, unless Algolia gives more direct feedback and is willing to pay for something.
