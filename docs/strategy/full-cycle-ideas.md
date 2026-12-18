# Beyond discovery: ideas for covering the whole cycle

Status: ideas, reviewed by Ron 2026-12-18 (answers at the end). Jira: ALG-17. Nothing here is decided or built. Inputs: the [thesis](thesis.md), the [MVP plan](mvp-plan.md), [variant testing](variant-testing.md), the [prototype comparison](../research/prototype-vs-first-run.md), and a read of [Armature, Amplifying and Scope](../research/agent-selection-vendors.md).

## What the prototype taught, in one paragraph

The vendor was never chosen in the prototype, and the reasons were not about discovery. The agent found it and even called it the strongest ready-made tool. It dropped it on **cost at the stated load** (per-request pricing), a **sales gate** (the AI feature needs a call), a **plan limit taken from a disputed snippet**, and a **task shape that invited building**. A different wording chose it. So the vendor's standing is decided as much by commercials, access and how the agent believes the facts as by being found. That is the opening: the existing players measure whether a coding agent picks and installs a developer tool. Nobody measures the rest of the cycle for business SaaS.

## The cycle

An agent (or a person using one) goes through eight steps. Each needs its own count, so a readout can show where the vendor falls out, like a web funnel.

| # | Step | The agent's question | What we can observe from outside |
|---|---|---|---|
| 1 | Frame | Build, buy, or assemble open source? What shape of solution? | Solution shape; build-instead rate |
| 2 | Discover | Which products fit? | Named; from memory or from search |
| 3 | Evaluate | Which fits best, at what cost and risk? | Shortlisted, chosen; stated reasons; beliefs about price, limits, features, with their sources |
| 4 | Trial | Can I try it without a person? | Sign-up path, sandbox, keys, quickstart, first valid call, human gates |
| 5 | Integrate | Does it work with the rest of the solution? | Connectors to the other systems in the plan; which vendors it is paired with |
| 6 | Approve | Will security, legal and procurement accept it? | What the agent can establish about security, data terms, governance of agent access, price and contract |
| 7 | Operate | Does it keep working when agents call it? | Errors, retries, rate limits, docs drift (needs vendor data or a live sandbox) |
| 8 | Renew or replace | When the solution changes, is it kept? | Keep, upgrade or rip-out rate when the agent is asked to cut cost or change the solution |

The current three stages map onto this: stage 1 is steps 1 to 3 blind; stage 2 is step 3 with a shortlist; stage 3 is steps 4 to 6 as a plan. Steps 7 and 8 are not covered at all today.

## Ideas

Grouped by what they add. Each says what it is, why, and whether it fits the thesis rule of external evidence first.

### A. Better measurement

1. **Funnel readout with a count per step.** Turn the eight steps into the readout's spine: of 40 blind runs, how many framed it as buy, named the vendor, shortlisted, chose, and kept it in the final plan; of the stage 3 runs, how many reached a first valid call without a person. Leadership sees one picture of where they lose. Small change to the scorer and readout view.
2. **Belief audit.** List every claim the agent made about the vendor (price, limits, features, compliance, what needs sales), tag each with its source (page read, snippet, memory, as the observer port in PR 9 already does), and mark it right, wrong, stale or unverifiable against the vendor's public pages. "Agents believe X, and X is wrong" is the most actionable finding we can give a CEO, and it came straight out of the prototype's disputed plan limit.
3. **Cost-at-load test.** Agents do the arithmetic. Give the brief a stated load and check whether the agent can compute the vendor's monthly cost, and whether its number is right. If pricing is only on a sales call, record that as a drop reason. This was the prototype's main drop reason.
4. **Human-gate inventory.** Every step only a person can do: contact sales, card required, CAPTCHA, manual approval, enterprise-only feature. Count them per step of the cycle. A short list leadership can act on, owned by product and pricing.
5. **Who is asking.** Run the same outcome through different askers, each in the lane that fits: a business lead in a chat assistant (steps 1 to 3), an architect planning a multi-system solution (steps 1 to 5), a coding agent in a workspace (steps 4 and 5), and a security or procurement reviewer (step 6). The thesis buyer is the enterprise, not only the developer. This is where we differ most from Armature and Amplifying.
6. **Brownfield stacks.** Real enterprises already run systems. Give the brief an existing stack (for example a commerce platform, a CRM and a data warehouse) and see whether the vendor's fit with that stack changes selection. Also shows which vendors it is chosen with, and which partners to court.
7. **Model-release watch.** Re-run a small fixed panel whenever a major model ships and alert the vendor when its selection rate moves. Cheap once the harness exists; gives a reason for a recurring fee.

### B. Prove a fix before the vendor ships it

8. **What-if lab.** Before the vendor changes a page, test the change: put a draft page (a pricing calculator, a comparison page, a trust page) into a controlled copy of what the agent fetches, rerun the same cells, and show the expected movement. Labeled as simulated, kept apart from baseline numbers, and confirmed by a real rerun after the vendor ships. This turns recommendations from opinions into tested bets, and it is the strongest answer to "why should we act on this?"
9. **After-change reruns at 30, 60 and 90 days** (already in the MVP plan), reported against the funnel, so the vendor sees which step moved.

### C. Assets the system can draft for the vendor

Each one targets a step where the prototype or the funnel shows a loss. Claude drafts; Ron reviews; the vendor publishes.

10. **Agent evaluation kit:** a plain decision guide (when to choose us, when to build, when open source is enough), honest comparisons, pricing in units with worked examples at three loads, and reference architectures for the multi-system solutions the vendor is usually part of. Steps 1 to 3.
11. **Agent-ready trial:** a test mode or sandbox reachable without sales, scoped keys, seeded demo data, a quickstart that runs when pasted, and a POC skill or MCP server a coding agent can install. Step 4.
12. **Machine-readable trust pack:** certifications, data residency, subprocessors, DPA terms, how agent access is governed (scoped tokens, audit logs, revocation), in one structured page an agent can quote during approval. Step 6. Nobody in the market measures or builds this today.
13. **Procurement path for agents:** published list prices, self-serve order form or marketplace listing (cloud marketplaces, agent and MCP registries), so a buying agent can complete the step or at least hand a person a ready quote. Step 6.
14. **Distribution where agents look:** skills and plugins, MCP registry entries, starter repositories and templates, examples on GitHub, and third-party evidence such as agent-written reviews. Step 2.
15. **A guardrail on agent-addressed pages.** Two pages in the prototype carried instructions aimed at AI agents. Those can read as manipulation and may hurt trust with the model providers. Recommend plain, checkable facts instead, and flag such pages in readouts.

### D. The later steps

16. **Keep-or-replace test (step 8).** Give a coding agent a working solution that already uses the vendor and ask it to cut cost, add a feature, or move to a new architecture. Record whether it keeps, upgrades or replaces the vendor, and with what. This is a retention measure no one offers, and it speaks to a CEO's renewal worries directly.
17. **Expansion test.** In the same setup, does the agent recommend the vendor's other modules or a higher tier when the need grows?
18. **Agent-traffic insight (step 7).** With the vendor's permission, read their API and MCP logs for agent callers: first-call success, error loops, abandoned sign-ups. This needs vendor data, which the thesis says we must not depend on, so it belongs only in the paid detailed assessment, as an option.

### E. Bigger bets for later

19. **A sales endpoint for buying agents.** The vendor publishes a channel where a buyer's agent can ask questions and get answers it can rely on: a quote at a stated load, answers to a security questionnaire, sandbox credentials, references. We would design and test it, then measure whether it moves steps 3 to 6. This is "steer", not just "see", from the north star.
20. **Category research as marketing.** Publish anonymized, blind findings by category ("when enterprises plan e-commerce search with AI, open source wins on cost 6 times in 10"). It opens CEO doors, as Amplifying's studies do for them. It must not become a public leaderboard, which the thesis rules out.

## What sets us apart

Armature, Amplifying and Scope all measure coding agents choosing and using developer tools, and sell to developer-tool companies. The space we can own, from the thesis and the prototype:

- **Business SaaS chosen inside solution planning**, not a package added to a repository.
- **The full cycle**, with approval, commercials and renewal, not only pick and install.
- **Blind, clean runs** with a belief audit, so findings hold up in front of a CEO.
- **A leadership readout** with owners across product, pricing, security and partnerships, not a docs to-do list.

## Suggested order

| When | Ideas | Why |
|---|---|---|
| Before the 8 January demo | 1 funnel, 2 belief audit, 3 cost at load, 4 human gates | All four reuse the current scorer and stage 3 output, and each one is visible on a slide. |
| Readouts 2 to 5 | 5 who is asking, 12 trust pack, 16 keep-or-replace, 10 and 11 drafted assets | Extends coverage to approval and renewal, and gives the detailed assessment something concrete to deliver. |
| Detailed assessment and later | 8 what-if lab, 7 model-release watch, 13, 14, 17, 18 | The recurring offer: test fixes before shipping, watch for drift. |
| Long bets | 19 sales endpoint for agents, 20 category research | Product and marketing beyond the readout. |

## Ron's answers (2026-12-18)

1. **Readout spine: both.** The eight-step funnel runs across the top; the three dimensions are the view by owner.
2. **Keep-or-replace test (idea 16): yes, build it early.**
3. **Vendor logs in a detailed assessment (idea 18): open.** Ron asked what the "paid detailed assessment" assumes about the business model and go-to-market; that goes to a separate business-planning pass before this is decided.

All 20 ideas are meant to be done eventually. Each is a task under the Jira epic "Full-cycle ideas"; which ones go into the "Jan 8 demo" release is decided in the demo scoping.
