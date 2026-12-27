# How we count why agents choose a vendor

**Context.** The rubric sorts reasons for dropping a vendor into fixed types, but not reasons for choosing it. It keeps one short note per product instead. So the readout can say why Algolia loses across all 135 blind baseline runs, but not why it wins in 78 of them.

**Decision.** Read each finished answer once more and record every strength it states for the vendor, in fixed types (`app/src/engine/strengths.ts`).

- **The question is the same for every run, chosen or not.** Losing runs praise Algolia too: run e1cacf29 credits it with "excellent tools and analytics" and picks Doofinder. Reading both groups shows which strengths go with being chosen. Which runs to pay for is the operator's call; the tool can read only the runs that chose the vendor.
- **Every strength needs a quote**, and code checks it is in the answer. Strengths without one are kept for review and never counted.
- **It is a separate pass, not a rubric change**, so the existing scores and the frozen baseline stay as they are.

**Consequences.** It costs about $0.07 a run (an estimate from the average scoring cost). The result is what answers say, so it shows which stated strengths go with a win, not what caused it. Changing the types means a new version and paying for the read again.
