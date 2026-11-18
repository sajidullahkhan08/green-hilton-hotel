# Working notes for agents

Green Hilton Hotel: Express API in `server/`, React (Vite) SPA in `client/`. Two independent npm packages; there is no root package.json.

## Commands

```bash
cd client && npm run dev          # :5173, proxies /api to :5000
cd client && npm run lint         # ESLint flat config
cd client && npm run build
cd server && npm run dev          # :5000, node --watch
cd server && npm test             # node --test tests/
cd server && node scripts/qa-server.js   # seeded in-memory DB for browser QA
```

`npm run seed` wipes every collection and refuses in production without `FORCE_SEED=1`.

## API contract

- Single resource: `{ success, data, message? }`. Lists with pagination: `{ success, items, pagination }`. Plain lists: `{ success, count, data }`. Errors: `{ success, message, code, errors? }`.
- Exception: auth endpoints return `{ success, user }`.
- Validation failures are 422 with `errors: [{ field, message }]`; `client/src/api.js` maps them with `getFieldErrors`.
- Prices, totals, deposits and nights are computed server-side (`server/utils/pricing.js`). Never accept them from a client.

## Authorisation

- Server: every `/api/admin/*` route is staff. Writes to inventory, menu, gallery, hero and content use `authorize('owner', 'manager')`; user writes are `owner` only.
- Client: `RequireStaff` gates the desk, `RequireRole` wraps management pages in `client/src/App.jsx`. Receptionist navigation hides those pages.
- When adding a management page, add the API gate, the `RequireRole` wrapper and the nav visibility rule together.

## React conventions

- Effects that fetch must use the cancelled-flag pattern and depend only on primitives or query objects, never on function identifiers:

```js
useEffect(() => {
  let cancelled = false;
  const load = async () => { /* ... */ };
  load();
  return () => { cancelled = true; };
}, [query, page, reloadKey]);
```

eslint-plugin-react-hooks v7 rejects `set-state-in-effect` patterns and unstable dependencies. Manual refresh uses a `reloadKey` counter.
- Save handlers close their modal on success and toast the outcome; server field errors render inline through `Field`.
- Number inputs for money use `step="1"` (or a valid constraint). A `step` that does not divide the value silently blocks native form submission.

## Design system

- Tokens live in `client/src/styles/tokens.css` (paper/pine/mist/signal, Archivo + Literata + IBM Plex Mono). Flat plates, hairline rules and topo lines; no rounded gradient cards.
- Reuse `components/ui` primitives (Button styles via `btn btn--*`, `Field`, `Modal`, `StatusBadge`, `EmptyState`, `Pagination`, `Loader`) and admin classes (`admin-panel`, `admin-page-head`, `data-table`, `form-grid`, `editor-grid`).

## Data and booking rules

- Booking states: `Pending Confirmation`, `Confirmed`, `Rejected`, `Cancelled`, `Completed`. Transitions are enforced in `server/services/bookingService.js`.
- Overlap checks use `server/utils/availability.js`; deposit is 25% rounded up; hall bookings are one day.
- Uploads go through `server/utils/cloudinaryUpload.js`; payment receipts are private and served via signed URLs.
- Tests set `NODE_ENV=test`, which disables rate limits and email; integration tests use `mongodb-memory-server`.

## Before claiming a change works

`npm run lint`, `npm run build`, `npm test` and `npm audit --omit=dev` in both packages. For UI work, run the client against `scripts/qa-server.js` and check desktop (1440 px) and mobile (390 px) states.
