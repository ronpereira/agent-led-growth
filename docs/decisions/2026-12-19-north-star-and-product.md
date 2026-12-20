# North star measure and product framing

Date: 2026-12-19. Jira: ALG-40. Decided by Ron on PR 13.

## Context

The thesis states a mission (every SaaS vendor can see, and steer, how agents find, connect to and trust its product) and an MVP metric (3 of the first 10 baseline readouts lead to a further assessment within 90 days). Earlier drafts treated the assessment as the product. The defensibility work ([defensibility.md](../strategy/defensibility.md)) argued that the moat is what compounds across vendors, buyers and surfaces, and that the riskiest assumption is whether fixes move agents at all.

## Decision

1. **Product:** the optimizations are the product: recommendations the vendor carries out, and artifacts the system builds for the vendor to publish, shaped per surface. The assessment is the way in and the yardstick.
2. **North star measure:** proven lifts. Optimizations a vendor published that blind reruns, on real buyer briefs and across surfaces, showed moved its standing at a step of the cycle. The readout-to-assessment metric stays as the early commercial gate.
3. **Sequencing:** customer discovery in January comes before further build work after the 8 January demo, unless Algolia gives more direct feedback and is willing to pay for something. Surface lanes after the assistants lane: coding agents, then the services channel or suite studios.
4. **"Replace the RFP"** (prototyping candidate vendors against a buyer's brief) stays outside scope under the non-goal "not building solutions for customers"; a later bet.

## Consequences

- Offers and pricing (PR 12) are built around optimizations and their proof, not the assessment.
- Every recommendation and artifact is stored with the step and measure it should move and a rerun date, so lifts can be counted.
- The demo (PR 11) should show optimizations and the surface map, not only findings.
- The thesis text is unchanged; a line for it is suggested in defensibility.md section 7 if Ron wants it.

## Update, 2026-12-20

Ron, on PR 24: "real buyer briefs" in the north star is overstated. Proven lifts are measured on briefs written from public sources at first, and on vendor-validated briefs for later runs. See [demo-must-prove.md](../strategy/demo-must-prove.md).
