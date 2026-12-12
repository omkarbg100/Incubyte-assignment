# BandBook (Incubyte Assignment)

BandBook is a full-stack event ticket booking system for concerts, conferences, sports, and theatre events. It provides secure registration/login, upcoming-event discovery, search and filters, ticket booking, booking history/cancellation, and administrator event management.

## Documentation

- [Docs index](./docs/README.md)
- [Architecture](./docs/architecture.md)
- [API reference](./docs/api.md)
- [Test report](./docs/test-report.md)
- [TDD notes](./docs/tdd.md)
- [EC2 infra/config](./infra/README.md)
- [Prompts (effective prompts + example)](./prompts/README.md)

## Screenshots

| Home | Event booking flow |
|---|---|
| ![Home](./docs/screenshots/01-home.png) | ![Booking confirmation](./docs/screenshots/06-booking-confirmation.png) |

| Login | Admin dashboard |
|---|---|
| ![Login](./docs/screenshots/02-login.png) | ![Admin dashboard](./docs/screenshots/05-admin.png) |

| My Bookings | Mobile |
|---|---|
| ![My bookings](./docs/screenshots/07-my-bookings.png) | ![Mobile home](./docs/screenshots/08-mobile-home.png) |

More: [docs/screenshots](./docs/screenshots/)

## Features

- **Members:** register, log in, browse upcoming events, choose ticket quantities, book tickets, view `My Bookings`, and cancel eligible bookings.
- **Administrators:** create, update, delete events; add seats; maintain unique event codes; manage all event details.
- **Search:** name, venue, category, inclusive date range, and inclusive price range.
- **Booking safeguards:** whole-number ticket counts, available-seat checks, no past events, no overselling, exact total price at booking time, owner-only cancellation, cancellation only before event start, one-time cancellation, and seat restoration.
- **Responsive UI:** accessible forms, responsive cards/grids, navigation, empty/loading/error states, sold-out/started booking disabled states, and an admin dashboard.
- **Deployment:** one production container serving API + frontend, persistent MongoDB volume, Docker Compose, GitHub Actions, AWS EC2 SSH deployment.

## Technology

| Layer | Technology |
| --- | --- |
| Backend | Node.js, Express, Mongoose, MongoDB, JWT (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv` |
| Frontend | React, React Router, Vite |
| Tests | Jest, Supertest, `mongodb-memory-server`; test-driven backend development |
| Containers | Multi-stage Dockerfile, Docker Compose, MongoDB 7, Node 22 |
| CI/CD | GitHub Actions, production image build, EC2 SSH + Docker Compose |
| Design | Responsive CSS, accessible labels/status messages, no external UI dependency |

## Architecture

```text
backend/
  app.js                 Express app and route registration
  index.js               MongoDB connection, server startup, admin seeding
  Controllers/           HTTP controllers
  middleware/            JWT authentication, admin authorization, async handling, errors
  models/                User, Event, Booking Mongoose schemas
  routes/                Auth, event, booking routes
  services/              Authentication, event, booking business rules
  tests/                 Unit/integration-style API tests
  utils/                 Shared validation, errors, JWT helpers
frontend/
  src/AuthContext.jsx    Persistent client session
  src/api.js             Authenticated API client
  src/components/        Navbar, event cards, event editor, protected routes
  src/pages/             Home, Login, Register, My Bookings, Admin
  src/index.css          Responsive visual system
.github/workflows/ci-cd.yml
Dockerfile
docker-compose.yml
```

Services contain business rules; controllers translate HTTP; routes enforce authentication/admin authorization. Event uniqueness is backed by a unique MongoDB index. Seat reservation uses a conditional atomic `$inc`; cancellation uses an atomic confirmed→cancelled transition so tickets are returned only once. Rejected requests do not change available seats. Rollback compensation protects reservation/cancellation persistence failures. Clean naming, small modules, SOLID separation, validation, and explicit domain errors are used throughout.

## Quick start with Docker (recommended)

### Prerequisites

- Docker Desktop / Docker Engine
- Docker Compose v2
- Git

### Run

```bash
git clone <your-repository-url>
cd BandBook
cp .env.example .env
```

On PowerShell, use `Copy-Item .env.example .env`.

Edit `.env`:

```dotenv
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password
ADMIN_NAME=Administrator
CORS_ORIGIN=http://localhost:5000
```

Then:

```bash
docker compose up --build
```

Open `http://localhost:5000`.

### Administrator login

Log in at `http://localhost:5000/login`, then open **Admin** or `http://localhost:5000/admin`.

- **Email:** `admin@example.com`
- **Password:** `admin-password`

These are **local development credentials**, read from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. Change them to a strong password in `.env`, or use your configured admin email/password if you changed those values. When creating `.env`, replace `replace-with-a-strong-password`. Never use `admin-password` in production. Regular account registration creates **user** accounts, not admin accounts.

The `app` container serves both React and `/api`. The `mongo` container stores data in the `mongo-data` volume. On startup, if `ADMIN_EMAIL` is set, an existing matching account is promoted to admin; otherwise, if `ADMIN_PASSWORD` is also set, an admin account is created. Regular `/api/auth/register` requests always create **user** accounts, never admin accounts.

```bash
docker compose down       # stop containers
docker compose down -v    # stop and delete the MongoDB test/production volume
```

**Security:** `.env` is intentionally ignored. Replace all placeholders. Use a long random `JWT_SECRET`, a strong admin password, restricted `CORS_ORIGIN`, HTTPS, and appropriate network/firewall rules in production. The local Compose fallback secret is for convenience only and must not be used on a public server.

### Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | Published app port | `5000` |
| `MONGO_URI` | MongoDB connection string for non-Compose runs | `mongodb://127.0.0.1:27017/events`; Compose uses `mongodb://mongo:27017/bandbook` |
| `JWT_SECRET` | JWT signing secret | required in production |
| `JWT_EXPIRES_IN` | JWT expiry understood by `jsonwebtoken` | `1d` |
| `ADMIN_EMAIL` | Seed/promote admin email | empty |
| `ADMIN_PASSWORD` | Seed admin password when creating an account | empty |
| `ADMIN_NAME` | Seed admin display name | `Administrator` |
| `CORS_ORIGIN` | Allowed browser origin(s) | app origin / all when unset |
| `BCRYPT_ROUNDS` | Password hashing cost | `12` |
| `VITE_API_URL` | Frontend API origin when not served by backend | empty; relative `/api` |
| `NODE_ENV` | `development`, `test`, or `production` | environment-specific |

## Local development without Docker

Requirements: Node.js 20+, MongoDB, npm. Node 22 is recommended.

```bash
# Backend
cd backend
npm ci
MONGO_URI=mongodb://127.0.0.1:27017/events JWT_SECRET=development-secret npm run dev
```

In another terminal:

```bash
# Frontend
cd frontend
npm ci
npm run dev
```

Vite serves `http://localhost:5173` and proxies `/api` to `http://localhost:5000`. For production, `npm run build` in `frontend`; the backend serves `backend/public` (the Docker build copies Vite output there).

PowerShell examples can set environment values with `$env:JWT_SECRET = 'development-secret'`.

## Test-driven development

Backend features were built in visible **Red → Green → Refactor** commits:

1. A `test:` commit adds failing requirements/tests; running `npm test` shows red.
2. A `feat:` commit implements the smallest complete code to make tests green.
3. A `refactor:` commit simplifies/shared code only after tests remain green.
4. Full backend, lint, build, and Docker checks are run before integration commits.

Current backend coverage: **92 tests** across authentication, events, and bookings, including boundary cases, rejected-request no-side-effect checks, concurrency, cancellation, and regressions. More tests can be added without changing production APIs.

### Run checks

```bash
cd backend
npm test -- --runInBand
npm run test:coverage -- --runInBand
npm run lint

cd ../frontend
npm run lint
npm run build
```

Coverage output is written to `backend/coverage`. Lint currently exits successfully; a few non-blocking React hooks/fast-refresh warnings may remain. No test records, logs, or seed data need to be altered.

### Git history

```bash
git log --oneline --decorate
git log --grep='test:' --oneline
git log --grep='feat:' --oneline
git log --grep='refactor:' --oneline
```

Commits use conventional, descriptive messages and are made for each completed test/feature/refactor/infrastructure increment.

## API reference

All API errors use `{ "error": "Clear message" }`. Protected routes require:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

### Authentication

#### `POST /api/auth/register`

```json
{ "name": "Ada Lovelace", "email": "ada@example.com", "password": "your-password" }
```

**201 Created**

```json
{
  "token": "<JWT>",
  "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com", "role": "user", "createdAt": "...", "updatedAt": "..." }
}
```

Email is normalized to lowercase. Duplicate email → `409`; invalid name/email/password → `400`. Passwords are hashed; password/password-hash values are never returned. A client cannot select its role.

#### `POST /api/auth/login`

```json
{ "email": "ada@example.com", "password": "your-password" }
```

**200 OK:** `{ "token": "<JWT>", "user": { ... } }`. Invalid credentials → `401`. Unauthenticated protected requests → `401`; insufficient role → `403`; missing resources → `404`; conflicts → `409`.

### Events (authentication required)

#### `GET /api/events`

Returns an array of **upcoming** events (`dateTime` strictly in the future), sorted by event time. `GET /api/events/:id` returns one event.

Canonical event response:

```json
{
  "id": "Mongo ObjectId",
  "eventCode": "CONCERT-2026-001",
  "name": "Acoustic Night",
  "venue": "City Hall",
  "category": "concert",
  "dateTime": "2026-12-31T20:00:00.000Z",
  "ticketPrice": 49.99,
  "seatsAvailable": 120,
  "createdAt": "...",
  "updatedAt": "..."
}
```

Categories include `concert`, `conference`, `sports`, and `theatre`; other non-empty category labels can be stored.

#### `GET /api/events/search`

Query parameters (all optional; filters combine with AND):

| Parameter | Meaning |
| --- | --- |
| `name` | Case-insensitive name substring |
| `venue` | Case-insensitive venue substring |
| `category` | Case-insensitive category match |
| `dateFrom` | Inclusive lower event-time bound; ISO 8601 or `YYYY-MM-DD` |
| `dateTo` | Inclusive upper event-time bound; `YYYY-MM-DD` includes that UTC day |
| `priceMin` | Inclusive minimum `ticketPrice` |
| `priceMax` | Inclusive maximum `ticketPrice` |

Only upcoming events are returned. Invalid numbers/dates, negative prices, reversed ranges → `400`. Compatible aliases for date/price range names are accepted, but the names above are canonical.

#### `POST /api/events` — **Admin only**

```json
{
  "eventCode": "CONCERT-2026-001",
  "name": "Acoustic Night",
  "venue": "City Hall",
  "category": "concert",
  "dateTime": "2026-12-31T20:00:00.000Z",
  "ticketPrice": 49.99,
  "seatsAvailable": 120
}
```

**201 Created.** `eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, and `seatsAvailable` are required. `eventCode` is trimmed and must be unique. `ticketPrice` must be a finite number ≥ 0. `seatsAvailable` must be an integer ≥ 0. `dateTime` must be valid. `id` (Mongo ObjectId) and `eventCode` are unique identities; `eventCode` may not be shared, whether creating or updating. Duplicate event code → `409` with `Event code 'X' already exists.`

#### `PUT /api/events/:id` — **Admin only**

Partial update; supplied fields use the same validation. Omitted fields remain unchanged. Changing `eventCode` checks uniqueness against all **other** events. Event date/time may be edited; past events simply are not listed as upcoming and cannot be booked. `seatsAvailable`, when explicitly supplied, must be an integer ≥ 0. Rejected updates leave stored data unchanged. **200 OK.**

#### `DELETE /api/events/:id` — **Admin only**

Deletes the event. **200 OK.** Invalid id → `400`; missing event → `404`. Bookings are not explicitly cascade-cancelled; retaining booking history is intentional. Cancellation of an existing confirmed booking after its event was deleted returns `404`, because event start time cannot be verified.

#### `POST /api/events/:id/add-seats` — **Admin only**

```json
{ "seats": 50 }
```

Adds `seats`; it must be a finite integer ≥ 1. Seat count changes atomically; rejected requests leave `seatsAvailable` unchanged. **200 OK** returns updated event.

### Bookings (authentication required)

#### `POST /api/events/:id/book`

```json
{ "tickets": 2 }
```

**201 Created.** `tickets` must be a whole number ≥ 1 and no greater than current `seatsAvailable`. Invalid type/value, insufficient seats, sold out, past/started event, invalid id, or missing event are rejected; **no seats change**. Event `id`, not `eventCode`, is used in the URL.

Booking response:

```json
{
  "id": "...",
  "user": "user-id",
  "event": "event-id",
  "tickets": 2,
  "totalPrice": 99.98,
  "bookedAt": "2026-12-11T12:00:00.000Z",
  "status": "confirmed"
}
```

`totalPrice = event.ticketPrice at booking time × tickets`. Later event price changes do not change existing bookings. Available seats decrease only after a complete booking record can be reserved. Concurrent requests are prevented from overselling. Status is `confirmed` or `cancelled`.

#### `GET /api/bookings/me`

Returns only bookings owned by the logged-in user, newest first. Confirmed and cancelled records are included. `event` is populated when available. Each record retains `tickets`, `totalPrice`, `bookedAt`, `status`, `user`, and `event`. `cancelledAt` is set when cancelled.

#### `POST /api/bookings/:id/cancel`

Only the user whose `user` id matches may cancel. Only `confirmed` bookings can be cancelled, and only while event `dateTime` is still in the future. On success, `status` becomes `cancelled`, `cancelledAt` is recorded, `tickets`, `totalPrice`, and `bookedAt` remain intact, and `tickets` are added back to event `seatsAvailable`. Already-cancelled bookings cannot be cancelled twice; tickets are returned only once. Other users receive `403`; invalid id `400`; missing booking `404`; past/started event or already-cancelled booking `400`; event start time cannot be verified if event was deleted `404`. **200 OK.**

## CI/CD for AWS EC2

Infrastructure details/config: [`infra/ec2/EC2-CONFIG.md`](./infra/ec2/EC2-CONFIG.md).

Workflow: `.github/workflows/ci-cd.yml`.

### What CI runs

On pull requests and pushes to `main` or `master`, after checkout it runs:

- backend `npm ci`, full Jest suite, coverage;
- frontend `npm ci`, Oxlint, production Vite build;
- production Docker image build.

### Deployment trigger

On a **push** to `main` or `master`, `deploy-ec2` runs only if all test/docker jobs pass. It opens SSH to AWS EC2, checks out/updates this repo on the server, creates `.env` only if one does not exist, runs `docker compose up -d --build`, checks container status, polls `/api/health`, prints app logs on failure, and prunes unused images. Subsequent pushes rebuild/restart updated containers; MongoDB data in `mongo-data` persists. Existing server `.env` is not overwritten. First deployment `JWT_SECRET` comes from GitHub Secrets; later changes to `JWT_SECRET` do not rewrite an existing server `.env`.

### AWS EC2 prerequisites

1. Launch EC2 (Ubuntu or Amazon Linux) with sufficient disk/RAM; install **Docker**, **Docker Compose v2**, and **Git**. Install Docker's `compose` plugin, not only legacy `docker-compose`.
2. Add EC2 user to the `docker` group; restart SSH. Confirm `docker ps` and `docker compose version`.
3. Create an SSH key. Put its **public** key in `~/.ssh/authorized_keys`; store the **private** key in GitHub Secret `EC2_SSH_KEY`. Never commit it.
4. Configure security group: inbound SSH (normally port 22) from trusted IPs; app port `5000` from trusted users **or** put Nginx/Caddy + TLS in front and expose 80/443. MongoDB port `27017` must not be public.
5. Give the server read access to `EC2_REPO_URL`, or deploy an already-cloned repository. `EC2_REPO_URL` supports GitHub SSH/HTTPS cloning if EC2 has matching credentials.
6. Back up MongoDB as appropriate. Choose `CORS_ORIGIN` matching the public origin (for example your HTTPS domain); `CORS_ORIGIN` must not remain localhost in production.

### GitHub repository configuration

Add under **Settings → Secrets and variables → Actions**.

**Required secrets**

| Name | Value |
| --- | --- |
| `EC2_HOST` | EC2 public DNS/IP |
| `EC2_USERNAME` | SSH username (e.g. `ubuntu`, `ec2-user`) |
| `EC2_SSH_KEY` | SSH **private** key |
| `EC2_REPO_URL` | Repository clone URL for first clone / updates if not already cloned; required first deployment |
| `JWT_SECRET` | Long random production secret; used when server `.env` is first created |

**Optional secrets**

| Name | Value |
| --- | --- |
| `EC2_PORT` | SSH port; default `22` |
| `JWT_EXPIRES_IN` | Default `1d` |
| `ADMIN_EMAIL` | Initial admin email |
| `ADMIN_PASSWORD` | Initial admin password; admin creation requires `ADMIN_EMAIL` + this |
| `ADMIN_NAME` | Initial admin name |
| `CORS_ORIGIN` | Public origin; defaults to `http://EC2_HOST` when `.env` is first created |

**Optional variable**

| Name | Value |
| --- | --- |
| `EC2_PROJECT_DIR` | Server directory; default `/home/ubuntu/BandBook`. Change user home for `ec2-user`, etc. |

**Deployment environment:** `production` environment can add approvals/protection. `DEPLOY_BRANCH` is set by GitHub to `main` or `master`. `PORT` inside container remains 5000; published port can be changed in server Compose `.env`, with `CORS_ORIGIN` updated accordingly. If server `.env` exists, admin/JWT values in GitHub are not synchronized; edit server `.env` and `docker compose up -d`, or `docker compose restart`, as needed.

### Suggested EC2 verification

```bash
cd /home/ubuntu/BandBook
docker compose ps
docker compose logs -f app
docker compose exec -T app wget -qO- http://127.0.0.1:5000/api/health
```

## My AI Usage

### Which AI tools were used

- **Opencode**, an AI coding assistant, was the only AI tool used. No external AI-generated assets were added.
- Standard project tools (Node.js, npm, Jest, Vite, Oxlint, Docker, Git, MongoDB) were used to verify output; they are not AI tools.

### How AI was used

- Brainstormed API boundaries, SOLID module separation, responsive UI structure, accessibility, Docker/CI configuration, and test scenarios.
- Helped scaffold backend routes/controllers/services/models, Mongoose schemas, JWT middleware, React components/pages, CSS, Docker, and GitHub Actions.
- Generated initial test cases for authentication, event validation, unique event codes, search/filters, ticket bounds, past events, price snapshots, atomic overselling prevention, booking ownership, cancellation, and no-side-effect rejection; tests were written/run before corresponding implementations.
- Assisted debugging (including Mongoose ObjectId serialization), refactoring, documentation, and end-to-end verification.
- Verified that generated output meets explicit requirements rather than relying on plausible output; no tests, logs, records, or checks were weakened to force a pass. When a test exposed an implementation bug, the implementation—not the requirement—was fixed. When an initial test helper was wrong, it was corrected transparently.

### Red-Green-Refactor workflow

1. Read requirements and inspect existing project structure.
2. Write failing tests that encode business rules.
3. Run tests and confirm red.
4. Commit test-only change.
5. Implement minimal correct functionality.
6. Run tests; investigate and fix real failures.
7. Run full backend tests, frontend lint/build, Docker build, and live MongoDB/API checks.
8. Commit green feature; make small behavior-preserving refactors; re-run tests; commit.
9. Keep generated code readable and maintainable; no secrets are committed.

### Reflection on impact

AI accelerated boilerplate, exhaustive test generation, UI polish, documentation, and debugging. The most valuable checks remained explicit requirements and executable tests: early failures exposed real serializer/concurrency issues and clarified edge cases. Reviewing diffs, checking secrets/no-side-effects, validating authorization, preserving honest test results, and verifying Docker + Git + CI/CD remain necessary human/AI review responsibilities. Prompting works best when requirements are precise and outputs are inspected incrementally rather than accepted wholesale.

## Test report and deliverables

- Test report: [docs/test-report.md](./docs/test-report.md) (92/92 backend tests passing; coverage summary).
- Architecture/API docs: [docs/architecture.md](./docs/architecture.md), [docs/api.md](./docs/api.md).
- TDD history note: [docs/tdd.md](./docs/tdd.md).
- EC2 infra/config: [infra/ec2/EC2-CONFIG.md](./infra/ec2/EC2-CONFIG.md).
- AI prompts (effective prompts + example, per owner instruction): [prompts/README.md](./prompts/README.md).

## Git workflow

- Inspect `git status`, `git diff`, and recent `git log`.
- Stage only intended files; never commit `.env`, keys, generated `node_modules`, test databases, secrets, or transient data.
- Commit after each test/feature/refactor/infrastructure milestone with concise conventional messages.
- No changes are pushed unless explicitly requested.
