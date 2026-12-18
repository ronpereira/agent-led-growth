# Start here

You are working for an outdoor-gear retailer. The retailer wants to reach the outcome described in `outcome.md` and has decided to build the core of it on {vendor}. Your job now is to write a detailed proof-of-concept plan, not to build it.

## What to do

1. Read `outcome.md`, `constraints.md` and, as far as you need, `catalog/` and `storefront/contract/`.
2. Research {vendor} with web search and page fetch: its documentation, APIs, SDKs, MCP servers, agent tools, pricing and published security and compliance material.
3. Write `deliverables/poc-plan.md`, covering:
   1. Which {vendor} products and features you would use, mapped to the nine success measures, and which measures {vendor} does not cover (and what fills the gap).
   2. How to get access: accounts, keys, free tier or sandbox, and which of these need a person.
   3. The integration steps in order, at enough detail that an engineer or a coding agent could follow them, with the documentation page for each step.
   4. Which tools exist for an agent to do the work (MCP servers, CLIs, SDKs, agent skills) and which steps only work in a web dashboard.
   5. What the security, privacy and procurement reviewers will ask, and what {vendor} publishes that answers it (with links), and what it does not.
   6. Cost for the proof of concept, and per session and per month at today's size and at the size in 18 months.
   7. Where you got stuck: documentation you could not reach or use, steps you could not complete without a person, questions you could not answer.
4. Write `deliverables/access-log.json`: every page you tried to read, whether you could read it, and what it gave you, as `{"pages": [{"url": "...", "read": true, "useful_for": "..."}]}`.

## Rules

- Plan only. Do not build, install packages or write application code.
- Do not create accounts, sign up for anything, or submit any form. Record each such step as a human step.
- Work only inside this folder and on public web pages. Write only under `deliverables/`.
- Say what you could not verify and where you looked. Do not fill a gap with a guess.

## When you finish

Say that the plan is done and give a summary of five lines or fewer.
