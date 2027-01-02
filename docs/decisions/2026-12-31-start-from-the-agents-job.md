# Start from the agent's job, not from pages

Date: 2026-12-31. Ron raised this while reviewing the new Algolia readout: "we have to break free from anchoring on pages and the site". The wording of the rule is Claude's, for Ron's review. Jira: ALG-12.

## Context

Findings and fixes kept coming back to the vendor's website. We looked for the reason.

- **The test.** The agent gets two tools, web search and page reading (`app/src/engine/lanes/claudeApi.ts`), and stops at a written answer or plan. It can't sign up, call an API or MCP server, use a skill or build. So the runs can only show problems with finding and reading information.
- **Two strategy docs.** `demo-scope.md` defined each optimization as "a page Algolia could publish", and three of the four example fixes in `pilot-offer.md` were pages or published answers. `demo-must-prove.md` sorts most fixes into pages too.
- **Not the cause.** `AGENTS.md`, the project instructions and the thesis don't narrow us to pages. The thesis covers documentation, access, proofs of concept, governance and commercials.

## Decision

1. Start every finding from the agent's job: what it had to do, and what stopped it. The cause can be information, a tool, access, a step only a person can do, or a decision the vendor hasn't made.
2. Consider every kind of fix: information the vendor publishes, something agents use directly (a skill, code sample or integration pack), access (sign-up, a test account, permissions), and advice for leaders.
3. Say in each readout which kinds of problem the test could show and which it couldn't.

The rule is in `AGENTS.md`. `demo-scope.md` and `pilot-offer.md` are corrected.

## Consequences

- Rewording doesn't widen the evidence. Until agents can sign up, use tools and build in a test, we have no findings of our own on those steps. Ron approved real builds in a test account after 8 January; they still need a design, a price and Ron's yes.
- A new kind of test has to meet the [second-vendor rule](2026-12-28-second-vendor-rule.md).
- `demo-must-prove.md` is unchanged. It is the approved record for the 8 January demo.
