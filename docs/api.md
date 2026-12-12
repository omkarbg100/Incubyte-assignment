# API Reference

Base URL (local): `http://localhost:5000`

All API responses are JSON. Errors use:

```json
{ "error": "Clear message" }
```

Protected endpoints require:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

## Auth

### POST `/api/auth/register`
Create a user account (role is always `user`).

Request:
```json
{ "name": "Ada Lovelace", "email": "ada@example.com", "password": "strong-password" }
```

Responses:
- `201` `{ "token": "<jwt>", "user": { "id", "name", "email", "role", "createdAt", "updatedAt" } }`
- `400` invalid name/email/password
- `409` duplicate email

Notes: email is normalized to lowercase; password/hash never returned.

### POST `/api/auth/login`
Request:
```json
{ "email": "ada@example.com", "password": "strong-password" }
```

Responses:
- `200` `{ "token": "<jwt>", "user": { ... } }`
- `401` invalid email or password

## Events (authenticated)

### POST `/api/events` (admin only)
Create event.

Request:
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

Rules:
- required: `eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, `seatsAvailable`
- `eventCode` trimmed, unique (duplicate -> `409`)
- `dateTime` valid ISO/date-time
- `ticketPrice` finite number >= 0
- `seatsAvailable` integer >= 0

Responses: `201` event object; `400` validation; `401/403` auth.

### GET `/api/events`
Returns upcoming events only (`dateTime > now`), sorted by date ascending.

Response: `200` `Event[]`

### GET `/api/events/search`
Search upcoming events. All filters optional (AND).

Query params:
- `name` (case-insensitive substring)
- `venue` (case-insensitive substring)
- `category` (case-insensitive)
- `dateFrom` (inclusive, ISO 8601 or `YYYY-MM-DD`)
- `dateTo` (inclusive; `YYYY-MM-DD` treated as end of UTC day)
- `priceMin` (inclusive, >=0)
- `priceMax` (inclusive, >=0)

Responses: `200` `Event[]`; `400` invalid date/number/range.

### GET `/api/events/:id`
Responses: `200` event; `400` invalid id; `404` not found.

### PUT `/api/events/:id` (admin only)
Partial update; same field validation as create. `eventCode` remains unique.

Responses: `200` updated event; `400/401/403/404/409`.

### DELETE `/api/events/:id` (admin only)
Responses: `200` `{ "id": "...", "message": "Event deleted." }`; `400/401/403/404`.

### POST `/api/events/:id/add-seats` (admin only)
Request:
```json
{ "seats": 50 }
```
Rules: `seats` must be a whole number >= 1. Seats are added atomically.

Responses: `200` updated event; `400/401/403/404`.

## Bookings (authenticated)

### POST `/api/events/:id/book`
Request:
```json
{ "tickets": 2 }
```

Rules:
- `tickets` whole number >= 1
- `tickets` must not exceed current `seatsAvailable`
- event must exist and not be started/past
- available seats decrease by booked tickets
- booking stored with `totalPrice = ticketPriceAtBooking * tickets`

Response `201`:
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

Errors: `400` invalid tickets/insufficient seats/past event; `404` event not found; `409` reservation conflict.

### GET `/api/bookings/me`
Returns the logged-in user's bookings (confirmed and cancelled), newest first.

Response: `200` `Booking[]` (`event` populated when available).

### POST `/api/bookings/:id/cancel`
Rules:
- only booking owner may cancel (`403` otherwise)
- only before event starts (`400` if started/past)
- only confirmed booking can be cancelled once (`400` if already cancelled)
- on success: status `cancelled`, `cancelledAt` set, tickets returned to event seats

Response: `200` cancelled booking; `400/401/403/404`.

## Event object

```json
{
  "id": "mongo-object-id",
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
