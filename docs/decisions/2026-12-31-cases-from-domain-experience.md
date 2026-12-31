# Write every case as someone with domain experience would

Date: 2026-12-31. Ron set this rule while reviewing the new Algolia readout. Jira: ALG-42.

## Context

The three requests in the pilot baseline (`pilot-baseline.json`) were written by us as non-specialists. They give visits a month but not how many of those visits search. Eight agents planning for the same store each had to guess, and their middle search volumes ran from 600,000 to 1.5 million requests a month.

An experienced e-commerce lead would probably have a rule of thumb for that number. The prototype case (`app/cases/outdoor-gear-search/v0-prototype/`) was closer to this: its `outcome.md` gives peak load, growth, languages and how the merchandising team works. More detail isn't enough, though. That case gave a peak load with no monthly volume, and the agent overestimated the cost ([case-building guide](../strategy/case-building.md)).

## Decision

Write every new case, for every vendor, as if by someone with experience in that field who is responsible for the work. Include the numbers, rules of thumb and constraints that person would know. Requests about choosing a product stay short: experience shows in the right numbers, not in length. The [case-building guide](../strategy/case-building.md) has the checks. Still don't name the vendor we are studying or hint at an answer in a request that tests which product gets chosen.

## Consequences

- Nothing is rerun now, and existing case files stay as they are. The pilot baseline has to be rerun word for word to be a fair comparison, so changing it would mean a new baseline.
- Findings from the current requests should say that they were not written with domain experience. Being short is not the problem: a short request can still carry what an expert would know. Part of the spread in cost estimates may come from the missing search volume.
- Whether an experienced buyer's request narrows the spread hasn't been tested.
- Someone who knows the field should check a new case where we don't. That step stays manual for each vendor.
