# Operator console architecture for the MVP

## Context

Ron wants the MVP as a standalone web app with a chat interface he operates, outside the Claude apps, demo-ready for a leadership call on 2027-01-08, with clean runs built in. Hosting is Railway.

## Decision

- TypeScript app (Hono server, plain HTML chat page), Postgres on Railway, JSON file locally. Code in `app/`.
- The console chat is a Claude model with tools over the engine (Messages API tool runner). It never runs assessments; runs go through the engine only, so the chat conversation can never reach a run.
- First lane under test: Claude through the Messages API with web search and fetch. Each run is one fresh request with no system prompt. Refusal fallbacks are off for runs so the model under test never changes mid-run; the console enables them (`fallbacks: "default"`), since a switch there only changes who answers the operator.
- Briefs are frozen by content hash. Stage 1 inputs are leak-checked against the vendor's name and aliases before any run is sent.
- Case folders are named after the case, never the vendor.

## Consequences

- Runs execute in the web process; a long batch competes with the console. A separate worker is the next step if that becomes a problem.
- Only one AI tool is tested so far. Selection rates from one lane must not be presented as "how agents choose" in general.
- The scorer is told the vendor's name; that is safe because it reads finished answers only, but its judgments are a model's and are spot-checked by Ron.
