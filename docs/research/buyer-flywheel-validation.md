# Buyer-side flywheel: checked against this week's calls

Status: 2026-12-18, partial. Jira: ALG-40. Tests section 5 of [defensibility](../strategy/defensibility.md) (ideas A to F: buyers trade their RFPs or planning prompts for something we give them). Ron asked for it to be checked against this week's calls with John Duncan and Sajid.

## Sources

| Call | What was read | Limits |
|---|---|---|
| John Duncan (co-founder and CEO of 64Labs, a Salesforce Commerce Cloud agency), 15 December 2026 | "Carry: John Duncan Call Record and Hypotheses (2026-12-15)" in Ron's Drive, a record made on 17 December from the full transcript Ron pasted in; and Ron's own notes "Agenteering" (Drive). Both read whole. | The transcript itself (an Attio link) blocks automated reading, so this works from the record of it. Everything is John's own statement about his practice, or his prediction: one practitioner, one corner of the market. Letters (A3, B4…) point to sections of that record. |
| Sajid | Not found. Drive search for "Sajid" and spelling variants, and the project's uploaded files, found nothing. | Waiting on Ron for where it is. |

## Against each idea (John's call only)

| Idea | What John said | Verdict |
|---|---|---|
| **Buyers already run their RFPs and planning through AI** (premise of A) | Yes, but the one doing it was the **agency**, not the enterprise buyer. He gave Claude a partner's email plus the client's discovery and RFP documents; in about 15 minutes it produced a difficulty assessment, a priced scope and a client-ready artifact, and recommended components (tax, search, payments, product information) he did not ask for (A3, B1). | **Supported, with a twist:** the RFPs and planning prompts we want sit with agencies and implementers, at least in commerce. |
| **A. "Check your AI" second opinion** | He rarely questions Claude's judgement (Ron's notes), treats its estimates as good enough and no worse than his own (A5), and uses its output for sales, not final decisions (B3). But he does override it when it leaves out vendors he thinks belong (B3), a vendor he knows was missing from its first wave (B2), and shortlists are "the three or four names everyone already has"; cutting through that is the agency's value (B4). | **The accuracy pitch is weak; a widening pitch is stronger.** Practitioners like John are not worried about verifying AI. They would value seeing what the agents leave out, and a shortlist that goes beyond the usual names. |
| **Bigger version of A: replace the RFP** (new, from John) | He predicts the RFP will be replaced by a brief: each candidate vendor's product is prototyped against it, tested the same way, and the buyer talks price with two or three; months become a week (D1). His suggestion for Ron: own the accounts, sandboxes, platform connections and vendor agreements in advance, so a client can see four search vendors built on its own catalog and pick without a sales call (D2). "RFP assessment becomes the product… get rid of the RFP" (Ron's notes); that is where "there's money" (D2). He said the hard part is accounts, connections and sandboxes. | **The strongest buyer-side pull we have heard,** and it is a real two-sided network effect: more vendors pre-arranged makes it worth more to buyers, more buyers makes vendors need to be in it, and each brief is the real use case we want. But it collides with two thesis lines (below). His idea, untested; who pays was not discussed. |
| **B. Outcome loop** | Not discussed. One relevant point: buyers often choose because someone used the product at a previous job (B4), so the funnel we measure may predict only part of the final decision. | **Not tested.** Reason to want outcome data, not evidence that buyers would give it. |
| **C. Verified fact layer agents read** | Vendors should make themselves easy for the models to understand: how they work, which cases they solve, which they are not right for (C2). Partners should seed the agency's own internal Claude, and vendors should give agencies a connector (C3). Every vendor says yes to every RFP question (B4), so self-reported answers carry little signal. | **Supported in direction, different in route:** the first place agents read vendor facts may be the agency's own Claude, through a connector, not a buyer's agent. |
| **D. Partners who hold buying tasks** | 64Labs is exactly this: it holds clients' discovery and RFP documents, runs a free readiness assessment for clients, and makes interactive artifacts instead of decks (A3, A4). | **Best supported idea.** Agencies are the natural first source of real briefs, and a channel. |
| **E. Investors, F. agent builders** | Not discussed. | Not tested. |
| **The fix library (section 2b)** | Skeptical that vendors can influence Claude's choice at all (C1). On Ron's prototype (Claude dropped Algolia because it needed human steps and built on open source instead), he said it was "not extreme enough" (D3). | **A warning for the core flywheel:** one practitioner doubts fixes move agents. Reruns after real changes are the only way to settle it. |

## What it changes

1. **Lead the buyer side through agencies, not enterprise buyers.** Offer agencies a second opinion that widens the shortlist (what agents choose blind across tools, what they leave out, where each vendor stalls) on the client briefs they already run through Claude. In return, the anonymized brief joins the use-case catalog.
2. **Treat "replace the RFP" as the biggest version of the idea, and decide it on purpose.** Pre-arranged vendor sandboxes plus agent-built prototypes for a buyer's brief is the strongest flywheel heard so far. It conflicts with the thesis non-goal "not building solutions for customers" and with stage 3 ending at a plan. A middle path: we prototype nothing for buyers, but we measure, for each vendor, whether an agent *could* get from a brief to a working prototype without a person (the trial step), which is what such a bake-off would need.
3. **Independence is now a live question.** An agency that sells independence (John's own description) may not trust an assessment paid for by vendors; this was on the call list (H8) and not discussed. It matters more once buyers and agencies use our output.

## Still open

- The Sajid call.
- Whether enterprise buyers (not agencies) would trade briefs for anything: not covered by John's call.
- Who would pay in John's bake-off model: buyer, vendor, or agency.
