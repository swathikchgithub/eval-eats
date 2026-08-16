# Deficit Engine

Find takeout restaurants near a zip code, ingest their menus with AI-generated
items and LLM-estimated nutrition facts, then filter by calories, protein,
and carbs to find meals that fit your macro goals.

## Stack

- **Next.js 16** (App Router) — frontend + API routes
- **Prisma 7** + **Postgres** — data storage
- **BullMQ** + **Redis** (Upstash) — background job queue for ingestion
- **OpenAI** — menu generation + nutrition estimation
- **`@upstash/ratelimit`** — per-IP rate limiting on API routes, via `src/proxy.ts`

## Local development

1. Copy `.env.local` with the variables listed in [Environment variables](#environment-variables) below.
2. Start a local Postgres:
   ```bash
   npx prisma dev
   ```
3. Push the schema to it:
   ```bash
   npx prisma db push
   ```
4. In one terminal, start the app:
   ```bash
   npm run dev
   ```
5. In another terminal, start the background worker (it processes ingestion jobs):
   ```bash
   npm run worker
   ```

Open [http://localhost:3000](http://localhost:3000). Use `/guide` for a walkthrough of the app itself.

## Environment variables

| Variable | Used by | Notes |
|---|---|---|
| `DATABASE_URL` | app, worker | Postgres connection string |
| `REDIS_URL` | app, worker | Redis connection string (BullMQ queue) |
| `OPENAI_API_KEY` | worker | Menu generation + nutrition estimation |
| `UPSTASH_REDIS_REST_URL` | app | REST endpoint used by the rate limiter (`src/proxy.ts`) |
| `UPSTASH_REDIS_REST_TOKEN` | app | REST token used by the rate limiter |

`UPSTASH_REDIS_REST_URL`/`TOKEN` are separate from `REDIS_URL` on purpose:
`REDIS_URL` is a raw TCP connection (what BullMQ needs), while the REST
credentials are what `@upstash/ratelimit` uses from the edge/serverless
runtime. If you're using Upstash for Redis, both come from the same
database's dashboard page.

## Deployment

The app and the worker are deployed **separately**, because the worker is a
long-running process (it holds a persistent connection to Redis and processes
jobs indefinitely) and Vercel's serverless functions aren't built for that.

- **Vercel** hosts the Next.js app (pages + API routes).
- **Railway** hosts the Postgres database and the worker as a persistent service.
- **Upstash** continues to host Redis (already used in local dev — no change needed).

### 1. Provision Postgres on Railway

1. Create a Railway project, add a **Postgres** service from the template gallery.
2. Open its **Variables** tab and copy the `DATABASE_URL` it generates. Use the
   **public** connection string (not the private/internal one) since Vercel
   isn't on Railway's private network.
3. From your local machine, push the schema to it once:
   ```bash
   DATABASE_URL="<railway-public-database-url>" npx prisma db push
   ```

### 2. Deploy the worker on Railway

1. In the same Railway project, add a new service from this GitHub repo.
2. Override its start command to:
   ```
   npm run worker
   ```
3. Set its environment variables: `DATABASE_URL` (from step 1), `REDIS_URL`
   (your Upstash Redis URL), `OPENAI_API_KEY`.
4. The worker has no HTTP server, so **turn off Railway's health check** for
   this service (or it'll be marked unhealthy for never responding on a port).

### 3. Deploy the app on Vercel

1. Import this repo into Vercel — it auto-detects Next.js, no config needed.
2. Set its environment variables: `DATABASE_URL` (same Railway Postgres as
   the worker), `REDIS_URL`, `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL`,
   `UPSTASH_REDIS_REST_TOKEN`.
3. Deploy. `/api/health` checks the database connection and can be wired up
   as Vercel's own health/monitoring check if desired.

### Notes

- Re-ingesting a restaurant that's already in the database adds a fresh
  batch of items rather than updating the existing ones (see the
  [`/guide`](/guide) page) — worth knowing before scripting bulk re-ingestion
  in production.
- The schema has no `prisma/migrations` history (it's applied via
  `prisma db push`). That's fine for a project this size, but if the schema
  starts changing under real user data, switch to `prisma migrate dev` /
  `migrate deploy` so changes are tracked and reversible.
