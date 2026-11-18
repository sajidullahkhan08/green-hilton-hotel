# Security notes

This document records what the code enforces today and what the operator must still do. It is a working checklist, not a certification.

## Implemented in the codebase

### Sessions and passwords

- JWT session in an `httpOnly` cookie named `gh_token`; `Secure` in production; `SameSite=Lax`; seven-day default lifetime (`COOKIE_EXPIRE`). The token is never exposed to JavaScript.
- `Authorization: Bearer` is also accepted for API clients.
- Passwords are hashed with bcrypt at cost 12. Password rules: 8–72 characters, at least one letter and one digit.
- Password reset tokens are 32 random bytes, stored only as a SHA-256 hash, valid for 30 minutes and single-use. Forgot-password always answers the same way so accounts cannot be probed.
- Staff and guest entrances are separate (`/api/auth/login` and `/api/auth/admin-login`); each rejects the other audience with 403.
- Disabled accounts cannot sign in. SQL-style injection is not a concern (MongoDB), but input is validated with express-validator and objects are sanitised with `express-mongo-sanitize`; search regexes are escaped and truncated.
- Owners cannot change their own role, disable themselves or delete themselves; the final owner cannot be demoted or deleted.

### Authorisation

- Every `/api/admin/*` route requires `protect` plus `staffOnly`.
- Writes to rooms, the hall, the menu, gallery, hero slides, page content and the content endpoints require `owner` or `manager` (`authorize` middleware).
- Account listing is limited to `owner` and `manager`; account writes are `owner` only.
- Guests can only open their own booking receipts or cancel their own bookings. Public tracking needs both the reference and the email used on the booking.
- The client mirrors these boundaries: management routes are wrapped in a role guard, receptionist navigation hides them, and a direct visit shows a "Not permitted" panel.

### Payments and booking integrity

- Prices, totals, deposit and nights are calculated on the server from the listing record; the client cannot post a price.
- Overlapping active stays are rejected by an overlap query, and availability is rechecked at submit time.
- Status changes follow an explicit transition table; arbitrary jumps return 409.
- Payment receipts are uploaded as Cloudinary `private` assets and served through a short-lived signed URL after an ownership check.

### Transport, headers and abuse limits

- Helmet sets security headers; `x-powered-by` is disabled; Cross-Origin-Resource-Policy is set to `cross-origin` so Cloudinary-hosted images render.
- CSP is disabled on the API because it serves JSON only. Set the CSP on the static host (see deployment guide).
- CORS only allows origins listed in `CLIENT_URL`, plus `http://localhost:*` when not in production.
- Request bodies are capped at 1 MB. Uploads are capped at 5 MB and 5 files per request, with an extension/MIME allowlist (JPG, PNG, WebP, AVIF) and Cloudinary format restrictions.
- Rate limits: 1500 API requests / 15 min per IP; 20 failed sensitive-auth attempts / 15 min (successful logins are not counted); 40 public writes per hour. Limits are skipped in the test environment.
- Production errors hide 5xx details; validation errors are returned as a structured list without stack traces.
- Startup refuses to run without `MONGO_URI` and `JWT_SECRET`, and refuses a `JWT_SECRET` shorter than 32 characters in production.
- Page content is constrained to a bounded JSON tree (depth 6, 80 keys, 60 array items, 5000 characters per string, 100 KB total) and is rendered as text by React, so stored markup is not executed.

## Operator responsibilities

- [ ] Serve everything over HTTPS and keep `NODE_ENV=production`.
- [ ] Keep the client and API on one origin, or subdomains of one registrable domain. The `SameSite=Lax` cookie will not be sent to a unrelated API domain. Changing it to `SameSite=None` requires HTTPS and a deliberate cross-site review.
- [ ] Set a long random `JWT_SECRET` (32+ characters) and never commit `.env`.
- [ ] Replace all seeded demo accounts; the seed prints its demo passwords on every run.
- [ ] Use separate Cloudinary and SMTP resources for production, staging and QA.
- [ ] Configure SPF, DKIM and DMARC for the sending domain.
- [ ] Add a CSP at the static host. A reasonable start: `default-src 'self'; img-src 'self' data: https://res.cloudinary.com; connect-src 'self' <api-origin>; style-src 'self' 'unsafe-inline'; script-src 'self'`.
- [ ] Ensure the platform forwards the real client IP (needed by `trust proxy` for rate limits and secure cookies).
- [ ] Enable database backups and rehearse a restore.
- [ ] Attach uptime monitoring to `/api/health` and error monitoring to the API process.
- [ ] Run `npm audit --omit=dev` in both packages on every release (CI does this).
- [ ] Review rate limits against expected traffic; a hotel with many guests behind one NAT may need a closer look at the 20-attempt auth limit.
- [ ] If you run more than one API instance, move rate-limit counters to a shared store; the default is per-process memory.

## Known limitations

- Sessions are stateless JWTs. Changing a password clears the current browser cookie, but tokens already issued remain valid until they expire. There is no server-side revocation or refresh-token rotation.
- No two-factor authentication.
- Enquiry replies are stored and shown to the guest in their account; they are not emailed. Booking confirmations, rejections and cancellations are emailed. There is no inbox or bounce processing.
- No structured audit trail beyond Morgan request logs and `respondedBy` / `confirmedAt` style stamps.
- Upload validation trusts the declared MIME type and the Cloudinary format check. There is no local image re-encoding before upload.
- The public tracking endpoint returns booking status and dates only, but anyone holding both a reference and the guest email can see them. References are random; treat them as a shared secret.
- Page content is not HTML-sanitised because it is never rendered as HTML. If you later render it via `dangerouslySetInnerHTML`, add a sanitiser first.
