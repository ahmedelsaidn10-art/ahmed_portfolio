# Ahmed Portfolio

Full-stack portfolio workspace with a Next.js frontend and an Express API.

## Requirements

- Node.js 22.12 or newer on the Node 22 line
- npm 10 or newer
- PostgreSQL for database-backed features

## Setup

1. Install dependencies from the repository root with `npm install`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and a private JWT secret. To enable the admin login, configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` before seeding.
3. Copy `frontend/.env.example` to `frontend/.env.local` if you need to change the backend origin (the local default is `http://localhost:4000`).
4. Apply the schema and seed initial portfolio content with `npm run db:deploy --workspace=backend` and `npm run db:seed --workspace=backend`.
5. Start both apps with `npm run dev`.

The frontend runs on port 3000 and the API on port 4000. The API health endpoint is `/api/health`.

## Deployment

The backend Render Blueprint is in [`render.yaml`](render.yaml). For Vercel, import this repository and set the project Root Directory to `frontend`; then set `BACKEND_API_ORIGIN` to the deployed Render API origin. Deployment notes are in [`frontend/README.md`](frontend/README.md) and [`backend/README.md`](backend/README.md).

## API contract

The frontend/backend request and response contract is documented in [`docs/api-contract.yaml`](docs/api-contract.yaml). It covers public portfolio reads and contact submissions, admin authentication, dashboard overview, content management, settings, and image uploads. See [`backend/README.md`](backend/README.md) for backend configuration and commands.
