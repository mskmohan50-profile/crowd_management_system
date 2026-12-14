# Crowd Management System

A real-time crowd management dashboard built with React + Vite + TypeScript + Tailwind CSS.

It provides a secure login, live occupancy overview, demographic/occupancy trends, and paginated crowd entry/exit records using the backend APIs.

## Features

- **Login:** Email/login ID + password (masked with show/hide), inline auth errors, redirect to dashboard on success.
- **Overview dashboard:**
  - Live Occupancy (real-time Socket.IO updates)
  - Today’s Footfall (with comparison vs previous day)
  - Average Dwell Time (with comparison vs previous day)
  - Occupancy timeline chart
  - Demographics timeline (Male vs Female)
  - Visitor split (donut)
  - Live movement/alerts feed
- **Crowd Entries:** Visitor name, gender, entry time, exit time, dwell time, date filter, pagination.
- **Real-time:** Socket.IO listeners for `alert` and `live_occupancy` events.

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS v4
- Recharts
- Socket.IO Client
- React Router

## Setup

```bash
npm install
```

Create `.env` (or copy from `.env.example`):

```env
VITE_API_BASE=https://hiring-dev.internal.kloudspot.com
VITE_SOCKET_URL=
VITE_SITE_ID=
VITE_USE_MOCK=false
```

### Environment variables

| Variable | Description |
|---|---|
| `VITE_API_BASE` | Backend API base URL |
| `VITE_SOCKET_URL` | Socket.IO URL (defaults to `VITE_API_BASE` when empty) |
| `VITE_SITE_ID` | Optional manual site ID fallback (app also auto-resolves from `/api/sites`) |
| `VITE_USE_MOCK` | `true` for local mock data, `false` for real backend |

## Run

```bash
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Staging Test Accounts

- `test@test.com` / `1234567890`
- `dummy@example.com` / `1234567890`

## Backend APIs Used

- `POST /api/auth/login`
- `POST /api/analytics/dwell`
- `POST /api/analytics/footfall`
- `POST /api/analytics/occupancy`
- `POST /api/analytics/demographics`
- `POST /api/analytics/entry-exit`
- `GET /api/sites` (used to auto-resolve `siteId`)

Socket.IO events:
- `alert`
- `live_occupancy`

Swagger reference: `https://hiring-dev.internal.kloudspot.com/api-docs/`

## Deploy (Vercel)

1. Import the repo into Vercel.
2. Framework: **Vite**
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add env vars:
   - `VITE_API_BASE=https://hiring-dev.internal.kloudspot.com`
   - `VITE_USE_MOCK=false`
6. Deploy.

`vercel.json` is included for SPA routing. Netlify `_redirects` is also included in `public/`.

## Notes

- The app auto-resolves `siteId` from `/api/sites` after login (or lazily for existing sessions) because analytics endpoints require it.
- Request/response field mapping is centralized defensively in `src/api/analytics.ts`, `src/api/normalize.ts`, and `src/api/socket.ts` to align with Swagger.
