# Every new type of test must work for a second vendor

Date: 2026-12-28. Ron approved this rule and the change to the trust page test. Jira: ALG-46, ALG-59.

## Context

Ron asked how we avoid building kinds of test that can't be part of the scaled product. The trust page test was built for Algolia: the app could hold only one test page, and the reviewer questions sat in Algolia's own file. The thesis says the engine has to scale beyond Ron's own time.

## Decision

Before building any new type of test, write down two things:

1. How a second vendor would use it: which files, which settings and any code.
2. What stays manual for each vendor.

If it only works for one vendor, don't build it. The rule is in `AGENTS.md`, so coding agents see it before they start.

The trust page test was changed to meet the rule before any run: each page is a folder of files, 11 of the 12 questions are shared by every vendor, and the app refuses to run a page against another vendor's questions. `app/whatif/README.md` holds the two answers for it.

## Consequences

- SnapLogic (ALG-51) is the first real check that the trust page test carries over. Until then, this is shown only by an automated test with a made-up vendor.
- Researching a vendor's facts and drafting its page still need a person's check.
- The test covers trust pages and Claude only. A pricing page needs its own measure.
- The page swap is an optional check before a vendor publishes. The main proof is still rerunning the same questions once the fix is live, which needs no swap.
