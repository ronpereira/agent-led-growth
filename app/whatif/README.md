# Test pages

Each folder here is one draft page for one vendor. The app offers each as its own lane, `claude-whatif-<folder>`, for a simulated with-and-without test. Nothing here is published. The method and rule are in the [decision record](../../docs/decisions/2026-12-28-trust-page-test.md).

## How a second vendor uses this

No code changes. Add:

1. The vendor, in the console.
2. A folder with `page.md` (the draft, using only facts the vendor publishes) and `whatif.json` (the vendor, its site, the addresses the draft replaces, its published facts for each question in `trust-questions.json`, and any `extraQuestions` of its own). If the vendor publishes nothing on a question, say so in the facts.
3. An experiment file in that vendor's case, with its own buyer situations and a `whatif` factor, like `s3-trust-page-whatif.json`.

The app refuses a page with missing facts, and refuses to run a page against another vendor's questions.

## Reading ordinary rollout plans

`score_rollout_trust` puts the same questions to rollout plans that were run without any draft, so a pilot has a count from before the vendor publishes. It takes every full run of one brief queued before a date, never a chosen list. `rollout_trust_results` is free and shows the counts and which runs they came from.

A second vendor uses it with no code changes: it needs the folder above and rollout runs of its own. A person still picks the brief and the date. Don't compare these counts with the simulated test, which opens pages with a different reader.

## What stays manual

- Researching the facts and drafting the page. An agent can draft both with sources, but a person checks them, because a wrong fact gives a wrong score.
- Rechecking the facts when the vendor changes its pages.
- Ron's review of the draft before any paid run.

## Limits

- Trust pages only. The scoring counts reviewer questions answered in rollout (stage 3) plans, 12 or more on each side. Another kind of page needs its own measure.
- Claude only. It can't run inside the ChatGPT, Gemini or Claude apps, and another company's models would need their own lane.
