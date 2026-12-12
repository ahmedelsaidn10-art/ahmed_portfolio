# Frontend

Next.js App Router application. Run `npm run dev --workspace=frontend` from the repository root.

API requests use the same-origin `/api` path and Next.js rewrites them to `BACKEND_API_ORIGIN`. Locally it defaults to `http://localhost:4000`; for Vercel set `BACKEND_API_ORIGIN` to the Render service origin, such as `https://ahmed-portfolio-api.onrender.com` (without `/api` or a trailing slash). The proxy keeps admin cookies on the frontend domain.

## Deploy to Vercel

Import the GitHub repository into Vercel and set **Root Directory** to `frontend`. Vercel detects the Next.js framework and the npm workspace lockfile at the repository root. Add `BACKEND_API_ORIGIN` to the Production and Preview environment variables, pointing to the deployed Render API origin. No `NEXT_PUBLIC_API_URL` is needed because the browser only calls the same-origin `/api` path.
