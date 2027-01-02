# How buyers use AI agents across the eight steps

Status: 2026-12-30. Jira: [ALG-69](https://peartree.atlassian.net/browse/ALG-69). Also a [Claude Doc](https://claude.ai/artifact/2ov1yMAb9GT9UgqNBLocKn) for reading and comments.

People use AI most to compare products and to write code. A person still makes nearly every buying decision. I found no evidence of agents trying, buying or renewing business software on their own at any scale.

Most surveys here count a person using a chatbot, not an agent acting alone. Where a source means agents, this says so.

## The eight steps at a glance

| Step | What people do today | Best number | Evidence |
| --- | --- | --- | --- |
| 1. Frame | Some decide to build a tool or feature instead of buying it | 32% skipped at least one purchase ([McKinsey](https://www.mckinsey.com/~/media/mckinsey/business%20functions/quantumblack/our%20insights/the%20state%20of%20ai/the-state-of-ai-in-2026-on-the-road-to-roi-aug-2026.pdf)) | Medium |
| 2. Discover | Many ask a chatbot, but few use it to find unknown vendors | 26% use AI to find new vendors ([6sense](https://6sense.com/buyer-experience-report-2026)) | Medium, and surveys conflict |
| 3. Evaluate | Comparing products, reading RFP responses, building the business case | 55% compare products with AI ([Forrester](https://www.forrester.com/blogs/zero-click-is-only-half-the-ai-story/)) | Strongest on the buying side |
| 4. Trial | Agents set up databases and accounts, mostly inside something a person already opened | 80% of new Neon databases are created by agents ([SiliconANGLE](https://siliconangle.com/2026/01/27/databricks-reports-finds-surge-ai-agent-adoption-despite-governance-bottlenecks/)) | Thin |
| 5. Integrate | People decide what to do, and agents write most of the code | People make about 70% of planning decisions, Claude about 80% of execution decisions ([Anthropic](https://www.anthropic.com/research/claude-code-expertise)) | Strong for coding, thin for business software |
| 6. Approve | Legal teams review contracts with AI, and people sign off | 18% of procurement teams have fully defined when AI can act alone ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-12-01-gartner-survey-finds-cost-is-where-ai-delivers-the-least-value-for-chief-procurement-officers)) | Medium, mostly vendor surveys |
| 7. Operate | Larger companies are scaling agents, but not in most functions | 40% of companies over $1B in revenue, 22% of smaller ones ([McKinsey](https://www.mckinsey.com/~/media/mckinsey/business%20functions/quantumblack/our%20insights/the%20state%20of%20ai/the-state-of-ai-in-2026-on-the-road-to-roi-aug-2026.pdf)) | Medium |
| 8. Renew or replace | Buyers say they would hand over routine renewals, and some replace tools with ones built with AI | 28% would let an agent handle routine renewals ([G2](https://www.g2.com/research/2026-buyer-behavior-report)) | Thin: willingness, not use |

## What this means for Agent Catalyst

These are my readings of the evidence, not findings from the sources.

- **Evaluate is the safest place to lead.** It has the most buyer use, and the checking is heavy. Of buyers who went to a vendor’s site to check what AI told them, 48% went to check pricing ([Forrester](https://www.forrester.com/blogs/state-of-business-buying-ai-shapes-the-journey-but-trust-drives-decisions/)).
- **The trust fix addresses a real delay.** IT security review is the most common cause of delay after a vendor is picked, at 39%, and 50% among enterprise buyers ([G2](https://www.g2.com/research/2026-buyer-behavior-report)). No source shows that a better trust page shortens it.
- **Don’t claim that agents overturn shortlists.** The winner was on the buyer’s first shortlist in 92% of purchases, and in 73% the buyer had been a customer of the winner before ([6sense](https://6sense.com/buyer-experience-report-2026)).
- **Don’t claim that agents run trials alone.** The large trial numbers come from databases, not business software.
- **The gap is an opening.** I found no published test of how agents choose business software such as CRM, search or finance tools. The tests I found cover developer tools.

## 1. Frame: build, buy or assemble

- **Skipping a purchase:** 32% say their organization decided against buying at least one product or feature because AI coding tools could build it. The question went only to organizations already using AI, 1,719 people in the full survey ([McKinsey, August 2026](https://www.mckinsey.com/~/media/mckinsey/business%20functions/quantumblack/our%20insights/the%20state%20of%20ai/the-state-of-ai-in-2026-on-the-road-to-roi-aug-2026.pdf)).
- **What coding agents do:** they build it themselves in some cases, 19% for Claude Code and 10% for Codex and Cursor in one test ([Armature, September 2026](https://armature.tech/blog/which-tools-coding-agents-install)).
- **Against:** when buyers abandoned an evaluation, only 13% built the tool in-house ([6sense](https://6sense.com/buyer-experience-report-2026)).
- **Defining the need:** only one in five buyers start with questions about requirements or process. Most start with a category or a competitor ([G2, March 2026](https://images.g2crowd.com/uploads/attachment/file/1776215/Answer-Economy-Report---Q1FY27.pdf)).

## 2. Discover: finding products

- **How many use AI at all:** answers run from 45% ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-05-20-gartner-survey-finds-sixty-nine-percent-of-b-two-b-buyers-turn-to-sales-reps-to-validate-ai-generated-insights), surveyed August to September 2025) to 81% ([6sense](https://6sense.com/buyer-experience-report-2026), November 2026).
- **The trend is unclear:** G2 shows chatbot use rising from about 60% to 71% in seven months ([G2](https://images.g2crowd.com/uploads/attachment/file/1776215/Answer-Economy-Report---Q1FY27.pdf)). 6sense shows it falling from 94% to 81% in a year.
- **The 51% in our thesis needs care:** G2 asked whether buyers start research in a chatbot more often than in Google. It doesn’t mean 51% of purchases start there.
- **New names do get through:** 33% told G2 they bought from a vendor they had never heard of before ([G2](https://images.g2crowd.com/uploads/attachment/file/1776215/Answer-Economy-Report---Q1FY27.pdf)).
- **Coding agents differ:** Codex searched the web in 94% of sessions and Claude Code in about 30%. All three agents picked the same tool in only 42% of comparisons ([Armature](https://armature.tech/blog/which-tools-coding-agents-install)).

## 3. Evaluate: comparing fit, cost and risk

- **Tasks given to AI:** comparing products 55%, researching products 54%, analyzing RFP responses 48%, building a business case 47% ([Forrester, February 2026](https://www.forrester.com/blogs/zero-click-is-only-half-the-ai-story/)). The page doesn’t say whether these are shares of all buyers or only of those using AI.
- **Tasks for agents:** comparing total cost of ownership and building shortlists lead at 51% each. G2 mixes people who use agents now with people who plan to ([G2, June 2026](https://www.g2.com/research/2026-buyer-behavior-report)).
- **Trust:** 48% ran into unreliable information, and 99% took steps to check what AI told them ([Forrester, December 2026](https://www.forrester.com/blogs/state-of-business-buying-ai-shapes-the-journey-but-trust-drives-decisions/), nearly 17,000 buyers).
- **Speed:** 85% said AI sped up buying, yet AI users reported longer purchases, 4.7 months against 4.3 (same survey). Harder purchases may simply attract more AI use.

## 4. Trial: trying it without a person

- **Databases:** agents went from 0.1% to 80% of new Neon databases in two years ([SiliconANGLE on Databricks, January 2026](https://siliconangle.com/2026/01/27/databricks-reports-finds-surge-ai-agent-adoption-despite-governance-bottlenecks/)). Many come from app builders such as Replit, where the user may not know Neon is involved ([WorkOS](https://workos.com/blog/init-fireside-recap-nikita-shamgunov-neon-databricks)).
- **Deployments:** Vercel says coding agents start more than half of its deployments ([Vercel](https://vercel.com/blog/agentic-infrastructure)).
- **Sign-up:** an agent can now open a Cloudflare account and pay through Stripe, but a person signs in and accepts the terms ([Cloudflare](https://blog.cloudflare.com/agents-stripe-projects)).
- **Where agents get stuck:** in a test on live consumer sites, bot checks caused 17% of failures and logins 6.5%. Giving up or running out of time caused about 48% ([ClawBench](https://huggingface.co/datasets/ubowang/claw-analysis-data/blob/main/analysis_report.md)).
- **Missing:** nobody I found reports how many trials agents start, or how many become paid.

## 5. Integrate: planning, choosing components, building

- **Use:** 59% use agents at work, up from 31% in 2025. 63% rarely or never let them run without supervision ([Stack Overflow, May 2026](https://stackoverflow.blog/2026/05/27/agents-on-a-leash-agentic-ai-remains-mostly-monitored-at-work), 1,100 people).
- **Who decides:** the 70% and 80% split comes from about 400,000 Claude Code sessions. 14% of sessions were planning or exploring ([Anthropic](https://www.anthropic.com/research/claude-code-expertise)).
- **Choosing components:** 12.2% say recommendations from AI agents or coding tools are already a top factor in choosing APIs ([Postman, November 2026](https://blog.postman.com/the-2026-state-of-the-api-report-agents-are-in-production-and-most-apis-arent-ready/), 8,953 people).
- **New components are rare:** only 1.3% of 26,760 code changes written by agents added a new dependency ([arXiv, January 2026](https://arxiv.org/html/2512.11589v2)). Most agent work happens on an existing stack.
- **Documentation:** agents made 66% of measured traffic to docs sites hosted by Mintlify in July 2026 ([Mintlify](https://mintlify.com/blog/state-of-docs-traffic)). That compares agent requests with human page loads, mostly on developer products.
- **Vendors lag:** 13.2% say their APIs are fully ready for agents ([Postman](https://blog.postman.com/the-2026-state-of-the-api-report-agents-are-in-production-and-most-apis-arent-ready/)).

## 6. Approve: security, legal and procurement

- **Legal:** 52% of in-house legal teams use or are evaluating AI for contract review ([LegalOn, January 2026](https://www.businesswire.com/news/home/20260112080673/en/LegalOn-Report-Finds-AI-Adoption-in-Contract-Review-Doubles-Year-Over-Year), 452 people).
- **How far agents may go:** 47% would let an agent research and recommend while people decide. 9% would let it buy within set limits, and 2% without approval ([G2](https://www.g2.com/research/2026-buyer-behavior-report)).
- **Real cases:** Walmart’s AI agrees supply terms for low-margin repeat items without human approval ([MIT](https://ctl.mit.edu/news/how-ai-reshaping-supplier-negotiations)). In software, Cribl uses an agent to find overpayment and draft emails asking for lower prices ([The Information](https://feature.theinformation.com/articles/agents-learn-haggle-prices-software-vendors)).
- **Agent access:** 49% of IT and security leaders call audit trails critical before agents go live ([Okta, February 2026](https://www.okta.com/newsroom/articles/enterprise-buyer-survey-ai-agent-security/), 150 people, vendor survey).
- **People still overrule:** 49% say their CFO reversed an approved deal in the past year ([G2](https://www.g2.com/research/2026-buyer-behavior-report)).

## 7. Operate: agents using the product

- **Live use of APIs:** one in four organizations run agents that use APIs in production ([Postman](https://blog.postman.com/the-2026-state-of-the-api-report-agents-are-in-production-and-most-apis-arent-ready/)).
- **What it looks like for one vendor:** PostHog’s agent connection handled 63 million calls in 90 days. Error rates ran from 2% to 5.7% depending on the agent. In a month, agents created 252,000 reports and people created 99,000 in the web app ([PostHog](https://posthog.com/blog/how-ai-agents-behave)).
- **Vendors are putting up gates:** SAP restricts outside agents ([BankInfoSecurity](https://www.bankinfosecurity.com/explained-sap-rewrote-its-third-party-api-policy-a-31727)) and ServiceNow charges per operation ([UC Today](https://www.uctoday.com/productivity-automation/enterprise-software-giants-are-changing-the-rules-on-ai-agent-access/)). HubSpot’s connection was still free in September ([SaaStr](https://saastr.com/almost-every-pre-ai-vendor-we-use-is-raising-prices-for-agent-access-they-may-be-building-an-agentic-death-spiral)).

## 8. Renew or replace

- **Renewals:** G2 says of agents triggering renewals that the shift hasn’t happened yet ([G2](https://www.g2.com/research/2026-buyer-behavior-report)).
- **Replacing:** 21% of 300 companies replaced vendor software, at least in part, with tools built with AI. Reports and dashboards went first ([IT Brief on IncQuery, December 2026](https://itbrief.com.au/story/incquery-finds-21-of-firms-replace-vendor-software)).
- **Against:** average software spend rose 8% and the number of apps stayed flat ([Zylo, 2026](https://zylo.com/saas-management-index/)).
- **A warning case:** Curative, a health insurer, dropped Salesforce for its own build, and now spends more than twice its expected savings on AI ([VentureBeat](https://venturebeat.com/technology/the-saaspocalypse-has-winners-snowflake-databricks-and-crowdstrike-soar-while-buyers-cut-customer-service-and-design-software)).

## How far to trust this

- **Many publishers sell something related.** G2, 6sense, Postman, Mintlify, Armature, LegalOn, Okta and Zylo all benefit from their findings. Gartner, Forrester and McKinsey are more independent, though they sell advice.
- **Survey numbers can’t be combined.** Each asked different people a different question.
- **Check before quoting.** I read the pages through a tool that extracts text, and rechecked the numbers in the table at their source. Confirm the exact wording on the page before putting a number in front of a vendor.
- **Not found:** AI use in security questionnaires from an independent source, how often agents’ integrations fail in real use, and how many agent projects are cancelled. Gartner’s often-quoted 40% is a 2025 forecast.
