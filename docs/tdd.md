# TDD Notes

## Required workflow

The assignment requests a visible **Red-Green-Refactor** pattern in commit history, especially for backend logic.

## Evidence in this repository

Backend tests and implementations are present and passing (see [test-report.md](./test-report.md)), but commit ordering shows a gap against strict RGR:

| Commit | Type | Note |
|---|---|---|
| `c472a7d` | feat | Auth schemas/services/controllers/routes added before dedicated auth test commit. |
| `6f3bb46` | feat | Event model/service/controller/routes added before dedicated event test commit. |
| `196a24c` | feat | Booking model/service/controller/routes added before dedicated booking test commit. |
| `4b5f167` | test | Adds auth/event/booking coverage after the above feature commits. |

This means tests exist and validate behavior, but the history does not fully demonstrate test-first red->green for those core backend slices.

## What was verified

- Backend behavior is covered by 92 passing Jest tests (`auth.test.js`, `events.test.js`, `bookings.test.js`).
- Tests cover required business rules: unique event code, ticket bounds, no past booking, booking record fields/total, owner-only/one-time/pre-start cancellation, seat return, and no-side-effect invalid requests.

## Going-forward rule (for gap-fix work)

For subsequent changes in this repo:
1. add/adjust failing test (`test:`) and capture red,
2. implement minimal fix (`feat:`/`fix:`),
3. refactor only with tests green (`refactor:`),
4. keep commits small and descriptive with AI co-author trailer when AI was used.
