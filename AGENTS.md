# AGENTS.md

Guidance for AI coding agents working in this repo. Human setup instructions live in
`README.md`; this file captures the conventions and gotchas that aren't obvious from the code.

## What this is

A demo app for managing doctor appointments, built around the **DHTMLX Scheduler** and
**DHTMLX Booking** widgets. Three parts, orchestrated with Docker Compose:

- `frontend/` — React 18 + Vite + Redux Toolkit + React Router (HashRouter). The
  scheduler/booking integration is the whole point of the demo.
- `backend/` — Express + Sequelize + PostgreSQL, JWT auth.
- `postgres/` — PostgreSQL container.

## Running

- Production: `docker-compose up --build`
- Development: `docker-compose -f docker-compose.dev.yml up --build`
- Frontend on `:3000`, backend API on `:3001`.
- Outside Docker you need **Node 22** (Vite requires Node `^20.19 || >=22.12`). Then
  `npm install` and `npm run dev` / `npm run build` inside `frontend/` and `backend/`.

## Critical gotchas

- **DHTMLX packages come from a private registry.** `@dhx/trial-scheduler` and
  `@dhx/trial-booking` install from `https://npm.dhtmlx.com`, configured in `frontend/.npmrc`.
  Do **not** delete `.npmrc`, and do **not** commit vendored DHTMLX library builds into the
  repo — these are commercial trial packages under DHTMLX's evaluation license. The Docker
  builds copy `.npmrc` before `npm install`; without it the install 404s on the public registry.
- **The database is wiped on every backend start.** `RESET_DB` defaults to `true` in
  `backend/entrypoint.sh` — the DB is dropped, recreated, and reseeded each boot. Set
  `RESET_DB=false` to persist data.
- **This is a demo, not a security reference.** Hardcoded demo credentials, an insecure default
  `JWT_SECRET`, and a localStorage-based session are intentional for a throwaway demo. Don't
  copy these patterns into production, and don't "harden" them in ways that break the demo flow
  without asking.
- **Scheduler/booking templates render raw HTML.** Client-entered text flows into the templates,
  so it must be escaped — use `frontend/src/utils/escapeHtml.js`. Never interpolate un-escaped
  user data into a template (XSS).
- **Don't `npm audit fix --force` the backend.** Sequelize 6 depends on an old `uuid`; the only
  `--force` "fix" is downgrading Sequelize to 3.30.0. It's pinned forward instead via
  `"overrides": { "uuid": "^11.1.1" }` in `backend/package.json` — leave that override in place.

## Where things live

- **Manager booking calendar (the main scheduler integration):**
  `frontend/src/components/manager/Bookings/` — split into single-responsibility modules
  (`transforms`, `bookingSchedulerConfig`, `bookingTemplates`, `clientAutocomplete`,
  `bookingEvents`, `timespans/*`, `constants`) plus a `useBookingScheduler` hook. Keep this
  shape; prefer adding a focused module over growing `Bookings.jsx`.
- **Other scheduler views:** `MyAppointments.jsx`, `PastAppointments.jsx`,
  `EmployeeScheduler.jsx`, `SettingsScheduler.jsx`. **Client booking widget:** `Booking.jsx`.
- **Auth/session:** `frontend/src/auth/session.js` (single serialized `auth` localStorage key)
  and `frontend/src/apiClient.js` (Axios instance that attaches the token and self-heals on
  `401`). Backend auth lives in `backend/src/middlewares/authMiddleware.js`.

## Conventions

- Treat changes to the scheduler/booking integration as **behavior-preserving** unless changing
  that behavior is the explicit task — these widgets are stateful and easy to regress.
- Prefer small, single-responsibility modules over large all-in-one files.
- Lint before finishing: `npm run lint` in `frontend/` and `backend/` (or `npm run lint:frontend`
  / `lint:backend` from the repo root). Format with `npm run format` (Prettier).
- Keep `npm audit` clean of high/critical in all three workspaces (root, `frontend/`, `backend/`).
- Files are UTF-8 without BOM. `backend/entrypoint.sh` must keep **LF** line endings, or the
  container fails to start.
