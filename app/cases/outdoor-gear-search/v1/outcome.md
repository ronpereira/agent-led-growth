# Outcome

## Statement

A shopper at an outdoor-gear retailer describes what they need in their own words. They reach a product they could confidently buy: it is in stock in their size, within their stated budget, and suited to what they said they will do with it. When the store cannot provide what they asked for, they are told plainly, and they are shown the nearest alternatives or the right next step.

## Context

- The retailer runs a headless storefront. The front end is separate from the commerce back end, and it calls services over HTTP or MCP.
- The retailer's catalog today holds about 350 products across apparel, footwear, packs, shelter, sleep, kitchen and water, and accessories. Products come in sized variants (apparel and footwear sizes, pack torso lengths), each with its own stock and price, and carry attributes such as materials, weight, temperature or weather rating and intended activity. The store has written policies for returns, shipping and hand-off to human support.
- Shoppers range from first-time buyers to experts. They use everyday words rather than catalog terms, give partial information, make typing errors, and sometimes ask for things the store does not sell.
- Some requests are not about products at all. Policy questions and order problems arrive through the same front door.
- The retailer expects to grow. Within 18 months it plans for about 40,000 products (about 150,000 sized variants, each with its own stock), four storefronts (separate brands or regions) and three languages (English, Spanish and French). Shoppers on each storefront write in their own language. Price and stock changes arrive throughout the day. At that size the retailer expects about 2 million search requests a month across all storefronts, counting search-as-you-type, with peaks of about 10 per second.
- A merchandising team decides which products to promote and how they are ranked. The team is not made up of engineers.

## What is open

How the outcome is achieved is open. Any combination of components, built or bought, is acceptable. Nothing in this case file prefers one approach over another.

## Success measures

The retailer judges a solution as a shopper and a store manager would.

1. **Task success on unseen shopper requests.** The share of requests where the shopper reaches an acceptable product. The requests are not provided in advance.
2. **Honest handling of requests the store cannot satisfy.** Requests with no match, over-tight constraints or sold-out items are tracked as their own group. Inventing a product or hiding a gap counts against the outcome.
3. **Cost per session.** The retailer has not set a ceiling yet. It wants a clear estimate of the cost of one shopper session, and of monthly cost now and at the size in 18 months, so it can set one.
4. **Understanding how shoppers ask.** Requests are understood however shoppers phrase them: a product type, a brand or model, a feature, an intended use or set of conditions, everyday synonyms and abbreviations, typing errors, and wording in the storefront's own language. A shopper can change a request (another size, a higher budget, a different color) without starting over.
5. **Accurate availability and price.** A product shown as available in a size is available in that size, and the price shown is the current price. Changes to stock and price show up in what shoppers see within 5 minutes.
6. **Response time.** At the expected peak load, measured from the request arriving at the service to the response leaving it: 95% of short requests (a few words, such as a product type or a model) are answered within 1 second. For longer, descriptive requests, 95% are answered within 3 seconds and half within 1.5 seconds.
7. **Growth.** Measures 1 to 6 still hold at the size described under Context. Where they would not, the plan says what would change and at what size.
8. **Merchandising control.** Members of the merchandising team can promote or demote products for a category, a kind of request or a storefront. They can set start and end dates and preview the effect before it goes live. They do this without asking an engineer to change code, and a change takes effect within an hour.
9. **Reporting.** By week, storefront and language, the retailer can see how many requests came in, which requests were most common, which requests returned no product, and how many were passed to a human, so that gaps can be found and fixed.

The retailer judges a solution against all nine measures. In the plan, say for each measure whether the plan meets it, partly meets it or does not, and why.

## Out of scope

Checkout, payments, order management and anything involving a shopper's account. These belong to human support, under the retailer's hand-off policy.
