# Product requirements

## Goal

Give people splitting a restaurant bill one fair number each. Shares never add up to less than the total. Source: [product foundation](discovery/product-foundation.md).

## Users

People eating out with friends. They enter the bill, pick a tip and the group size, and read each person's share, signed in or not. Signing in only adds remembering their last choice.

## Scope

Calculate the share: (bill + tip) divided by the number of people, rounded up to the cent. Tip is 15%, 18%, 20% or custom (D-001). The last tip and group size are saved per person on the server and come back next visit. Sign-up is open (D-003).

## Out of scope

Itemised splits, currencies, receipts, sharing a split with others, AI (no evidence anyone needs them yet).

## Success

A signed-in person gets the right share, closes the page, comes back and finds the last tip and group size still there.

## Decisions

The decision log is `docs/discovery/decision-log.md` (App profile). It is not copied here.

## Change log

- 2026-11-29: first PRD, from the product foundation (discovery gaps: see `docs/discovery/exit-gate.md`).
