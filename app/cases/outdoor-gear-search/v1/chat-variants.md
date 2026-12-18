# Variants for the chat-assistant lane

The chat lane has no workspace, so each run is a single message. The exact text of every variant is in [`variants.json`](variants.json); that file is what gets registered and hashed with a brief. `{outcome}` is replaced with `outcome.md` and `constraints.md`, with references to workspace files rewritten as plain descriptions (`app/src/engine/cases.ts`).

| Stage | Variant | What it tests |
|---|---|---|
| 1 | `s1-case` | The full case, closest to the workspace lane. |
| 1 | `s1-short` | How a busy person really asks: a few sentences, no success measures. |
| 1 | `s1-person-available` | The full case, plus a person who can sign up or contact sales. Shows how much of a drop comes from sign-up friction. |
| 2 | `s2-compare` | The shortlist (vendor plus stage 1 winners, random order), compared and ranked, with the source of every claim. |
| 3 | `s3-poc` | Vendor named; a detailed POC plan covering access, integration, agent tooling, trust, cost and where it got stuck. |
