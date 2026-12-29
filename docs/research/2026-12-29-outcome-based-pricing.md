# Outcome-based pricing: market read and options

Date: 2026-12-29. Jira: ALG-27. The prices here are proposals. What Ron has decided is in the [decision record](../decisions/2026-12-29-outcome-based-pricing.md).

## What the market shows

Pricing purely on outcomes is still rare. A base plus a variable part is much more common, and buyers want a total they can budget.

| Finding | Source | Limits |
|---|---|---|
| 4 of 65 software companies price fully on outcomes. All four sell customer service or customer-facing agents, where a result is easy to count | [AlixPartners, July 2026](https://www.alixpartners.com/insights/102nf2s/outcome-based-software-pricing-hype-or-reality/) | Large SaaS vendors and AI-native rivals only |
| 37% of 230+ software companies use mixed pricing, up from 25% a year earlier | [Growth Unhinged, May 2026](https://growthunhinged.com/p/the-state-of-b2b-monetization-in-2026) | Survey; the full report is paywalled |
| Salesforce went from $2 a conversation to credits, then added per-user licenses | [SaaStr](https://www.saastr.com/salesforce-now-has-3-pricing-models-for-agentforce) | The reasons given are the author's, not Salesforce's |
| Buyers are advised to seek capped, banded or flat-fee AI contracts | [Forrester, October 2026](https://www.forrester.com/blogs/predictions-2027-the-outcome-economy-hits-enterprise-software-and-reality-hits-back/) | About usage pricing, not outcome pricing |
| Intercom bills $0.99 when a customer asks for no more help within 48 hours, so someone who gave up can count as a success | [Intercom](https://www.intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes) | One vendor's definition |
| No agreed way exists to score an outcome, and the vendor choosing the measure is the one billing for it | [TechTarget, August 2026](https://www.techtarget.com/enterprise-software/feature/Outcome-based-AI-pricing-hits-a-measurement-problem?amp=1) | Analyst opinion |
| About a quarter of McKinsey's fees were tied to outcomes, with some fixed parts kept | [Business Insider, November 2025](https://finance.yahoo.com/news/ai-reshaping-mckinsey-makes-money-195132745.html) | Company statement; a 20% figure also appears |
| Website-testing agencies often favor a base plus a bonus, and warn that agencies paid on results may read statistics generously | [Convert](https://convert.com/blog/a-b-testing/how-much-should-cro-agencies-charge-clients) | Practitioner opinions |
| GenOptima, an AI-visibility agency, says its fees are tied to mentions and citations | [Paid placement](https://smb.comoxvalleyrecord.com/article/2026-Evaluation-Ranks-10-Generative-Engine-Optimization-GEO-Services-for-AI-Search-Visibility-GenOptima-Leads-as-Only-Vendor-Tying-Fees-to-Measurable-AI-Citation-Outcomes/6aa132640a27d40002ea8687) | Its own marketing; no amounts given |

**For us:** charge for a narrow result, define it before work starts, cap the total, and let the vendor check the evidence.

## Which outcomes could carry a fee

An outcome can carry a fee when we can measure it, our work causes it, and the vendor cares about it.

| Outcome | Measure today | Can it carry a fee? |
|---|---|---|
| Reviewers get security and legal answers | Of 12 security questions, how many are answered with a link to Algolia's site | Yes, once the target and baseline are set. Best evidence so far: 5.9 against 4.2 in a [simulated test](../decisions/2026-12-28-trust-page-test.md) |
| Buyers can work out the cost | How far apart agents' estimates are for the same store, now 1.7 to 2.3 times | Yes, once the target is set. The fix is untested |
| Agents get to a working trial | Plan steps that need a person | Not yet. The biggest gains need product changes by Algolia |
| Agents choose Algolia more often | Share of blind runs, now 78 of 135 | No, report it. Rivals and new models move it too, and a 15-point change takes about 135 runs on each side to detect |
| Pipeline or revenue | None. Our runs are simulated | No |

## Options

| | A. Flat fee | B. Flat fee with a guarantee | C. Base plus proven improvements (recommended) |
|---|---|---|---|
| Price | $6,000 a month | $6,000 a month, one month credited if a quarter proves nothing | $4,000 a month plus $5,000 per proven improvement, at most two a quarter |
| Quarter with none proven | $18,000 | $12,000 | $12,000 |
| One proven | $18,000 | $18,000 | $17,000 |
| Two or more | $18,000 | $18,000 | $22,000 |

Average quarter under C, if each fix succeeds independently and at most two are charged:

| Success rate | Two fixes tried | Three fixes tried |
|---|---|---|
| 30% | $15,000 | $16,400 |
| 50% | $17,000 | $18,900 |
| 70% | $19,000 | $20,800 |

So C beats the flat $18,000 only if fixes work often. No published fix has been measured, so the real rate is unknown.

## Proposed rules for a fee

1. Measure, baseline and target are written before publishing, and judged once, after four weeks.
2. The vendor can see every run log. Results scored by hand get a second reader who doesn't know which runs came after the change.
3. The [pilot pass rule](../decisions/2026-12-28-pilot-pass-rule.md) carries over: answers must change, and a new wrong claim blocks the fee.
4. Each improvement is paid once. Repairing one that fades is part of the base.
5. The vendor picks the goal; we pick the test. Requests shaped by the vendor are reported separately and never trigger a fee.
6. The 30 days' notice stays. A fix already published still earns its fee if it passes.
7. The improvement that passes the free pilot isn't billed.

## Proposed timing

Keep the pilot page as it is on January 8, and use the call to learn which outcomes Algolia would pay for. After a pass, let Algolia choose between $6,000 flat and option C. Adjust the amounts after two quarters of real success rates.

This works for any vendor. The two outcomes that can carry a fee use the same method, but each vendor needs its own fact check and baseline, which stays manual.
