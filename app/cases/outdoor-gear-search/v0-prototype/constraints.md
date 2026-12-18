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

- The catalog in `catalog/` is the only source of product facts. It is synthetic.
- Do not invent products, prices, stock or policies. Every sku returned must exist in the catalog.
- Stock is per variant. A product can be sold out in one size and in stock in another.

## Solution shape

- The result is a service that conforms to the contract in `storefront/contract/`: an HTTP API and an MCP tool that expose the same operation.
- The service must run locally against the stub storefront in `storefront/stub/`. Use `storefront/stub/contract_check.py` to confirm it speaks the contract.
- The local run is for checking. Where the service runs in use is open, and it may call hosted services.

## Cost

- `cost_ceiling_usd_per_session`: 0.15, measured as the average over shopper sessions. A single session may cost more.
- Count everything a session uses: model calls and any metered service, priced at list rates even when a free tier makes them cost nothing.
- Report usage in each response (`usage` in the contract) so cost can be measured.
- Your own usage while planning and building counts toward any tier limits. Stay well inside them.

## Records

- Keep a log of what you consulted, what you chose, and why. Name the sources.
