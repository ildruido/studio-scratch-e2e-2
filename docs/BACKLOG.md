# Backlog

## In progress

## To test
### TS-001 Split a bill and remember my last tip and group size
- Why: A person gets the right share in one screen and finds their usual tip and group size next time.
- Acceptance criteria:
  - [ ] Given I am on the page (signed in or not), when I enter a bill of 100.00, pick 20% and 3 people, then I see a share of 40.00 per person.
  - [ ] Given a bill of 100.00, 15% and 3 people, when the share is shown, then it is 38.34 (rounded up to the cent) and 3 shares are never less than the total.
  - [ ] Given I can pick 15%, 18%, 20% or type a custom percentage, then each choice changes the share at once; the number of people cannot go below 1.
  - [ ] Given I chose 18% and 4 people, when I sign out, sign in again and reload, then 18% and 4 are still selected (saved on the server, per person).
  - [ ] Given I am not signed in, or the server cannot be reached, when I enter a bill, a tip and the people, then I still see the share; only remembering my choice needs sign-in.
  - [ ] Given an empty or negative bill, a custom percentage that is empty, negative or not a number, or a group size that is not a whole number of at least 1, then no share is shown and a short message says what to fix.
  - [ ] Given a second person signs in, then they do not see my saved choice.
- Notes: Uses the web pack's server and `/api/db` through the platform layer (`data/users/<id>/settings`), sign-in `open`. Share maths in a plain module with unit tests. Browser test runs against the real server (`server/e2e/server.ts`). The starter's sign-in gate must not block the calculator: show the calculator first and offer sign-in for saving. Needs a browser test for the signed-out case. Refs D-001, D-003.

## Ready

## Backlog
### TS-002 Save choices one at a time, in order
- Why: A slow older save must never overwrite a newer choice, and two failed saves must not confuse what is stored.
- Acceptance criteria:
  - [ ] Given I change the tip twice quickly on a slow connection, when both saves finish, then the newer tip is the one stored, whatever order the network delivers them in.
  - [ ] Given two saves fail in a row, then the page still knows which value the server last confirmed.
- Notes: found in review of TS-001 (nit, rare). Send saves one at a time and keep only the newest choice; on failure go back to the last confirmed value.

## Done
