# A separate login for each vendor's readout

Date: 2027-01-02. Jira: ALG-76. Ron asked for the fix; the design below is Claude's.

## Context

The console and the readouts shared one password. A vendor given it to open its readout could also have opened the console, started paid runs, and read every other vendor's results.

## Decision

- Each vendor gets its own login, tied to one readout. It opens that page and nothing else.
- The app lists what a vendor may open instead of what it may not, so a page added later is closed to vendors by default.
- The separate pilot page and the readout's data address stay operator-only. A vendor doesn't need them to read the readout.
- Logins are set in Railway's variables, next to the operator password. A mistake there stops the app from starting.

## How a second vendor would use it

Add one entry with that vendor's readout name and a new password. No code changes. Choosing the password, sending it and removing it stay manual.

## Consequences

- The operator login still opens everything and must never be shared.
- Everyone at a vendor shares one login, so we can't tell who opened the readout.
- There is no limit on wrong password attempts, so passwords must be long (at least 16 characters).
- Adding or removing a login restarts the app, which cuts off runs in progress.
