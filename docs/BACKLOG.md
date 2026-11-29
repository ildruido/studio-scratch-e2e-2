# Backlog

## In progress

## To test

## Ready

### TS-001 Split a bill and remember my last tip and group size
- Why: A person gets the right share in one screen and finds their usual tip and group size next time.
- Acceptance criteria:
  - [ ] Given I am signed in, when I enter a bill of 100.00, pick 20% and 3 people, then I see a share of 40.00 per person.
  - [ ] Given a bill of 100.00, 15% and 3 people, when the share is shown, then it is 38.34 (rounded up to the cent) and 3 shares are never less than the total.
  - [ ] Given I can pick 15%, 18%, 20% or type a custom percentage, then each choice changes the share at once; the number of people cannot go below 1.
  - [ ] Given I chose 18% and 4 people, when I sign out, sign in again and reload, then 18% and 4 are still selected (saved on the server, per person).
  - [ ] Given a second person signs in, then they do not see my saved choice.
- Notes: Uses the web pack's server and `/api/db` through the platform layer (`data/users/<id>/settings`), sign-in `open`. Share maths in a plain module with unit tests. Browser test runs against the real server (`server/e2e/server.ts`). Refs D-001, D-003.

## Backlog

## Done
