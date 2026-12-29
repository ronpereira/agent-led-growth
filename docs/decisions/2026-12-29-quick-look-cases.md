# Quick-look cases for three more vendors

Date: 2026-12-29. Jira: ALG-68. Status: prepared; no runs have been made or approved.

## Context

Ron wants a small finding for each of Opkey, Threekit and ketteQ, possibly before reaching out to them. ketteQ sells mainly to companies that use Salesforce, and its concern is that agents choose products that aren't listed on Salesforce's marketplace.

## Decision

- One case per vendor, named after the buyer's problem: `fusion-update-testing` (Opkey), `product-configurator` (Threekit), `industrial-parts-planning` (ketteQ). Data files only, no change to the engine.
- Three blind situations per vendor, 3 runs each. For ketteQ, each situation has two versions: the buyer uses Salesforce, or also looks on its marketplace first. Report them separately.
- Three ketteQ rollout plans follow, because being chosen is only the start.
- The budgets add up to $58. Runs already in flight when a budget is reached still finish, so the total can go slightly over.

## How a second vendor would use the marketplace test

The same pair works for any vendor listed on a marketplace, such as Opkey on Oracle's. Two things stay manual: writing the systems sentences, and checking on the day which products are listed.

## Consequences

- Nine runs are an early signal, not a rate.
- Every company and number in the situations is invented.
- The scorer's `core_approach` field and the strengths read are worded for online store search. Ignore both for these cases.
- Any edit to a case after its runs start makes a new brief.
