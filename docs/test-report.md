# Test Report

## Backend (Jest + Supertest + mongodb-memory-server)

- **Date:** 2026-12-12
- **Environment:** Node.js v24 (local), `NODE_ENV=test`, in-memory MongoDB via `mongodb-memory-server`
- **Command:** `npm run test:coverage -- --runInBand` (from `backend/`)

### Result

| Metric | Value |
|---|---:|
| Test suites | 3 passed / 3 total |
| Tests | 92 passed / 92 total |
| Snapshots | 0 |
| Time | ~26.6 s |

### Suites

- `tests/auth.test.js` — registration/login validation, JWT auth behavior.
- `tests/events.test.js` — admin authz, event CRUD, unique code, validation, listing/search filters.
- `tests/bookings.test.js` — booking rules, past-event rejection, seat checks, totals, ownership, cancellation, no-side-effect cases, concurrency.

### Coverage (Jest)

| File area | Stmts | Branch | Funcs | Lines |
|---|---:|---:|---:|---:|
| All files | 85.45% | 71.75% | 89.06% | 87.53% |
| Controllers | 95.34% | 50.00% | 91.66% | 95.34% |
| Middleware | 75.51% | 58.53% | 83.33% | 78.72% |
| Models | 100% | 100% | 100% | 100% |
| Routes | 100% | 100% | 100% | 100% |
| Services | 85.02% | 76.32% | 96.77% | 87.37% |
| Utils | 91.17% | 78.94% | 100% | 90.90% |

Coverage artifacts are generated in `backend/coverage/` (gitignored). Key uncovered lines are mainly bootstrap/error-edge branches (`app.js` static/404 fallthrough, generic error-handler branches, defensive booking rollback/conflict paths).

## Frontend checks

- `npm run lint` (oxlint) — passes (non-blocking warnings may appear depending on rules/version).
- `npm run build` (Vite) — passes.

## How to reproduce

```bash
cd backend
npm ci
npm test -- --runInBand
npm run test:coverage -- --runInBand

cd ../frontend
npm ci
npm run lint
npm run build
```
