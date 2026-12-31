# Instructions for coding agents

This repo holds the strategy, research and (later) code for Agent Led Growth Optimization.

**Read [`docs/strategy/thesis.md`](docs/strategy/thesis.md) first.** It is the core thesis (north star, problem, audience, bet, success metric, non-goals). Keep work consistent with it, and flag conflicts rather than quietly diverging.

- Work is tracked in Jira project `ALG`. Before starting, find the issue; put its key in the branch name (`ALG-<n>-short-slug`) and commit messages.
- Write docs in Markdown. Research findings go in `docs/research/`, one file per topic, with sources linked.
- Record any non-obvious decision as `docs/decisions/YYYY-MM-DD-<slug>.md`: context, decision, consequences.
- Keep `README.md` layout table current when you add a top-level folder.
- Open a pull request for every change; do not push to `main` directly.
- Before building any new type of test, write down how a second vendor would use it and what stays manual. If it only works for one vendor, don't build it ([why](docs/decisions/2026-12-28-second-vendor-rule.md)).
- Write every new case (brief or buyer request) as someone with experience in that field would, with the numbers and rules of thumb they would know. Leave existing cases as they are ([why](docs/decisions/2026-12-31-cases-from-domain-experience.md)).
- Start findings and fixes from the agent's job and what stopped it, not from the vendor's pages. Consider information, tools for agents, access and leadership decisions, and say what the test couldn't show ([why](docs/decisions/2026-12-31-start-from-the-agents-job.md)).
