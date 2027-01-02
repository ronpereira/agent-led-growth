# The new Algolia readout replaces the old one in the app

Date: 2027-01-02. Jira: ALG-77. Ron decided that Algolia should open its readout in the app for January 8. How it is built is Claude's choice.

## Context

The app still showed the December readout. It had pilot terms that Ron set aside on January 1, and counts we later found to be wrong. Ron had since edited and liked a new readout, written as a document from the raw answers.

## Decision

- The app shows the new readout's words as they are in that document, at the same address. Only the date line and the chart are laid out again.
- The old readout and its pilot page are out of the app. The old file stays under `app/test/fixtures/` to test the older layout.
- A readout can now be a page of words (`readouts/<slug>.html`) as well as a data file.

## How a second vendor would use it

Add one file with that vendor's approved words. No code changes. Writing the words, drawing charts and checking every number stay manual.

## Consequences

- The app and the document are two copies. A change to one has to be made in the other.
- Counts are as they stood when the readout was written and no longer update from the store.
