# Green Hilton Hotel

A full-stack booking website and staff desk for Green Hilton Hotel, Shangla Top, Khyber Pakhtunkhwa. Guests browse rooms, the wedding hall, the kitchen and the valley gallery, then send a booking request with a deposit receipt. Staff verify the deposit, confirm or reject the stay, and answer enquiries from one role-gated desk.

- **Client:** React 19, Vite, React Router, Axios, custom CSS design system
- **Server:** Node.js, Express 4, Mongoose 8, JWT in an httpOnly cookie, Cloudinary, Nodemailer
- **Tests:** Node test runner, Supertest, `mongodb-memory-server` (45 tests)

## Contents

| Document | Purpose |
| --- | --- |
| [docs/API.md](docs/API.md) | Every endpoint, payload, role gate and error shape |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Production topology, environment variables, seed and go-live checklist |
| [docs/SECURITY.md](docs/SECURITY.md) | Implemented controls, operational checks and known limits |

## Features

### Public site

- Home page with a managed hero carousel, live rates and service overview
- Rooms index with price, capacity, sort and search filters; room detail pages with availability and quote
- Wedding hall page with capacity, rates and availability check
- Restaurant menu grouped by category
- Gallery with managed captions and categories
- About and contact pages whose copy is edited from the desk
- Booking request form with live availability, automatic quote, 25% deposit and receipt upload
- Booking tracking by reference and email — no account required
- Enquiry form for rooms, the kitchen, the hall and general questions
- Optional guest account: register, sign in, my bookings, my enquiries, cancel a booking, profile and password reset

### Staff desk (`/admin`)

- Dashboard: booking and enquiry counters, confirmed revenue, deposits, 6-month revenue chart, recent bookings
- Booking ledger with status/search filters, payment proof, confirm / reject / complete / cancel actions
- Enquiry book with internal notes and a reply to the guest
- Room inventory, hall configuration and menu editing (with Cloudinary images)
- Gallery, hero slides and about/contact copy editing
- Account management and personal staff profile with password change

### Roles

| Area | Owner | Manager | Receptionist |
| --- | :---: | :---: | :---: |
| Dashboard, bookings, enquiries, my profile | yes | yes | yes |
| Rooms, hall, menu (management pages) | yes | yes | no |
| Gallery, hero slides, page content | yes | yes | no |
| Accounts page | full control | read only | no |

The API enforces the same boundaries: management writes require `owner` or `manager`, account writes require `owner`, and the frontend hides or blocks pages a role cannot use.

## Project layout

```
client/
  src/
    api.js              Axios client, error helpers
    components/ui/      Buttons, fields, modal, badges, empty states
    components/layout/  Public shell, navbar, footer
    pages/              Public pages and auth screens
    Admin/              Staff desk modules
    context/            Auth provider and role labels
    styles/             Tokens, base, layout, components, pages, admin
server/
  app.js                Express app, security middleware, health check
  server.js             Process entry point
  config/               Environment parsing and Cloudinary
  middleware/           Auth, RBAC, validation, rate limits, uploads, errors
  models/               Mongoose schemas
  routes/               Public, auth and admin routers
  services/             Booking, auth, enquiry, dashboard, image handling
  utils/                Pricing, availability, cookies, notifications, errors
  validators/           express-validator chains
  tests/                Node test runner suites
  scripts/qa-server.js  In-memory seeded API for browser QA
```

## Local setup

Requirements: Node.js 20 or newer, MongoDB 6 or newer (local or Atlas), and optionally Cloudinary and SMTP credentials.

```bash
# 1. API
cd server
cp .env.example .env          # set MONGO_URI and JWT_SECRET at minimum
npm install
npm run seed                  # wipes and reseeds the database
npm run dev                   # http://localhost:5000

# 2. Client (second terminal)
cd client
npm install
npm run dev                   # http://localhost:5173, proxies /api to :5000
```

`npm run seed` is destructive: it deletes and re-creates all collections. It refuses to run when `NODE_ENV=production` unless `FORCE_SEED=1` is set.

### Demo logins (from the seed)

| Role | Email | Password |
| --- | --- | --- |
| Owner | `owner@greenhilton.pk` | `OwnerDemo!2026` |
| Manager | `manager@greenhilton.pk` | `ManagerDemo!2026` |
| Receptionist | `reception@greenhilton.pk` | `FrontDeskDemo!2026` |
| Guest | `guest@greenhilton.pk` | `GuestDemo!2026` |

Change or remove these accounts before launch.

### Browser QA without a database

```bash
cd server
node scripts/qa-server.js     # seeded in-memory MongoDB on :5000
```

Then run the client against it. The script never touches your real database. If Cloudinary is configured in `.env`, uploads still go to that account, so point QA at a dedicated Cloudinary environment when possible.

## Scripts

| Directory | Command | What it does |
| --- | --- | --- |
| `client` | `npm run dev` | Vite dev server on :5173 |
| `client` | `npm run build` | Production bundle in `client/dist` |
| `client` | `npm run lint` | ESLint (flat config, react-hooks rules) |
| `client` | `npm run preview` | Serve the built bundle |
| `server` | `npm run dev` | API with `node --watch` |
| `server` | `npm start` | API for production |
| `server` | `npm run seed` | Wipe and reseed the database |
| `server` | `npm test` | 45 unit and API integration tests |

## Pricing and booking rules

- The hall is booked per event day; rooms are booked per night, up to 60 nights.
- The deposit is 25% of the total, rounded up to the rupee.
- Double bookings are rejected by an overlap query on active bookings, and the API rechecks availability at submit time.
- Booking states: `Pending Confirmation` -> `Confirmed` -> `Completed`, with `Rejected` and `Cancelled` branches. Transitions are validated server-side.
- Payment receipts are stored privately in Cloudinary and streamed only to the owning guest or staff.

## Environment variables

All server variables are documented in [`server/.env.example`](server/.env.example). The essentials:

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGO_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | 32+ characters in production |
| `CLIENT_URL` | yes in production | Comma-separated allowed origins for CORS |
| `PORT` | no | Defaults to 5000 |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for uploads | Uploads return 503 when unset |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `FROM_EMAIL`, `FROM_NAME` | for email | Booking confirmations and password resets |
| `HOTEL_PHONE`, `HOTEL_EMAIL` | no | Shown on the public site |
| `SEED_*_PASSWORD` | seed only | Never set in production |

Client: set `VITE_API_URL` to the API origin in production (for example `https://api.example.com/api`). When the site and API share an origin, leave it unset and proxy `/api`.

## Verification

```bash
cd client && npm run lint && npm run build
cd server && npm test
cd client && npm audit --omit=dev
cd server && npm audit --omit=dev
```

Continuous integration runs the same checks from [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

The interface has also been exercised end to end at 1440 px and 390 px: public browsing, booking and tracking, enquiry submission, staff sign-in, booking confirmation, enquiry replies, inventory/menu/gallery/hero CRUD, content and hall saves, account lifecycle, password change and receptionist read-only boundaries.
