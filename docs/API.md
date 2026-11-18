# API reference

Base URL: `http://localhost:5000/api` in development. All responses are JSON.

## Conventions

**Authentication** uses an httpOnly cookie, `gh_token`, set by the login endpoints. Requests from the browser only need `withCredentials`. Server-to-server clients may instead send `Authorization: Bearer <token>`.

**Single resource**

```json
{ "success": true, "data": { }, "message": "Optional human message" }
```

**List with pagination** (`page`, `limit`; default sizes vary, max 100)

```json
{
  "success": true,
  "items": [],
  "pagination": {
    "total": 42, "page": 1, "limit": 15, "pages": 3,
    "hasNext": true, "hasPrev": false
  }
}
```

**Plain list**

```json
{ "success": true, "count": 4, "data": [] }
```

**Errors**

```json
{
  "success": false,
  "message": "Choose a valid check-in date",
  "code": "VALIDATION_ERROR",
  "errors": [{ "field": "checkIn", "message": "Choose a valid check-in date" }]
}
```

**Auth exception:** the authentication endpoints return `{ "success": true, "user": { } }` rather than a `data` wrapper.

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `BAD_REQUEST` | Malformed or missing input |
| 401 | `UNAUTHORIZED` / `INVALID_TOKEN` | Sign in required or session expired |
| 403 | `FORBIDDEN` | Authenticated but not allowed |
| 404 | `NOT_FOUND` | Missing resource or malformed id |
| 409 | `CONFLICT` / `DUPLICATE_KEY` | State conflict, dates taken, email in use |
| 413 | `PAYLOAD_TOO_LARGE` | Body over 1 MB |
| 422 | `VALIDATION_ERROR` | Validation failed (includes `errors[]`) |
| 429 | `RATE_LIMITED` | Too many requests |
| 503 | `SERVICE_UNAVAILABLE` | Uploads not configured |

Rate limits (per IP): API 1500 requests / 15 min; sensitive auth endpoints 20 failed attempts / 15 min (successful logins are not counted); public writes 40 / hour.

Roles: `guest`, `receptionist`, `manager`, `owner`. **Staff** means the last three. **Manage** means `owner` or `manager`.

---

## Health

`GET /api/health` — public.

Returns service name, environment, database connection state, uptime and timestamp. Use it as the platform health check.

---

## Authentication — `/api/auth`

| Method | Path | Auth | Body | Notes |
| --- | --- | --- | --- | --- |
| POST | `/register` | public | `name, email, phone, password` | Creates a `guest`. Sets cookie. Password 8–72 chars with a letter and a number. |
| POST | `/login` | public | `email, password` | Guest entrance. Staff accounts get 403 and are sent to the admin entrance. |
| POST | `/admin-login` | public | `email, password` | Staff entrance. Guest accounts get 403. Disabled accounts get 403. |
| POST | `/logout` | public | — | Clears the cookie. |
| GET | `/me` | any | — | Current user: `_id, name, email, phone, role, createdAt`. |
| PUT | `/me` | any | `name?, email?, phone?` | Update own profile. |
| PUT | `/me/password` | any | `currentPassword, newPassword` | Verifies the current password. |
| POST | `/forgot-password` | public | `email` | Emails a reset link when SMTP is configured. Always answers 200 to avoid account probing. |
| POST | `/reset-password` | public | `token, password` | Token is 64 hex characters from the email link. |

Login cookies live for `COOKIE_EXPIRE` days (default 7), are `httpOnly`, `SameSite=Lax`, and `Secure` in production.

---

## Public catalogue

| Method | Path | Query | Notes |
| --- | --- | --- | --- |
| GET | `/rooms` | `minPrice, maxPrice, capacity, q, sort` | Only bookable rooms. Sort: `price_asc`, `price_desc`, `capacity_desc`, `oldest` (default newest). |
| GET | `/rooms/:id` | — | Room plus `bookedRanges` (upcoming active stays, dates only). |
| GET | `/availability` | `room, checkIn, checkOut, guests` | Always 200 with `{ available, quote? , reason? }`. Quote: `nights, pricePerNight, totalPrice, depositAmount`. For the hall, `checkOut` is ignored and `nights` is 1. |
| GET | `/hall` | — | The hall listing. |
| GET | `/menu` | — | Available dishes, sorted by category order then custom order. |
| GET | `/gallery` | `category?` | Gallery images (`rooms`, `restaurant`, `hall`, `exterior`, `views`, `other`). |
| GET | `/hero-slides` | — | Active slides ordered by `order`. |
| GET | `/content/:page` | — | `about` or `contact`. Falls back to built-in copy. |
| GET | `/overview` | — | Room count, lowest rate, hall summary, menu count, coordinates. |

---

## Enquiries

`POST /api/inquiries` — public (optional auth). JSON body, write rate limit.

```json
{
  "name": "Ayesha Khan",
  "email": "ayesha@example.com",
  "phone": "03481093662",
  "serviceType": "room",
  "message": "A quiet double room for two nights in March.",
  "eventDate": "2027-03-10",
  "guestCount": 2
}
```

`serviceType`: `room`, `restaurant`, `hall`, `general`. `message` is 10–3000 characters; `eventDate` and `guestCount` are optional. Responds 201 with `{ _id, status, createdAt }`.

`GET /api/inquiries/my` — any signed-in user; returns enquiries matched by user id or email, newest first.

---

## Bookings

`POST /api/bookings` — public (optional auth), `multipart/form-data`, write rate limit.

| Field | Required | Notes |
| --- | --- | --- |
| `room` | yes | Room or hall id |
| `serviceType` | yes | `room` or `hall` |
| `checkIn`, `checkOut` | yes | ISO dates; `checkOut` after `checkIn` for rooms |
| `guests` | yes | 1–5000, within the listing capacity |
| `guestName`, `guestEmail`, `guestPhone` | yes* | Required for anonymous requests; signed-in guests may omit them and their profile is used |
| `guestCnic` | no | Max 20 characters |
| `specialRequests` | no | Max 1000 characters |
| `paymentProof` | no | Image file (JPG, PNG, WebP, AVIF), 5 MB max. Stored privately. The web form requires it. |

Responds 201:

```json
{
  "success": true,
  "data": {
    "code": "GH-4F7K2Q",
    "status": "Pending Confirmation",
    "checkIn": "2027-03-10T00:00:00.000Z",
    "checkOut": "2027-03-12T00:00:00.000Z",
    "nights": 2,
    "totalPrice": 29000,
    "depositAmount": 7250
  },
  "message": "Request received. We verify deposits by hand and confirm by email."
}
```

Conflicts return 409 when the dates overlap another active stay. Dates in the past, stays over 60 nights and capacity violations return 400.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/bookings/my` | any | Own bookings, newest first. |
| GET | `/bookings/track?code=&email=` | public | Reference plus the email used on the booking. |
| GET | `/bookings/:id/proof` | any | 302 to a short-lived private Cloudinary URL. Guests may only open their own proof. |
| PUT | `/bookings/:id/cancel` | any | Body `{ reason? }` (max 500). Only the owning guest; only while `Pending Confirmation` or `Confirmed`. |

Booking status values: `Pending Confirmation`, `Confirmed`, `Rejected`, `Cancelled`, `Completed`.

---

## Admin — `/api/admin`

Every route below requires a signed-in staff account.

### Dashboard

`GET /dashboard` — counters for bookings, pending/confirmed, rooms, new enquiries, guests, revenue, deposits; six months of revenue; recent bookings.

### Bookings

| Method | Path | Body / query | Role |
| --- | --- | --- | --- |
| GET | `/bookings` | `page, limit, status, q` (name, email or reference) | staff |
| GET | `/bookings/:id` | — | staff |
| GET | `/bookings/:id/proof` | — | staff |
| PUT | `/bookings/:id/confirm` | — | staff |
| PUT | `/bookings/:id/reject` | `{ reason }` (3–500 characters) | staff |
| PUT | `/bookings/:id/complete` | — | staff |
| PUT | `/bookings/:id/cancel` | `{ reason? }` | staff |

Transitions: `Pending Confirmation` -> confirm / reject / cancel; `Confirmed` -> complete / cancel. Anything else is a 409.

### Enquiries

| Method | Path | Body / query | Role |
| --- | --- | --- | --- |
| GET | `/inquiries` | `page, limit, status, q` | staff |
| PUT | `/inquiries/:id` | `{ status?, staffNotes?, staffResponse? }` | staff |

Status: `new`, `in-progress`, `resolved`. A staff reply stamps `respondedAt` and `respondedBy`.

### Rooms and hall

| Method | Path | Body | Role |
| --- | --- | --- | --- |
| GET | `/rooms` | — | staff |
| POST | `/rooms` | multipart: `name, description, price, capacity, amenities, roomNumber?, isAvailable?`, `images[]` (max 5) | manage |
| PUT | `/rooms/:id` | same fields, plus `removeImages` (JSON array of public ids) | manage |
| DELETE | `/rooms/:id` | — | manage |
| GET | `/hall` | — | staff |
| PUT | `/hall` | same fields as a room | manage |

`amenities` is a comma-separated string. Images are optimised to 1600x1200 and capped at 8 per listing.

### Menu

| Method | Path | Body | Role |
| --- | --- | --- | --- |
| GET | `/menu` | — | staff |
| POST | `/menu` | multipart: `name, price, category, description?, isAvailable?, isSignature?, order?, image?` | manage |
| PUT | `/menu/:id` | same, `image` replaces the current photo | manage |
| DELETE | `/menu/:id` | — | manage |

Categories: `appetizers`, `main-course`, `bbq`, `rice`, `beverages`, `desserts`, `pakistani-specials`.

### Gallery and hero slides

| Method | Path | Body | Role |
| --- | --- | --- | --- |
| GET | `/gallery` | — | manage |
| POST | `/gallery` | multipart: `image` (required), `caption?, alt?, category?, order?` | manage |
| PUT | `/gallery/:id` | `caption?, alt?, category?, order?` | manage |
| DELETE | `/gallery/:id` | — | manage |
| GET | `/hero-slides` | — | manage |
| POST | `/hero-slides` | multipart: `image` (required), `eyebrow?, title?, subtitle?, caption?, order?, isActive?` | manage |
| PUT | `/hero-slides/:id` | same metadata fields; `image` optional | manage |
| DELETE | `/hero-slides/:id` | — | manage |

Uploads accept JPG, PNG, WebP and AVIF up to 5 MB.

### Page content

| Method | Path | Body | Role |
| --- | --- | --- | --- |
| GET | `/content/:page` | — | manage |
| PUT | `/content/:page` | `{ content: { } }` | manage |

`page` is `about` or `contact`. Content is sanitised before storage (no scripts, no event handlers, bounded size).

### Accounts

| Method | Path | Body | Role |
| --- | --- | --- | --- |
| GET | `/users` | query `page, limit, role, q` | owner, manager |
| POST | `/users` | `{ name, email, phone, password, role }` | owner |
| PUT | `/users/:id` | `{ name?, email?, phone?, role?, isActive? }` | owner |
| DELETE | `/users/:id` | — | owner |

Owners cannot change their own role, disable themselves or delete their own account. The last owner account cannot be demoted or deleted.

### Profile

| Method | Path | Body | Role |
| --- | --- | --- | --- |
| GET | `/profile` | — | staff |
| PUT | `/profile` | `{ name?, email?, phone? }` | staff |
| PUT | `/profile/password` | `{ currentPassword, newPassword }` | staff |

The staff screen signs out and returns to the admin entrance after a password change. Sessions are stateless JWTs, so a token issued before the change stays valid until it expires.
