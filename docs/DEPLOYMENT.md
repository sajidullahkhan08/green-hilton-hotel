# Deployment guide

The app is two deployables: the Express API in `server/` and the static Vite bundle in `client/dist`. MongoDB Atlas, Cloudinary and an SMTP provider are external managed services.

## Recommended topology

```
                    ┌──────────────────────────────┐
Browser ── HTTPS ──▶│ app.example.com              │
                    │  /        -> client/dist     │
                    │  /api/*   -> Express :5000   │
                    └──────────────┬───────────────┘
                                   │
                     MongoDB Atlas │ Cloudinary │ SMTP
```

Serve both the SPA and the API from **one origin** (a path-based reverse proxy, or the client and API on subdomains of the same registrable domain, for example `www.example.com` and `api.example.com`). The session cookie is `SameSite=Lax`; a cross-site API origin such as `app.vercel.app` calling `api.onrender.com` will not receive the cookie. Same-origin or same-site is a deployment requirement, not an optional nicety.

If you must use a truly cross-site API origin, change `sameSite` to `'none'` in `server/utils/cookies.js` (with `secure: true` in production) and re-test sign-in in every browser you support.

## 1. Database

1. Create a MongoDB Atlas cluster and a database user.
2. Allow the API host's egress IPs (or `0.0.0.0/0` only if your host requires it).
3. Copy the SRV connection string into `MONGO_URI`, including a database name, for example `mongodb+srv://user:pass@cluster.mongodb.net/green-hilton`.
4. Enable Atlas backups. Booking, account and content records are the only state in the system.

Mongoose creates the declared indexes on first use. For a busy production database, build indexes during a maintenance window and monitor slow queries for `Booking` overlap lookups.

## 2. Image storage

1. Create a Cloudinary account; copy cloud name, API key and secret.
2. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` on the API service.
3. Use a separate Cloudinary environment for staging and QA if possible.

Without these variables, upload endpoints answer 503 while the rest of the site keeps working.

## 3. Email

Set `SMTP_HOST`, `SMTP_PORT` (587 with STARTTLS), `SMTP_EMAIL`, `SMTP_PASSWORD` and, ideally, `FROM_EMAIL` and `FROM_NAME`. Booking confirmations, rejections, cancellations and password resets are sent through Nodemailer. Configure SPF, DKIM and DMARC on the sending domain, and send one test booking before launch.

Email delivery failures are logged and never block a booking action.

## 4. API service

Environment:

```dotenv
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=<at least 32 random characters>
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
CLIENT_URL=https://app.example.com
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
SMTP_HOST=...
SMTP_PORT=587
SMTP_EMAIL=...
SMTP_PASSWORD=...
FROM_EMAIL=reservations@example.com
FROM_NAME=Green Hilton Hotel
HOTEL_PHONE=03481093662
HOTEL_EMAIL=reservations@greenhilton.pk
```

Notes:

- The server refuses to start without `MONGO_URI` or `JWT_SECRET`, and rejects `JWT_SECRET` shorter than 32 characters in production.
- `trust proxy` is enabled in production, so the platform must forward the client IP (standard on Render, Railway, Fly, Heroku and nginx). Rate limiting and secure cookies depend on it.
- Health check: `GET /api/health`. Point the platform probe at it.
- Start command: `npm start` from `server/`. Node 20+.
- Do not run `npm run seed` in production. Seed is destructive and refuses unless `FORCE_SEED=1`; there is no reason to force it against live data.

### Render example

- New Web Service, root directory `server/`, build `npm ci`, start `npm start`.
- Add the environment variables above; set the health check path to `/api/health`.
- Create the first owner account with the seed against a **fresh** database, then immediately change the seeded passwords or delete the demo users.

### Railway or Fly.io

Use the same build/start commands and variables. Keep a single API instance unless you move rate limiting to a shared store; the default memory store is per process.

## 5. Client

```bash
cd client
npm ci
VITE_API_URL= npm run build   # same-origin deployment: leave empty
```

Deploy `client/dist` to a static host (Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, nginx).

- SPA routing: rewrite all unknown paths to `index.html`.
- `VITE_API_URL` is baked in at build time. Use `https://api.example.com/api` only when the API is on a different origin; otherwise omit it so requests go to `/api` on the same origin.
- Cache hashed assets under `/assets/` for a year; serve `index.html` with `no-cache`.
- Set a Content Security Policy at the CDN/host. The API disables Helmet's CSP because it serves JSON only; the static host is the right place for `script-src 'self'`, `img-src 'self' data: https://res.cloudinary.com`, and `connect-src 'self' https://api.example.com`.

Vercel example: project root `client/`, build `npm run build`, output `dist`, add a rewrite `/(.*)` to `/index.html` that excludes `/assets/*`. Add `VITE_API_URL` in project settings when the API lives elsewhere, and remember the same-site cookie rule above.

## 6. First-run sequence

1. Deploy MongoDB Atlas, Cloudinary and SMTP.
2. Deploy the API with production variables.
3. Seed once (or create an owner manually), then sign in at `/admin/login`.
4. Replace the demo accounts and demo content. The seed wipes every collection, so never point it at a database with real data.
5. Upload real rooms, hall details, menu, gallery and hero slides.
6. Deploy the client bundle.
7. Run the go-live checks below.

## 7. Go-live checklist

- [ ] `GET /api/health` returns `status: ok` and `database: connected`
- [ ] `JWT_SECRET` is 32+ characters and unique to this deployment
- [ ] `NODE_ENV=production` and HTTPS on both hosts
- [ ] Client and API share an origin or a registrable domain
- [ ] `CLIENT_URL` exactly matches the public client origin (scheme included)
- [ ] Demo logins removed or their passwords rotated
- [ ] Cloudinary upload, private receipt download and image deletion tested
- [ ] Booking confirmation, rejection and cancellation emails arrive
- [ ] Password reset email arrives and the link works
- [ ] Mobile layout checked at 390 px; desktop at 1440 px; no horizontal scroll
- [ ] Database backups enabled and a restore rehearsed
- [ ] Error monitoring and uptime checks attached to `/api/health`
- [ ] `npm audit --omit=dev` clean in both packages
- [ ] Rate limits reviewed for expected traffic (see `server/middleware/rateLimits.js`)

## 8. Operating notes

- Logs: Morgan writes combined logs in production. Collect stdout from the platform; there is no file logging.
- Scaling: the API is stateless apart from in-memory rate limit buckets. Multiple instances need a shared rate-limit store if strict limiting matters.
- Uploads: deleting a room, menu item, gallery image or slide also deletes its Cloudinary asset. Orphaned assets can occur if a database record is removed manually.
- Booking integrity: availability is rechecked at submit time and transitions are validated server-side. Do not edit booking statuses directly in the database; use the desk so guests are notified.
