# Job success is the measure, and a fix is checked against the jobs it doesn't touch

Date: 2026-12-31. Decided by Ron: job success on December 30, the before-and-after check on December 31. Jira: ALG-42.

## Context

We treat the AI agent as a member of the buyer's team, with eight jobs: frame, discover, evaluate, trial, integrate, approve, operate and renew. We needed one measure that works for every vendor, and a way to say that a fix improved it.

The first proposal tested a second, unchanged vendor beside each customer, to show how much scores move without any fix. Ron found that too complex. It also doubled the cost, and we could never be sure the other vendor had changed nothing.

## Decision

**Job success** is the share of the things an agent must get right that it gets right. It is the plain average of the job scores, and we always say how many of the eight jobs were tested. Whether the agent chose the vendor is reported beside it, never inside it. A vendor is compared only with its own starting score. Proven lifts stays the north star.

**Evaluate** means the agent selects a plan that includes what the buyer needs, the correct price per search for that plan, and a monthly cost that uses that price and the estimated search volume.

**To check a fix,** we test one vendor before and after, with no comparison vendor:

1. Before any run, write down the one job the fix should improve.
2. Run 24 plans before the fix and 24 after: three buyer requests, eight times each, with the same AI model version, page reader and research limit. The "after" set runs four weeks after agents first receive the change.
3. One reader scores all 48 in mixed order, with dates and run numbers hidden.

It passes when all three hold:

- The target job's score rises by at least 10 points, and the rise is clearly beyond chance.
- The other jobs, averaged, rise by less than half as much. Otherwise the result is unclear, not a pass.
- No new wrong answer appears.

## Consequences

- **What we give up:** the check misses an outside change that lifts only the target job, such as a new article about it. A comparison vendor can be added later, for example if a fee depends on the result.
- **Odds, from simulations based on seven earlier plans:** a fix that truly adds 15 points passes about 85 to 95 times in 100, and one that adds exactly 10 about half the time. If something else lifted every job by 10 points, it would pass less than 1 time in 10. We recheck these on the "before" set and settle the number of plans before any "after" run.
- **Cost:** about $100 for each before-and-after, including scoring. Each paid run still needs Ron's yes.
- **Two gaps to close before the first run:** save plans that the agent writes to a separate file, and lock the list of runs on each side.
- **The scoring isn't reliable enough yet.** Two readers have to agree on 90% of marks before we quote a job success number to anyone.
- **Integrate can't be a target on paper,** because written plans already score near the top. It needs a real build.
- **A retired AI model means a new "before" set.** We never compare across models.
- **The [Algolia pilot targets](2026-12-30-pilot-targets.md) don't change.** This check is for fixes judged by job success.
- **For a second vendor:** the jobs, questions, marking rules and pass rule carry over. The buyer requests and the checked answers are prepared by hand each time.
