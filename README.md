# yet-another-webhook-repeater

Webhook capture, inspection, forwarding, replay, realtime streaming, and CLI tooling built on Next.js App Router, Hono, tRPC, Better Auth, Drizzle, and PostgreSQL.

## Local development

```bash
pnpm install
pnpm dev
```

## Checks

```bash
pnpm typecheck
pnpm lint
```

## Architecture

- `src/app`: Next.js routes, layouts, and route handlers
- `src/app/(public)`: public app routes
- `src/app/(protected)`: authenticated app routes
- `src/features/auth`: Better Auth server/client wiring and auth UI
- `src/features/organizations`: organization queries, mutations, and UI
- `src/features/memberships`: organization membership persistence and role types
- `src/features/projects`: project provisioning, settings, and public ingest identity
- `src/features/webhook-ingestion`: machine-facing request normalization and ingest orchestration
- `src/features/webhook-events`: canonical immutable event storage and future query helpers
- `src/app/api/trpc/[trpc]/route.ts`: frontend-to-backend app API
- `src/app/api/ingest/[projectKey]/route.ts`: machine-facing webhook ingestion
- `src/app/api/realtime/events/route.ts`: machine-facing realtime SSE endpoint
- `src/app/api/cli/device/route.ts`: CLI-oriented machine endpoint namespace
- `src/features`: business domains
- `src/lib`: infrastructure wiring
- `src/components`: reusable UI primitives and providers
- `src/entrypoints`: non-web entrypoints such as the CLI

## Repository structure notes

- `src/features/*`: domain logic grouped by feature
- `src/lib/*`: shared infrastructure wiring only
- `src/components/*`: reusable UI primitives and providers
- `src/entrypoints/*`: non-web entrypoints like the CLI and future workers
- Hono stays thin and only adapts machine-facing endpoints to feature services
- tRPC is reserved for authenticated app-facing API calls

## .env.local

Create `.env.local` with these values:

```bash
DATABASE_URL="postgresql://yawr:yawr@localhost:5437/yawr"
BETTER_AUTH_SECRET="replace-me"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
GITHUB_CLIENT_ID="replace-me"
GITHUB_CLIENT_SECRET="replace-me"
INGEST_MAX_PAYLOAD_BYTES="262144"
INGEST_RATE_LIMIT_WINDOW_MS="60000"
INGEST_RATE_LIMIT_MAX_REQUESTS="60"
INGEST_REQUIRE_SIGNING_SECRET="false"
DELIVERY_TIMEOUT_MS="10000"
DELIVERY_MAX_ATTEMPTS="3"
DELIVERY_RETRY_BACKOFF_MS="1000"
LOG_LEVEL="debug"
```

Operational guidance for first deployment lives under `docs/operations/`.

GitHub OAuth setup uses `${BETTER_AUTH_URL}/api/auth/callback/github` as the Better Auth callback. For local development, register `http://localhost:3000/api/auth/callback/github` in your GitHub OAuth app. For production, register the deployed HTTPS origin.

## Planned route surface

- `/api/auth/*`
- `/api/trpc/*`
- `/api/ingest/:projectKey`
- `/api/realtime/events`
- `/api/cli/device`

## Current app surface

- `/`: public landing page
- `/sign-in`: GitHub OAuth entrypoint for browser auth
- `/sign-up`: GitHub OAuth onboarding entrypoint
- `/dashboard`: protected app shell with current organization context
- `/dashboard/projects/:projectId`: project settings and stable webhook URL
- `/dashboard/projects/:projectId/events`: project-scoped event explorer
- `/dashboard/projects/:projectId/events/:eventId`: event detail view
- `/api/ingest/:projectKey`: public webhook capture endpoint with canonical event storage
