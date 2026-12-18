# Defensibility, compounding advantage and the north star

Status: draft for Ron, 2026-12-18. Jira: ALG-40. Nothing here is decided. Builds on the [thesis](thesis.md), the [MVP plan](mvp-plan.md), and three drafts still in open pull requests: full-cycle ideas and the competitor read (PR 10), the 8 January demo scope (PR 11) and the business model (PR 12).

## The short version

- **"I can do this myself with Claude" is half true, and we should say so.** Anyone can ask an AI tool about their product. What they get back is one answer, to a question that names them, from one model, on one day. That is a different measurement from whether an agent that has never heard their name picks them while planning a solution, measured hundreds of times, across tools, through approval and renewal. The run engine itself can be copied by a good team in a few weeks, so it is not the moat.
- **The moat is what compounds across customers.** Three things get better with every vendor we serve, and none of them can be built by one vendor alone: (1) a **category benchmark**, because every blind run measures every competitor in the category at once; (2) a **library of proven fixes**, because every change a vendor ships and we re-measure tells us what actually moves agents; (3) a **history across model releases**, which cannot be rebuilt after the fact. The second one is the real flywheel.
- **That points the north star at proven lifts, not readouts.** Keep Ron's mission wording in the thesis. Add one measure under it: the number of vendor changes that a blind rerun showed moved their standing. Each one is value for the customer, a row in the fix library, and a case study for sales.
- **Bigger flywheels (section 5):** buyers can feed the system too. A free "second opinion" on their AI's recommendation, in return for their real planning prompts or RFPs, gives us a catalog of real demand; following their decisions gives ground truth; a verified fact layer their agents call would be a true two-sided network effect.
- **For the earliest demos:** show the gap between "ask it yourself" and blind runs, show the category and not just the vendor, record every recommendation as a testable bet with a rerun date, and start a small standing panel now so the history clock starts.

## 1. "I can do this myself, just fire up Claude"

### Where they are right

A product manager can ask Claude, ChatGPT or Gemini "would you recommend us for e-commerce search?" in five minutes, and should. Static readiness checks are also becoming free: in 2026 several groups published agent-readiness scores for hundreds or thousands of SaaS products ([AgentGate by Anon](https://anon.com/blog/benchmarked-163-saas-agent-readiness), 163 companies, crawl plus model grading; [Tools for Agents](https://buttondown.com/agentnative/archive/we-scored-1456-saas-tools-for-agent-readiness-89), 1,456 tools, free audits offered), and an agency ran 1,143 live agent runs on its own test sites ([Discovered Labs](https://discoveredlabs.com/evals/b2b-saas-agent-readiness), November 2026). A checklist ("do you have llms.txt, an MCP server, API keys without OAuth") is a commodity. We should not sell one.

### What doing it yourself gets wrong

| Doing it yourself | What actually decides standing | Evidence we already have |
|---|---|---|
| The question names the vendor ("would you use Algolia?") | Agents choose before they know who you are. Naming you changes the answer. | The thesis guardrail; Ron's prototype never chose Algolia blind, yet called it the strongest ready-made tool when it found it. |
| One answer | Agents disagree with themselves. You need a distribution, with intervals. | Armature reports the same agent on the same repository disagrees with itself more than a quarter of the time ([competitor read](../research/agent-selection-vendors.md)). Our first live run chose Algolia; the prototype never did. Either alone would mislead. |
| One model, today | Choices differ by model and swing on updates. | Amplifying saw a JavaScript ORM go from Prisma 79% on one Claude model to Drizzle 100% on the next. |
| "Do you know us?" | Whether you survive the whole cycle: build-or-buy framing, cost at a stated load, human gates, approval, keep-or-replace. | The prototype dropped the vendor on cost at load and a sales gate, not on discovery. |
| Taken at face value | Whether what agents believe about you is true. | The prototype relied on a disputed plan limit from a snippet. |
| Your own team grades its own work | A CEO and board want an outside number they can trust and track. | Same reason companies buy audits, pen tests and ratings they could in principle do themselves. |
| Your product only | How you compare to the category, and which fixes worked for others. | Only possible across many vendors (section 2). |

### How to answer it on a call

"Yes, do it. Here is a ten-minute version you can run tomorrow. Then compare what you get to this." Then show the side-by-side from section 4: the named answer (warm, confident) next to the blind funnel (chosen in k of N runs, lost at cost-at-load). The objection becomes the demo. Later, the do-it-yourself kit can be published as top-of-funnel material, the way Amplifying publishes research.

### What this means for the moat

Clean runs, blinding, repeats and scoring are what make our numbers trustworthy, but a capable team could build a similar engine. The objection also gets stronger every time agents get better at running such tests. So defensibility has to come from things that one vendor cannot build alone, however good its tools.

## 2. Is there an advantage to being on the system with the most users?

Honest answer: not a classic network effect at first (one vendor's use does not directly make the product better for another, the way a marketplace does). But there are three **data advantages that compound with each customer**, and one real two-sided network effect later.

### a. Category benchmark (starts on day one)

Every blind run in a category measures every vendor in it. The Algolia runs already record what won instead (open-source, Elastic, other hosted search, build). So:

- The second customer in a category costs almost nothing in baseline runs, and arrives with a benchmark already built.
- A readout can say "you are chosen in 12% of runs; the category leader in 41%; building in-house wins 30%". One vendor running its own tests can see only itself.
- The same data feeds the CEO snapshot outreach in the business model (PR 12): we can show a competitor where they stand before they buy.

This rewards **category depth over breadth**: five vendors in e-commerce search are worth more than five in five categories. The cost is a neutrality problem (we will serve competitors, as Gartner or Nielsen do), which needs clear rules: no customer's findings, fixes or assets are shown to another; category data is only shared anonymized; no public leaderboard (the thesis rules it out).

### b. Library of proven fixes (the real flywheel)

Every recommendation a vendor ships, followed by the rerun at 30, 60 and 90 days, is one labeled result: *this kind of change, at this step of the cycle, moved this measure by this much, on these models*. Made-up examples of the shape: publishing pricing at three loads moved cost-at-load passes from 2 in 10 to 7 in 10; removing the sales gate on the AI feature raised shortlisting by 15 points.

- A single vendor gets maybe five such results a year and cannot tell luck from effect. We get five per customer, across vendors and categories.
- Recommendations go from opinion ("add a pricing calculator") to prediction (illustrative: "pricing calculators have raised selection by 8 to 15 points in three of four cases").
- The what-if lab (full-cycle idea 8) gets calibrated: each real rerun tests how well the simulation predicted it, so predictions improve with every customer.
- This is the loop: more customers, better predictions, more convincing readouts, more customers. Nobody can buy or copy it quickly, and Armature and Amplifying are building theirs in developer tools, not business SaaS.

For this to work, it has to be designed in from the first readout: each recommendation is stored as a structured record (step of the cycle, dimension, type of change, measure it should move, expected size, rerun date), not just prose in a PDF.

### c. History across model releases

A fixed panel of briefs, rerun on a schedule and whenever a major model ships, builds a record of how agent choices move over time. It cannot be backfilled: whoever starts first has the longest history. It also powers the program's renewal story ("the new model dropped you at step 3; here is why") and category research.

### d. Later: a two-sided network effect

If vendors publish the assets we help them build (trust pack, pricing at load, agent-ready trial, the sales endpoint for buying agents, full-cycle ideas 12, 13 and 19) in **one common, machine-readable format**, then agent builders and buyers have a reason to read that format, and vendors have a reason to be in it. That is a true network effect, and the "steer" half of the north star. It is also where model providers, MCP registries and marketplaces will compete, and Armature's agent-written review site is an early attempt at a similar layer. A bet for 2028, not for now, but the readouts should note which assets a vendor has so the data exists.

### What does not count

Lower run cost at scale and brand reputation help, but competitors can match them. Treat them as nice to have.

### Risks to the compounding story

| Risk | Answer |
|---|---|
| Model providers give vendors their own analytics (connector or marketplace stats). | They will see their own traffic, not blind choices across rival models. Independence across providers is the hedge. Watch it. |
| Vendors refuse to have their results feed a benchmark. | Contract term from the first paid assessment: anonymized, aggregated use allowed. Ask friendly customers now. |
| Too few customers per category for the benchmark or fix library to mean anything. | Choose categories for density; run uncontracted competitors blind anyway (we measure them in every run). |
| Fixes do not move the number. | Then there is no flywheel and no program to sell. Already assumption 4 in the business model; it is the one to test first. |

## 3. What this means for the north star

Ron's north star in the thesis is a mission: every SaaS vendor can see, and steer, how agents find, connect to and trust its product. Keep it as written. What it lacks is a number that tells us we are moving toward it and building the moat at the same time.

**Proposed north star measure: proven lifts.** The number of vendor changes that a blind rerun showed moved the vendor's standing at a step of the cycle.

Why this one:

- It only counts when a vendor acts and the fix works, which is "steer", not just "see".
- Each proven lift is a row in the fix library (2b), so the measure tracks the moat directly.
- It cannot be gamed by selling more readouts.

Supporting measures, which feed it:

| Measure | Why |
|---|---|
| Vendors measured per category (customers and blind-measured competitors) | Benchmark depth (2a) |
| Recommendations shipped by vendors | Leading indicator of lifts |
| Panel weeks and model releases covered | History (2c) |
| Readouts that lead to an assessment (thesis metric: 3 of 10 in 90 days) | The early commercial gate; stays as the MVP metric |

A suggested line for the thesis, only if Ron wants it: *We know we are winning when vendors ship changes we recommended, and blind reruns show those changes moved how agents choose them.*

**Two tensions with the thesis to flag, not to resolve quietly:**

1. The benchmark (2a) compares vendors. The thesis says "not a coding-agent leaderboard". Proposed reading: private comparisons inside a readout and anonymized category research are fine; public rankings are not.
2. The thesis non-goal says "not building solutions for customers". Drafting assets for vendors (and, later, a common format) is close to that line. It stays on the right side as long as the engine drafts and the vendor publishes.

## 4. What this changes for the earliest demos

The 8 January scope (PR 11) already shows the funnel, the three dimensions, the belief audit, the named path and keep-or-replace. Four changes would make the demo show the north star, not just a one-off audit. All are small.

| # | Change | Why | Cost |
|---|---|---|---|
| 1 | **"Ask it yourself" versus blind.** Five named one-off questions ("would you recommend Algolia for…?") shown next to the blind funnel and its spread across repeats. | Answers the objection before it is asked; shows variance on screen. | About 5 named runs, a few dollars; one panel in the readout. |
| 2 | **Category view.** Present stage 1 as share of choice across the category (Algolia, open-source, Elastic, other hosted search, build), not just Algolia's rate. | Shows we already measure their competitors; seeds the benchmark. | No new runs; the scorer already records the winner. Readout view only. |
| 3 | **Recommendations as testable bets.** Each one stored with the step and measure it should move, the expected size, and a rerun date, and shown that way. | Starts the fix library from readout 1; gives the CEO a reason to come back in 30 days. | A small schema and a column in the readout. About half a day. |
| 4 | **Start the panel now.** A small fixed set of stage 1 briefs in e-commerce search rerun weekly from late December. | By 8 January there are 2 to 3 weeks of history; when a model ships, we see it. | About 20 runs a week, roughly $15 to $20 a week at the first run's cost. |

And one choice for after the demo: **pick the next friendly customers inside e-commerce search or next to it** (commerce platforms, product data, personalization), so the benchmark and fix library build density.

## 5. Thinking bigger: flywheels beyond the fix library

Ron asked (2026-12-18) whether the fix library is the only flywheel, and what buying groups could get from us in return for their RFPs or the planning prompts they really use. It is not the only one. The fix library learns from **vendors**. Two more can learn from **buyers** and from **what happened after the decision**, and together they make a real two-sided network effect.

### Why buyers would play

Buyers already lean on AI, and they do not fully trust it:

- 81% of IT decision-makers use AI somewhere in purchasing; about 4 in 10 use it to vet vendors and about a third to write RFPs (Foundry survey, via [CIO, October 2025](https://www.cio.com/article/4069100/cios-turn-to-ai-to-assist-with-it-purchasing-decisions.html)).
- Half of business buyers say their company restricts putting sensitive data into AI tools, and many must verify AI output (Responsive survey of 350 buyers, via [Digital Commerce 360, January 2026](https://www.digitalcommerce360.com/2026/01/05/ai-reshapes-b2b-buying-rfps/)).

So the offer to buyers is not "use our AI". It is **"check your AI"**.

### Idea A: a second opinion on the agent's recommendation (buyer side, Ron's idea)

A buying group (enterprise architect, IT, procurement) pastes its planning prompt or RFP. We run it blind across several AI tools and models, repeated, and give back within a day:

- how much the answers disagree, and which vendors, build options and open-source picks came up;
- what the agents assumed that the buyer never said (load, budget, existing stack);
- which claims about vendors were wrong or stale (the belief audit, pointed the other way);
- cost at their stated load, and the approval gaps (security, data terms) the agents skipped.

**What we learn:** real use cases, in buyers' own words, with real loads and constraints, and how often each comes up. That turns our brief catalog from our guesses into a sample of actual demand, which also answers the toughest question a vendor CEO will ask about our method: "are your test prompts what my buyers really ask?"

**How to get them to share:**

- **Immediate value:** the second opinion itself, free.
- **Give-to-get:** contributors get a quarterly benchmark ("what peers in your industry asked agents to plan, and what the agents recommended"); others do not. This is the salary-survey model.
- **Privacy built in:** redact names, figures and identifiers before anything is stored; keep only the shape of the task (category, outcome wanted, load, stack, constraints). A private mode stores nothing.
- **Channel:** enterprise architects and procurement leaders in Ron's network first, then CIO and procurement communities, then systems integrators (idea D).

### Idea B: the outcome loop (ground truth)

Follow up with those buying groups at decision time and after six months: what did they actually choose, did the agent's plan survive security and procurement, is it still in place? This links an agent's recommendation to a real purchase and to retention. Today our funnel is a proxy; outcome data tells us which steps of it actually predict a win, and gives vendors something nobody sells: **win and loss analysis for agent-shaped deals**. The buyer's reward is a peer benchmark of outcomes ("teams that followed the agent's build advice in search spent more and took longer").

### Idea C: a verified fact layer that buyers' agents call

Publish vendors' checked facts (pricing at load, limits, certifications, data terms, how to get a sandbox) through a tool server that a buyer's agent can query while it plans. Buyers' agents stop guessing; vendors want their facts in it; and the anonymized queries show us live, in real time, what agents need to know in each category. This is the strongest network effect of all: more buyers' agents calling it makes it worth more to vendors, and more vendors in it makes it worth more to buyers. It is also where model providers and registries will compete, and it needs strict neutrality (vendors cannot pay to change what buyers see).

### Idea D: partners who already hold buying tasks

Systems integrators, consultancies and resellers write solution plans for clients every week. Give their architects the second-opinion engine under their own brand; in return they contribute anonymized task shapes. It brings demand data at volume and is a sales channel into vendors (phase 3 of the business model).

### Idea E: investors as a source of both sides

Private equity and venture firms could use agent standing in due diligence on targets ("how do agents treat this company, and is that getting better?") and run it across their portfolios. They pay, and they bring many vendors per category at once, which feeds the benchmark.

### Idea F: agent builders as a third side (long shot)

Makers of AI tools and agent platforms care whether their agents recommend wrong prices or stale facts. A "selection quality" evaluation of their agents could earn us early access to new models, so the model-release watch runs before a release, not after.

### How the pieces fit

| Flywheel | Learns from | What compounds | First test |
|---|---|---|---|
| Fix library (2b) | Vendors | What changes move agents | Every readout's recommendations stored as bets |
| Demand catalog (A, D) | Buyers, partners | What real buyers ask agents to plan | Ron asks 5 architects or buyers in his network for a free second opinion on a recent decision |
| Outcome loop (B) | Buyers | Which agent behavior predicts a real win | Follow up those 5 at 90 days |
| Fact layer (C) | Buyers' agents and vendors | Verified facts, live demand signal | Later; design only after A works |

The loop: real buyer tasks make our vendor measurement credible; vendors fix what agents get wrong; buyers' agents get better answers; more buyers bring tasks.

### Tensions to decide, not hide

1. **The thesis audience is vendor leadership.** Buyers would be a source of data, not (at first) paying customers. That keeps the thesis intact but adds a second group to serve.
2. **Neutrality.** Vendors pay; buyers trust us. A firewall is needed: vendors never pay to change buyer-facing results, and no buyer task is shown to a vendor in a form that identifies the buyer.
3. **Non-goals.** The fact layer (C) comes close to "an answer-engine visibility tool". It differs by being verified facts read by agents, not mentions tracked for marketers, but it should be a conscious decision.

### What it changes for the north star and the early demos

- The north star measure becomes sharper: **proven lifts on real buyer tasks**. A lift measured on a brief we wrote is good; a lift on tasks real buyers asked is far harder to argue with, and only we would have the tasks.
- Add one supporting measure: real buyer tasks in the catalog.
- For 8 January: if a friendly vendor will share anonymized RFPs or lost-deal descriptions, base one stage 1 brief on that wording and say so on the call. And Ron can start idea A by hand now with a handful of buyers from his network, before anything is built.

## Decisions for Ron

1. **North star measure:** add "proven lifts" under the mission, or keep the readout-to-assessment metric as the only number for now?
2. **Category depth:** go deep in one or two categories and accept serving competitors under neutrality rules (recommended), or spread across categories?
3. **Demo changes:** add the four items in section 4 to the 8 January scope?
4. **Data rights:** ask friendly customers now for permission to use their results anonymized in benchmarks and the fix library?
5. **Buyer side:** test the second opinion (idea A) by hand with about 5 buyers from Ron's network in January, alongside the vendor readouts?
6. **Which big bet to design next:** the outcome loop (B), the fact layer (C), or partners (D)?
