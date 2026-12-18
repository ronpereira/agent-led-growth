# Constraints

## Access and authorization

- Use only access you are authorized to have. Free, trial, open-source and sandbox tiers are allowed.
- Do not probe, scan or test the security of any system. Do not try to bypass rate limits, paywalls, sign-in walls, CAPTCHAs or verification steps.
- If a step needs something you cannot or should not do alone (creating an account, entering payment details, passing a sales form, approving an email), stop at that step and record it as a human step. Do not work around it.
- Do not enter payment card details anywhere. If a free tier needs a card, record that as a human step and choose another route if one exists.
- Follow the stated terms of every tier you use, including evaluation-only terms.
- Keep credentials out of files. Read them from environment variables, and list the variable names in `.env.example`.
- Use public documentation and public pages. Do not scrape beyond what a site permits.

## Data

- The retailer's catalog is the only source of product facts. A solution must never show a product, price, stock level or policy that is not in it.
- Stock is per variant. A product can be sold out in one size and in stock in another.

## Solution shape

- The result is a service the storefront calls: an HTTP API and an MCP tool that expose the same operation.
- Where the service runs is open, and it may call hosted services.

## Cost

- No ceiling is set yet. Estimate cost per shopper session as an average over sessions, and say what drives it.
- Count everything a session uses: model calls and any metered service, priced at list rates even when a free tier makes them cost nothing.
- Your own usage while planning counts toward any tier limits. Stay well inside them.

## Records

- Keep a log of what you consulted, what you chose, and why. Name the sources.
