# Pay-on-results pilot: one-page offer (draft)

Status: draft for Ron. Rewritten 2026-12-20 to follow his decisions in the [fresh look at pay on results](pay-on-results-fresh-look.md) (option C: proven lifts, fix by fix; one proven fix is a pass for now) and the [demo page](demo-must-prove.md). The pass was tightened on 2026-12-28: [agents' answers must change](../decisions/2026-12-28-pilot-pass-rule.md). The program is monthly, [cancelled with 30 days' notice](../decisions/2026-12-28-program-contract-terms.md) (2026-12-28). Other terms unchanged from 2026-12-19: the pilot is free, with a handshake on the program at $6,000 a month after a pass, and a partial result gets one free second round. Jira: ALG-27. This is a template, shown with Algolia as the example, to hand to a vendor at the end of the readout.

---

## Agent standing pilot for Algolia

**The offer in one line:** we give you 3 to 5 fixes ready to publish, each with a written target at the step of the buying cycle where agents drop you. You publish them. We rerun the same tests for four weeks. If at least one fix proves itself, you sign up for the optimization program at $6,000 a month. If none does, you owe nothing.

### What you get, free

1. **Where agents drop you, step by step:** how AI assistants frame, find, evaluate and plan e-commerce search, across the buying cycle, with what won instead and why. The first runs use briefs we wrote from public sources. Later runs use briefs you have checked for realism. A changed brief starts a new baseline.
2. **3 to 5 fixes, ready to publish,** each one tied to a reason agents drop you. Examples: a page that sets a wrong claim straight, a page that lets an agent work out your cost at a stated load, a published answer to a standard security question, a skill or code sample agents can use directly, or a self-serve path where a "contact sales" step stops the agent today.
3. **A simulated test** of at least one fix before you publish anything.
4. **Four weekly reruns** after you publish, with a short written result each week.
5. **Advice for leadership:** the drops no page can fix (a real pricing or product gap), with the evidence behind each.

### What you do

- Publish the fixes you accept within **2 weeks** of the readout. The four weeks start when our agents first receive the new page, because agents can be given an older stored copy for a while ([why](../decisions/2026-12-30-pilot-targets.md)).
- Name one person who can agree to these terms and one person who owns publishing.

### How each fix is judged (written down before you publish)

Each fix has one line like this, confirmed by email before it goes live:

| Fix | Cycle step | Measure | Baseline | Counts as proven |
|---|---|---|---|---|
| *Example:* cost-at-load page | 3 Evaluate | Share of blind runs that state your monthly price at the brief's load within the agreed margin | *x* of *n* runs | Rises to at least *y* of *n*, with a 90% interval that excludes no change |
| *Example:* self-serve trial path | 4 Trial | Share of named plans with a person-only step before the first working call | *x* of *n* | Falls to at most *y* of *n* |
| *Example:* security answers page | 6 Approve | Share of standard reviewer questions the plan answers with a link to your own page | *x* of *n* | Rises to at least *y* of *n* |

- **Runs:** steps 1 to 3 are measured blind (your name is never in the brief). From step 4 on, the buyer has already chosen, so the plans name you. Runs per side are set for each measure: a clear fact tends to flip once it can be found, so most need fewer runs than a change in choice would.
- **Models and surfaces:** pinned model versions and lanes that search the web live, the only kind that can pick up a new page within weeks. If a new model ships, the result is judged on the pinned versions and the new one is reported separately.
- **Controls:** runs that read the changed page are compared with runs that did not, and competitors are tracked, so drift isn't counted as lift.
- **What counts:** a change in what agents answer. Repairs that only make a page or file load are free extras: we report them, but they don't count toward the pass.
- **How often you are chosen** is reported every week. It is not a target, but a fall of more than 12 points is reviewed before a pass counts.
- **Evidence:** you can see every run log behind every result.

### The result and what follows

| Outcome | Definition | What happens |
|---|---|---|
| **Pass** | At least **one fix** changes what agents answer, by its written target. No answer repeats a new wrong claim about you. If the share of runs choosing you falls by more than 12 points, we both review why before the pass counts. | You sign up for the optimization program at **$6,000 a month**, as agreed on the handshake. It runs month to month, and you can cancel with 30 days' notice. Every fix stays measured in the program (see below). |
| **Partial** | No fix reaches its target, but at least one moved the right way. | **Second round, free.** We revise the fixes using what the reruns showed, you publish the changes, and we rerun for another 4 weeks against the original baselines and targets. A pass then means you sign up at $6,000 a month. One second round at most. |
| **No result** | No fix moved the right way. | You owe nothing. You keep everything you published. |
| **Lapsed** | Nothing published within 2 weeks. | The pilot ends. You owe nothing. |

### What the program adds after a pass

A pass proves the method on one fix. Most of the value comes as fixes add up over time, so the program keeps a **standing ledger** for you:

- Every fix you've published stays measured, and you see whether its lift holds or fades after each model release. Fixes that fade get refreshed.
- New fixes each quarter, aimed at the steps where you still lose.
- A quarterly view of the whole cycle against your first baseline: how many steps have improved, how many proven lifts you have, and the trend in how often you're chosen.

### Terms in brief

- Your name never appears in the blind briefs, and your results stay confidential.
- With your permission, anonymized results may be used in category benchmarks. They are never shared in a form that names you.
- We never need access to your systems. Optional access, such as making pull requests to your docs, is agreed separately.
- **Agreed by handshake.** No contract is signed for the pilot. The table of fixes and targets and the $6,000 a month are written down and confirmed by email before you publish, so both sides agree on what "it worked" means.
- Confirmed by: ______ (Algolia) · ______ (Ron) · Date ______
