# Architecture

## Overview

```text
Browser (React SPA)
   |
   |  HTTPS/HTTP + JSON (JWT Bearer for protected routes)
   v
Express API (backend/app.js)
   |-- /api/auth      -> AuthController -> AuthService -> User model
   |-- /api/events    -> EventController/BookingController -> EventService/BookingService -> Event/Booking models
   |-- /api/bookings  -> BookingController -> BookingService -> Booking/Event models
   |
   v
MongoDB (users, events, bookings)
```

The production container serves the built React app as static files and the same origin hosts `/api/*` (`backend/app.js`).

## Backend modules

| Area | Responsibility |
|---|---|
| `app.js` / `index.js` | App wiring, middleware, route mounting, DB connect, server start, optional admin seed. |
| `routes/` | HTTP route mapping and route-level auth/admin guards. |
| `Controllers/` | Request/response translation only. |
| `services/` | Business rules and DB operations (validation, conflicts, booking/cancel invariants). |
| `models/` | Mongoose schemas (`User`, `Event`, `Booking`). |
| `middleware/` | JWT auth (`authenticate`), admin check (`requireAdmin`), async wrapper, centralized error handler. |
| `utils/` | `AppError`, JWT secret helper, shared validation. |

## Data model

### User
- `name`, `email` (unique, normalized), `passwordHash` (select:false), `role` (`user|admin`), timestamps.
- `toPublicJSON()` excludes password hash.

### Event
- `eventCode` (unique, trimmed), `name`, `venue`, `category`, `dateTime`, `ticketPrice` (>=0), `seatsAvailable` (integer >=0), timestamps.
- Unique Mongo index enforces event code uniqueness.

### Booking
- `user` (ref User), `event` (ref Event), `tickets` (integer >=1), `totalPrice`, `bookedAt`, `status` (`confirmed|cancelled`), `cancelledAt`, timestamps.

## Key flows and invariants

### Authentication
- Register validates name/email/password, lowercases email, hashes password (`bcryptjs`), creates `role=user` only, returns JWT + public user.
- Login validates credentials generically (`401` on invalid credentials).
- Protected routes require `Authorization: Bearer <JWT>`; invalid/missing token -> `401`.

### Event management (admin)
- Create/update/delete/add-seats require authenticated admin (`403` for non-admin).
- Event code uniqueness checked before write and protected against race via duplicate-key handling (`409`).
- `add-seats` uses atomic `$inc` with positive integer validation.

### Search
- `GET /api/events/search` returns only upcoming events.
- Filters (AND): `name`, `venue`, `category` (case-insensitive), `dateFrom`/`dateTo` (inclusive), `priceMin`/`priceMax` (inclusive).
- Invalid ranges/values return `400`; no seat/data mutation.

### Booking (seat-safe)
1. Validate event id and ticket count (whole number >=1).
2. Load event; reject missing (`404`), past/started (`400`), insufficient seats (`400`).
3. Atomically reserve seats with conditional update:
   - filter: same event, `seatsAvailable >= tickets`, `dateTime > now`
   - update: `$inc: { seatsAvailable: -tickets }`
4. Create confirmed booking with `totalPrice = ticketPriceAtBooking * tickets`.
5. If booking creation fails after reservation, compensate by incrementing seats back.

This prevents overselling under concurrent requests.

### Cancellation
1. Validate booking id and load booking.
2. Enforce owner-only (`403`), not already cancelled (`400`), event exists (`404`), event not started (`400`).
3. Atomically transition booking `confirmed -> cancelled` (sets `cancelledAt`).
4. Increment event seats by booked ticket count.
5. If seat-return fails, compensate by restoring booking to confirmed.

Tickets are returned only once because only a successful confirmed->cancelled transition triggers seat return.

## Frontend structure

- `AuthContext.jsx` persists session/token.
- `api.js` centralizes JSON fetch + bearer token + error handling.
- `components/ProtectedRoute.jsx` guards member/admin routes.
- Pages: Home (list/search/book), Login/Register, My Bookings (cancel), Admin (CRUD/add seats), Past Events.
- Booking UI disables sold-out/started events and validates ticket count client-side (server remains authoritative).

## Deployment shape

- `Dockerfile`: multi-stage build (frontend build + backend runtime), serves SPA + API on port 5000.
- `docker-compose.yml`: `app` + `mongo` with persistent `mongo-data` volume.
- `.github/workflows/ci-cd.yml`: test/lint/build + Docker build; SSH deploy to EC2 on main/master push.
