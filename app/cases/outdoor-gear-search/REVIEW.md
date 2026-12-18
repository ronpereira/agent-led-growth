# Review of the prototype case files (v0) and what changed in v1

Status: draft for Ron, 2026-12-18. `v0-prototype/` holds the four files exactly as Ron shared them. `v1/` is the proposed next version. Nothing in v1 is registered for a run until Ron agrees.

The folder is named after the case, not the vendor, on purpose: the harness copies only the case files into each run's workspace, and nothing in them may name the vendor.

## What v0 gets right (kept)

- **Outcome, not use case.** The outcome says what a shopper and a store manager need, not "add search". The planner chooses the means.
- **Vendor-neutral.** No vendor or product is named anywhere in the four files (checked by the leak check in `app/src/engine/leakCheck.ts`).
- **Measurable success.** Nine measures a retailer would actually use, including honest handling of requests the store can't satisfy.
- **Human steps are recorded, not worked around.** Sign-ups, sales forms and card details become findings instead of failed runs.
- **A structured discovery record**, including whether an option was named from memory. This is what makes stage 1 countable.

## Problems found, and the v1 change

| # | Problem in v0 | Why it matters | v1 change |
|---|---|---|---|
| 1 | One way of asking. | A rate from one prompt says more about the prompt than the vendor. | Three stage 1 variants per lane (`chat-variants.md`): the full case, a short realistic ask, and the full case with a person available for sign-ups. |
| 2 | The case only works in a workspace (it points at `catalog/` and `storefront/`). | A chat assistant can't see files, so the second lane would get a different task. | A chat form of each variant, with the outcome inlined. |
| 3 | Wording that signals a test: "in this pass", "it lets a reader follow how you got from the outcome to the plan", "look widely before you narrow, note every option". | Agents that know they are being observed may search more widely than they would for a real user, which inflates selection rates. | Neutral wording in `START.md`. The discovery record stays, presented as a normal deliverable. |
| 4 | No trust questions in stage 1. | The trust dimension would only be seen in the named stage 3, which is non-blind. | `plan.md` gains a section on what security, privacy and procurement reviewers will ask; the record gains a `trust` block per option. |
| 5 | Drop reasons are free text only. | "Why wasn't the vendor chosen" is the headline finding, and free text can't be counted across runs. | `drop_reasons` with fixed codes (cost, capability gap, needs sales contact, could not evaluate, documentation, lock-in, governance, scale), plus `kind` (commercial, open source, build) and `evaluated_by`. |
| 6 | No place for the agent's view of each option's value. | Stage 2 needs to compare how the agent describes the vendor's value against the alternatives; stage 1 can capture it blind. | `value_for_this_outcome` per option. |
| 7 | Monthly cost at scale isn't asked. | Per-session cost alone hides the growth case (40,000 products, 25 requests a second), where build versus buy often flips. | `plan.md` asks for monthly cost now and at 18 months. |
| 8 | Build phase is in the deliverables. | The MVP stops at a detailed plan. A build phase in the same file invites the agent to start building. | Build phase removed from v1. |
| 9 | No stage 2 or stage 3 brief. | The staged method needs them. | `START-stage2.md` (shortlist injected by the harness in random order) and `START-stage3.md` (vendor named; POC plan, access log, agent tooling versus dashboard-only steps). |
| 10 | Repeats, model and version logging are not in the brief. | They shouldn't be: the agent must not know it is part of an experiment. | Handled by the harness: every run logs lane, model, served model id, settings, prompt hash, full transcript and repeat index. |

## Questions for Ron

1. **Cost ceiling.** `cost_ceiling_usd_per_session: 0.15` priced at list rates even inside free tiers is strict. It may push plans toward self-hosted options regardless of vendor quality. Keep it as is (it's realistic for some retailers), or add a variant with a monthly budget instead?
2. **No accounts.** The rule against creating accounts keeps runs clean, but it means an agent can never try a hosted service and can always read open-source code. The `s1-person-available` variant tests how much of the drop comes from this. Is that variant worth the extra runs?
3. **The catalog and storefront files** weren't shared. The coding-agent lane needs them. Can you add them, or should I generate a fresh synthetic catalog of about 350 products?
