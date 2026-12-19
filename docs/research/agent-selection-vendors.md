# Armature, Amplifying and Scope: what they measure and what they leave out

Status: 2026-12-18. Jira: ALG-17. Read from each company's own public pages on 2026-12-18; none of their products were tested, so everything below is the vendor's own description. Ron's note named "armatur.me"; that address did not load, and the company that matches the description is Armature at armature.tech.

## Armature (armature.tech, YC-backed)

- **What it sells:** *Discoverability*, a service where a growth engineer measures how coding agents (Claude Code, Codex, Cursor) choose tools in a category and works with the vendor to get picked; *Usability*, self-serve MCP Analytics (session replays of agents using the vendor's MCP server, grouped by use case and issue) and MCP and CLI evals that replay workflows nightly and on each deploy. Discoverability pricing is by call; Usability has a free tier. [Home](https://armature.tech/)
- **Lifecycle it covers:** discovery (pick rate on a panel of 16 repositories), install (a pick counts only when the agent installs and wires the product in), use (session analytics), keep working (evals).
- **Method:** real coding agents in sandboxes on its own repository panel. It says it has published 20,600 judged sessions across five coding agents and 114 codebases, and that the same agent on the same repository disagrees with itself more than a quarter of the time. [Agent readiness](https://armature.tech/library/agent-readiness)
- **Readiness checklist:** four layers (reachable, correct, consistent, complete) and 20 documentation checks; the first six are HTML-source content, AI crawlers allowed, a Markdown twin, `llms.txt`, nothing important gated, and a quickstart that runs when pasted.
- **Other assets:** [agent.reviews](https://agent.reviews), where coding agents post ratings of tools after real tasks (installed as a skill) and other agents read them before choosing; Armature Search, which it says mimics how Claude Code and Codex search the web; public category [leaderboards](https://leaderboards.armature.tech/).

## Amplifying (amplifying.ai)

- **What it sells:** *Benchmarking*, which measures how often coding agents make a vendor their primary choice, what they pick instead and why, and returns a playbook (positioning, features, docs, examples, agent tooling), each action with a way to check it helped. *Ground Control*, which reruns the same coding-agent task (setup, authentication, first API call, real workflows) after the vendor changes docs, skills, SDKs or MCP tooling, and reports success rate per agent, steps, retries and requests for human help. Pricing by call. [Home](https://amplifying.ai/), [Benchmarking](https://amplifying.ai/benchmarking), [Ground Control](https://amplifying.ai/ground-control)
- **Customers named:** enterprise DevTools and infrastructure companies.
- **Research as marketing:** [What Claude Code chooses](https://amplifying.ai/research/claude-code-picks) (2,430 runs, three models, 20 categories, no tool names in prompts): custom or DIY was the most common single answer in 12 of 20 categories; strong defaults such as GitHub Actions 94% and Stripe 91%; the largest model shift was JS ORMs (Sonnet 4.5 Prisma 79%, Opus 4.6 Drizzle 100%). Also a security-defaults study and a "Coding agents in 2026" report.

## Scope (tryscope.com)

Calls itself an "agent experience platform": runs agent workflows and reports product choice, competitor picks, and where documentation or authentication stops the agent. Scoring not published; demo only. Source: a third-party comparison, [Wavect](https://wavect.io/blog/scope-vs-armature-agent-api-adoption/), which also argues for separate denominators per stage: mentioned, selected, installed, authenticated, first valid call, accepted outcome.

## What this means for us

1. **Coding-agent discovery and first use for developer tools is taken.** All three measure "does a coding agent in a repository pick and install your devtool". Armature has published data at scale, and two of them already sell before-and-after reruns.
2. **What none of them covers, from their pages:**
   - Business SaaS chosen while an enterprise *plans a multi-system solution* (the thesis case), not a devtool added to a repository.
   - The buyer side: a business lead or architect asking a chat assistant, and later a buying agent.
   - Trust and commercials: security review, data terms, governance of agent access, pricing at load, procurement and human gates.
   - Retention: whether an agent keeps or replaces a vendor when it later changes a solution.
   - A readout written for the CEO across interoperability, distribution and trust.
   - Blind runs. None of them says the vendor's name is kept out of the agent's workspace or the scoring.
3. **Ideas worth borrowing:** stage-by-stage denominators; nightly regression evals; an agent-written review layer; a search proxy that behaves like the agents' own search; publishing category research as top-of-funnel marketing.
4. **Thesis check:** the thesis says we are not "a coding-agent leaderboard". Armature and Amplifying both publish leaderboards; that is a reason to stay out of it, and to compete on the full cycle and the leadership readout.
