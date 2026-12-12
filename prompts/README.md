# Prompts

The assignment requests raw AI chat history exports in `prompts/`. Per project owner instruction for this repository handoff, this folder contains **effective prompts used (with one example)** instead of fabricated/exported chat logs.

## How to use these prompts

- Be specific: include stack, constraints, file paths, and acceptance criteria.
- Ask for tests first when doing TDD, then minimal implementation, then refactor.
- Require verification commands and ask the agent to report actual results.
- Require security rules (no secrets, no weakened tests, no invented outputs).
- For UI work, specify responsiveness/accessibility and ask for screenshots.

## Effective prompts (reusable)

1. **TDD backend feature**
   - "In `backend/`, write failing Jest+Supertest tests for `<feature>` covering happy path, validation errors, auth/role rules, and no-side-effect cases. Run tests and show the failing summary only. Do not implement production code yet."
2. **Minimal implementation**
   - "Implement the smallest production change to pass the failing `<feature>` tests. Do not weaken tests. Run the targeted tests, then the full backend suite, and report exact results."
3. **Refactor safely**
   - "Refactor `<module>` for clarity/SOLID without changing behavior. Keep public API same. Run full tests after refactor."
4. **Bug fix with regression test**
   - "Reproduce `<bug>` with a failing test first. Then fix the root cause. Show test before/after output."
5. **Frontend feature**
   - "Build `<page/component>` in React + Tailwind using existing API/client patterns. Include loading/empty/error states, mobile responsiveness, and accessible labels. Then run frontend lint/build."
6. **API contract check**
   - "Compare implemented endpoints in `backend/routes/*` and controllers/services against this spec: `<spec>`. List matches/gaps with file references."
7. **Docs**
   - "Generate `docs/api.md` and `docs/architecture.md` from the actual code (no guesses). Include endpoints, auth, data models, and business rules with file references."
8. **Deployment/infra**
   - "Create EC2 deployment config for a small Docker Compose app: instance type, disk, OS, security group ports, `.env` keys, install/run commands, and hardening notes. Keep it concrete and minimal."

## One example (end-to-end)

**Prompt:**
> You are working in a Node.js/Express + MongoDB + React/Vite repo. Implement `POST /api/events/:id/book` using TDD.
> 
> Requirements: protected route; body `{ "tickets": <int> }`; tickets must be a whole number >= 1 and <= `seatsAvailable`; reject past/started events; store booking with `user`, `event`, `tickets`, `totalPrice` (ticketPriceAtBooking * tickets), `bookedAt`, `status='confirmed'`; decrement seats atomically; do not oversell under concurrency; invalid requests must not change seats.
> 
> First add failing Jest+Supertest tests in `backend/tests/bookings.test.js` for success, invalid ticket counts, insufficient seats, past event, and concurrent booking race. Run `npm test -- --runInBand` and show red. Then implement minimal service/controller/route code to pass. Re-run tests and show green. Do not weaken tests or commit secrets.

**Why this works:** it defines scope, constraints, business rules, test cases, commands, and safety rules, so output is verifiable and less ambiguous.
