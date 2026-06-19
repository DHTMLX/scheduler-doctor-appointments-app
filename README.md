# Doctor Appointment Management Demo App

This repository contains a demo application for managing doctor appointments. The app consists of a **frontend**, **backend**, and a **PostgreSQL database**, all orchestrated using **Docker Compose**.

## Live Demo

[https://dhtmlx.com/docs/demo/doctor-appointment-react/demo-app](https://dhtmlx.com/docs/demo/doctor-appointment-react/demo-app)

## Features 

- **Frontend** - built with React, using DHTMLX Scheduler and DHTMLX Booking widgets for appointment scheduling and managing work schedule.
- **Backend** - Node.js with Express and Sequelize ORM for API and database interaction.
- **Database** - PostgreSQL for storing application data.
- **Dockerized** - fully containerized setup for easy deployment and development.

## Project Structure

~~~bash
├── backend/ # backend API and database models
├── frontend/ # React-based frontend application
├── postgres/ # PostgreSQL Docker configuration
├── docker-compose.yml # Production Docker Compose configuration
├── docker-compose.dev.yml # Development docker compose configuration
├── .env.sample # Environment variable sample file
└── README.md # Project documentation
~~~

## Prerequisites

- [Docker](https://www.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Node.js](https://nodejs.org/) 22+ — only needed if you run the frontend/backend directly, outside Docker

## Getting Started

### 1. Unpack the archive or clone the repository

### 2. Configure Environment Variables (optional for Dev mode)

Copy the `.env.sample` file to `.env` and update the values as needed.

~~~bash
cp .env.sample .env
~~~

- `BACKEND_URL` - url of the backend app, the frontend will send API requests there
- `FRONTEND_URL` - origin of the frontend app for CORS configuration on the backend
- `JWT_SECRET` - secret used to sign auth tokens. Set a stable value so logins survive backend restarts; if unset it falls back to an insecure built-in default (fine for a throwaway demo, but **change it for any real deployment**)
- `JWT_EXPIRES_IN` - lifetime of issued tokens (e.g. `1h`, `7d`)

### 3. Start the Application

**For Production:**

~~~bash
docker-compose up --build
~~~

**For Development:**

~~~bash
docker-compose -f docker-compose.dev.yml up --build
~~~

### 4. Access the Application

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:3001](http://localhost:3001)

### Demo Accounts

The login screen has **Login as Client** and **Login as Manager** buttons that sign in with the seeded demo users:

| Role | Email | Password |
|------|-------|----------|
| Client | `client@example.com` | `clientpassword` |
| Manager | `manager@example.com` | `managerpassword` |

> **Note:** the database is dropped, recreated, and reseeded every time the backend container starts — `RESET_DB` defaults to `true` in `backend/entrypoint.sh`. Any data you create is wiped on restart/redeploy. Set `RESET_DB=false` (e.g. in your `.env` / compose environment) to persist data across restarts.

### Clearing Database Cache

To clear the database cache, run:

~~~bash
docker-compose down --volumes
~~~

## Frontend 

The frontend is a React-based application located in the `frontend/` directory. It uses:

- **DHTMLX Scheduler** for managing appointments, staff schedule and clinic schedule in manager pages.
- **DHTMLX Booking** for booking appointments in client pages.

> **DHTMLX packages.** The Scheduler and Booking widgets install from the DHTMLX npm registry as the trial packages `@dhx/trial-scheduler` and `@dhx/trial-booking`, configured in `frontend/.npmrc` (`@dhx:registry=https://npm.dhtmlx.com` — no auth token needed for the trial). Keep `.npmrc` in place: the Docker builds copy it *before* `npm install`, and without it `npm` looks for the `@dhx` packages on the public registry and fails with a `404`. For production, swap the trial packages for your licensed DHTMLX build.

## Backend 

The backend is a Node.js application located in the `backend/` directory. It uses:

- **Express** for API routing.
- **Sequelize** for database interaction.

## Database 

The database is a PostgreSQL instance configured via Docker Compose. Data models and migrations are managed using Sequelize.

## Troubleshooting

### Backend Entrypoint Script Fails on Windows

The `backend/entrypoint.sh` file is a shell script used as the entry point for the backend container. On Windows, this file may have **CRLF** line endings when cloned, which will cause errors in Docker. To fix this issue, you need to convert the line endings to **LF**.

#### Steps to Fix:

1. Open the `backend/entrypoint.sh` file in a text editor that supports line-ending conversion (e.g., VS Code).
2. In VS Code:
   - Open the file.
   - Look at the bottom-right corner of the editor, where it shows the current line ending (e.g., `CRLF`).
   - Click on it and select `LF` from the dropdown menu.
3. Save the file.

## Useful Links

- **DHTMLX Scheduler Documentation**: [https://docs.dhtmlx.com/scheduler/](https://docs.dhtmlx.com/scheduler/)
- **DHTMLX Scheduler Product Page**: [https://dhtmlx.com/docs/products/dhtmlxScheduler/](https://dhtmlx.com/docs/products/dhtmlxScheduler/)
- **DHTMLX Booking Documentation**: [https://docs.dhtmlx.com/booking/](https://docs.dhtmlx.com/booking/)
- **DHTMLX Booking Product Page**: [https://dhtmlx.com/docs/products/dhtmlxBooking/](https://dhtmlx.com/docs/products/dhtmlxBooking/)

## License

This project is for demonstration purposes only and is not intended for production use.

The code in this repository is released under the **MIT License**.

**DHTMLX Scheduler** is a commercial library - use it under a valid license or [evaluation agreement](https://dhtmlx.com/docs/products/dhtmlxScheduler/download.shtml).

**DHTMLX Booking** is a commercial library - use it under a valid license or [evaluation agreement](https://dhtmlx.com/docs/products/dhtmlxBooking/download.shtml).


