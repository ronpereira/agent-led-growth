# Save a summary of the agent's reasoning on future runs

Date: 2026-12-27. Decided by Ron. Jira: ALG-65.

## Context

Ron asked what happens between the request and the agent's searches. Recorded runs can't show it: the request didn't ask for the reasoning, and Claude Opus 5.5 leaves it empty unless asked. The AI provider never releases the full reasoning, only a summary.

The request sent to agents under test is part of the frozen baseline, and the test on it says any change needs a new baseline.

## Decision

New runs ask for the summary (`thinking.display: "summarized"`). This is the one exception to that rule. The provider's [documentation](https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration) says the setting "doesn't change what Claude generates, what you're billed, or the signature", so the frozen baseline stays the "before". We rely on the documentation; we haven't tested it with side-by-side runs.

## Consequences

- Run details show the summaries in order, between the searches and page reads.
- Runs recorded before this change, including all 135 baseline runs, still have none. They can't be added later.
- The logged lane settings are the same, so old and new runs stay in one group. To tell them apart, look for reasoning in the run's details.
- A summary is written by the provider from the agent's reasoning. Treat it as an account of the thinking, not a full record.
- Every other part of the request stays frozen.
