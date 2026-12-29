# Agent traffic to a vendor's pricing page: what we can and can't say

Date: 2026-12-29. Jira: ALG-16. Asked by Ron, who expects Algolia to ask how much agent traffic reaches its pricing page today.

## What changes for the vendor

The Algolia readout's fixes appendix gets a short box, "How much agent traffic reaches Algolia's pricing page", and section 4 links to it. The pilot page is unchanged.

## Findings

- **We can't see real traffic.** Only the vendor's own server or CDN logs can show it.
- **Our tests:** agents opened Algolia's main pricing page in 34 of 135 blind choice runs (batch ffe31663; same figure as the readout's "Read with care" note). That shows the page is part of how agents decide, not how much real traffic it gets.
- **Web scale, for scale only:** "User Action" fetches, where a page is opened live for someone using an AI assistant, were 3.53% of AI crawler requests in November 2026. The source is Cloudflare Radar, as reported by [TechnologyChecker](https://technologychecker.io/blog/ai-crawler-statistics), pulled on 8 December 2026. The same source warns that the figure moves a lot: on November days without a group of short-lived agents it averaged 1.00%, and Cloudflare revises earlier windows.
- **Why a log count may look small:** one agent visit can stand in for a buyer's whole comparison; agents often answer from search snippets without fetching the page; analytics tools can miss these visits.
- **How the vendor can check:** count 90 days of pricing-page visits by user agent, keeping these groups apart:
  - Someone asked an assistant (matters most): `Claude-User`, `ChatGPT-User`
  - Collecting for AI search: `Claude-SearchBot`, `OAI-SearchBot`
  - Collecting for training: `ClaudeBot`, `GPTBot`

  The sources are [Anthropic's crawlers](https://support.claude.com/en/articles/8896518) and [OpenAI's crawlers](https://developers.openai.com/api/docs/bots). Logs don't show who was a buyer, and some agents don't identify themselves.

## Second vendor

Nothing here is specific to Algolia. Any vendor can run the same log count for any page a fix changes, and it stays manual: the vendor pulls its own logs. A 90-day count before publishing, and the same count after, gives the pilot a real-world measure next to the simulated tests. It isn't part of the pass.
