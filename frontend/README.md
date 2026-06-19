# Frontend — Doctor Appointment Demo

React + Vite single-page app for the [Doctor Appointment Management demo](../README.md).
It uses **DHTMLX Scheduler** (manager bookings, staff and clinic schedules) and
**DHTMLX Booking** (client appointment booking).

## Running

The app is normally run via Docker Compose from the repo root — see the
[root README](../README.md). To run just the frontend locally:

~~~bash
npm install
npm run dev      # dev server on http://localhost:3000
npm run build    # production build to dist/
npm run preview  # serve the production build
~~~

## DHTMLX packages

The Scheduler and Booking widgets are installed from the DHTMLX npm registry as trial
builds. The scoped registry is configured in [`.npmrc`](.npmrc):

~~~
@dhx:registry=https://npm.dhtmlx.com
~~~

No auth token is needed for the trial packages (`@dhx/trial-scheduler`,
`@dhx/trial-booking`). These are commercial libraries — use them under a valid license or
evaluation agreement (see the root README's License section).

## Structure

- `src/pages/` — top-level routed pages (login, client dashboard, manager dashboard)
- `src/components/` — UI components grouped by area (`client/`, `manager/`, `layout/`, `auth/`, ...)
- `src/features/` — Redux Toolkit slices
- `src/auth/session.js` — auth session storage (token / user id / role)
- `src/utils/` — shared helpers
