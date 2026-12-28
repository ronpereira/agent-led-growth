# Algolia Trust Center: security, privacy and compliance answers

This page answers the questions security, privacy and procurement reviewers ask about Algolia. Each answer links to the policy or article it comes from. If this page and a linked policy differ, the policy applies. Last checked: 28 December 2026.

## Encryption

- **In transit:** Algolia's API clients use HTTPS with TLS. TLS 1.0 and 1.1 are disabled.
- **At rest:** On Dynamic scaling infrastructure, Algolia encrypts all data at rest by default. On Classic infrastructure, encryption at rest is available through Algolia Vault, an optional add-on.
- **Backups and transfers between servers** are encrypted with AES-256.

Source: [Is my data encrypted and secured?](https://support.algolia.com/hc/en-us/articles/4406975260945-Is-my-data-encrypted-and-secured)

## Certifications and audit reports

- Algolia has SOC 2 and SOC 3 reports from an independent auditor, updated at least every 18 months.
- Algolia is certified to ISO 27001 and ISO 27017.
- Customers can review the most recent SOC 2 and SOC 3 reports under the Data Processing Addendum.
- Algolia's compliance article lists GDPR, CCPA, SOC 2, ISO 27001, ISO 27017 and C5 for these services: Search API, Dashboard, Analytics and Insights, Monitoring, Personalization, Shopify and Crawler. For any service not on that list, including Agent Studio, ask Algolia which reports cover it.

Sources: [Security measures](https://www.algolia.com/policies/security-measures), [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum), [Product compliance](https://support.algolia.com/hc/en-us/articles/4406981951889-What-is-Algolia-s-product-compliance)

## Penetration tests and bug bounty

Algolia runs regular independent penetration tests and has a public bug bounty program on HackerOne.

Source: [Is my data encrypted and secured?](https://support.algolia.com/hc/en-us/articles/4406975260945-Is-my-data-encrypted-and-secured)

## Signing in: two-factor and single sign-on

- **Two-factor authentication:** each user can turn it on in the Algolia dashboard, under Settings, with an authenticator app. There is no account-wide setting that requires every user to turn it on.
- **Single sign-on (SSO):** available on eligible committed plans.

Sources: [Two-factor authentication](https://support.algolia.com/hc/en-us/articles/4406975255697-Do-you-support-two-factor-2FA-authentication), [Single sign-on](https://support.algolia.com/hc/en-us/articles/4406975258641)

## Data Processing Addendum (DPA)

The DPA forms part of the subscription agreement, Algolia's Terms of Service. A subscriber enters into it by executing the agreement. It includes the EU Standard Contractual Clauses.

Source: [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum)

## Sub-processors

Algolia publishes its list of infrastructure and sub-processors. It gives notice before authorizing a new one, and a customer has 10 business days after the notice to object.

Sources: [Infrastructure and sub-processors](https://www.algolia.com/policies/infrastructure-and-sub-processors), [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum)

## Where data is stored

You pick a region when you create your account. Algolia has clusters in 16 regions. Free and pay-as-you-go plans have more limits on where they can be hosted.

Source: [Where are the clusters and servers located?](https://support.algolia.com/hc/en-us/articles/4406981912977-Where-are-the-clusters-and-servers-located)

## Security incidents

Algolia notifies the customer of a data incident without undue delay after becoming aware of it. The DPA does not set a number of hours. If you need a fixed time limit, raise it with Algolia before you sign.

Source: [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum)

## Deleting data when you leave

After the term ends there is a recovery period of up to 30 days. Algolia then deletes the data within a maximum of 90 days, unless the law requires it to be kept.

Source: [Data Processing Addendum](https://www.algolia.com/policies/data-processing-addendum)

## Customer data and AI training

- **NeuralSearch:** if a plan includes NeuralSearch, Algolia may use customer data to train NeuralSearch models, based on anonymized patterns. This does not include personal data.
- **Opting out:** a customer can opt out at any time in the dashboard. Data added after the opt-out is not used for training.
- **Generative features, including Agent Studio:** inputs and outputs are treated as the customer's own data under the agreement.

Source: [Product-specific terms](https://www.algolia.com/policies/product-specific-terms)

## AI model providers in Agent Studio

In production, Agent Studio uses the customer's own account with a model provider: Anthropic, OpenAI, Azure OpenAI, Google Gemini, DeepSeek or an OpenAI-compatible provider. The free GPT-4.1 option is for testing only. Review that provider's data terms as well.

Source: [Connect LLM providers](https://www.algolia.com/doc/guides/algolia-ai/agent-studio/how-to/llm-providers)

## Uptime commitment (SLA)

| Plan named in the SLA | Monthly guaranteed uptime |
|---|---|
| Starter Foundation, Base Foundation | 99.95% |
| Professional Foundation, Expert Foundation | 99.99% |
| Premier Platform Availability (KeywordSearch plans only) | 99.999% |

For the Elevate plan, Algolia's pricing page lists 99.99% availability and access to an enhanced SLA. The SLA itself does not name the Free, Grow, Grow Plus or Elevate plans. Ask Algolia which commitment applies to your plan before you sign.

Sources: [Service Level Agreement](https://www.algolia.com/policies/sla/), [Elevate plan](https://www.algolia.com/pricing/elevate)
