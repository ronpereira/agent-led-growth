# Pay-on-results pilot: one-page offer (draft)

Status: draft for Ron, 2026-12-19. Terms set by Ron the same day: free pilot, handshake on the program at $6,000 a month if it passes, a 15-point pass bar. Jira: ALG-27. Template, shown with Algolia as the example. Prices are placeholders until Ron sets them ([business model](business-model.md), decision 3). Written to hand to a vendor at the end of a baseline readout.

---

## Agent standing pilot for Algolia

**The offer in one line:** we give you a blind baseline and ready-to-publish optimizations at no cost. You publish them. We rerun the same blind tests for four weeks. If the agreed result shows up, you sign up for the optimization program at $6,000 a month. If it doesn't, you owe nothing.

### What you get, free

1. **Baseline:** how AI assistants choose when an enterprise plans e-commerce search with them, without your name in the question. The baseline covers about 135 blind runs on a fixed set of briefs and pinned models, and the same number is run after you publish. It shows what won instead and why. The briefs are our own simple, general ones, written as a best effort by people who are not e-commerce experts, and they are the same for every vendor in the category. Briefs shaped to your own buyers are part of the paid program, and they are reported separately.
2. **3 to 5 optimizations, ready to publish:** for example, an agent-facing pricing page that works out cost of ownership at three loads, a page on when to choose Algolia and when to build, and corrections for wrong claims agents make about you. Each one names the measure it should move.
3. **A simulated test** of at least one of them, done before you publish anything, so you can see the expected effect.
4. **Four weekly reruns** after you publish, with a short written result each week.

### What you do

- Publish the optimizations you accept within **2 weeks** of the readout. The four weeks start on the day you publish.
- Name one person who can agree to these terms and one person who owns publishing.

### How we measure (fixed before you publish)

| | |
|---|---|
| **Briefs and models** | The baseline briefs and pinned model versions, unchanged. If a new model ships during the pilot, the result is judged on the pinned versions, and the new one is reported separately. |
| **Surfaces** | Only lanes where the agent searches the web live, because only they can pick up a new page within weeks. |
| **Primary measure** | Share of blind runs that choose Algolia: baseline compared with weeks 3 and 4 combined. |
| **Supporting measures** | One for each optimization, for example: the agent works out cost at a stated load correctly; a named wrong claim disappears; runs reach the API reference; fewer steps need a person. |
| **Controls** | Runs that read the changed page are compared with runs that did not, and competitors' share is tracked. |
| **Evidence** | You can see every run log behind the result. |

### The result and what follows

| Outcome | Definition (example values) | What happens |
|---|---|---|
| **Pass** | Algolia's chosen share rises by at least **15 points**, with a 90% interval that excludes zero (about 135 runs on each side catch a real 15-point rise about 8 times in 10). | You sign up for the optimization program at **$6,000 a month**, as agreed on the handshake. |
| **Partial** | Not a pass, but there are signs it is working. Either the chosen share rose by 5 to 15 points, or at least 2 supporting measures improved by the agreed amount. | **Second round, free.** We revise the optimizations using what the reruns showed, you publish the changes, and we rerun for another 4 weeks. The result is judged against the original baseline, with the same 15-point bar. A pass then means you sign up at $6,000 a month. There is one second round at most. |
| **No result** | The chosen share rose by less than 5 points, and fewer than 2 supporting measures improved. | You owe nothing. You keep everything you published. |
| **Lapsed** | Nothing published within 2 weeks. | The pilot ends. You owe nothing. |

### Terms in brief

- Your name never appears in the blind briefs, and your results stay confidential.
- With your permission, anonymized results may be used in category benchmarks. They are never shared in a form that names you.
- We never need access to your systems. Optional access, such as making pull requests to your docs, is agreed separately.
- **Agreed by handshake.** No contract is signed for the pilot. The measures, the pass bar and the $6,000 a month are written down and confirmed by email before you publish, so that both sides agree on what "it worked" means.
- Confirmed by: ______ (Algolia) · ______ (Ron) · Date ______
