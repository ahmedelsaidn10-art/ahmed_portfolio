# Portfolio API

Express and TypeScript API for the portfolio. Database access lives in feature repositories; controllers call services and return a consistent JSON envelope.

## Configure

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and a private `JWT_SECRET` of at least 32 characters.
2. To create the first administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 or more characters). The seed never changes an existing administrator's password.
3. Set all three `CLOUDINARY_*` values to enable image uploads. Contact form messages are stored in the database and managed from the admin dashboard.
4. Set `FRONTEND_ORIGIN` to the frontend's origin. For HTTPS deployments, set `COOKIE_SECURE=true`.

## Run

From the repository root:

```sh
npm run db:generate --workspace=backend
npm run db:deploy --workspace=backend
npm run db:seed --workspace=backend
npm run dev:backend
```

Use `npm run build --workspace=backend` and `npm run start --workspace=backend` for a production build. `GET /api/health` is independent of the database; public portfolio endpoints require the migration and seed data.

## Deploy to Render

The repository-root [`render.yaml`](../render.yaml) defines the backend as a Render web service. Connect the Git repository to Render and create a Blueprint from that file. The first deploy asks for these values in Render's dashboard:

- `DATABASE_URL`: the Neon connection string.
- `FRONTEND_ORIGIN`: the deployed frontend's full origin, such as `https://your-portfolio.example` (no trailing slash).
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the first admin credentials; the password must be at least 12 characters.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`: Cloudinary credentials for image uploads.

Render generates `JWT_SECRET`. The build generates Prisma, applies pending migrations, creates the first admin if it does not already exist, and compiles the API. Keep `DATABASE_URL` and admin credentials in Render's environment settings; do not commit them. The service is configured on Render's free plan for initial deployment, so it may take about a minute to wake after 15 minutes without traffic.

## API

All endpoints are under `/api`. Public reads and contact submission use `/public`; administrator features use `/admin` and require the `HttpOnly` session cookie. Admin accounts are provisioned from environment variables only; there is no public registration endpoint. The shared request and response contract is in [`../docs/api-contract.yaml`](../docs/api-contract.yaml).
