# Aurix

Aurix is the AI Recommendation OS and system of record for recommendation visibility, competitive performance, and optimization actions.

## Current implementation status

This repository includes a production-oriented foundation for Phase 0/1 and initial module surfaces:

- Next.js 15 App Router shell with marketing and authenticated app routes.
- App IA scaffold with active-state sidebar navigation and module pages:
  - Overview
  - Prompt Intelligence
  - Competitor Intelligence
  - Opportunities (status workflow: open/in_progress/completed/dismissed)
  - Reports (scan history, score trend, audit feed)
  - Settings (billing + team management)
  - Onboarding (workspace + domain bootstrap)
- Workspace-aware Prisma/Postgres data model for users, memberships, domains, prompts, scan runs, snapshots, recommendation scores, issues, opportunities, audit events, and subscriptions.
- API routes with authentication + workspace authorization checks:
  - `GET/POST /api/workspaces`
  - `GET/POST /api/domains`
  - `GET/POST /api/prompts`
  - `GET/POST /api/competitors`
  - `GET/POST /api/scan-runs`
  - `GET /api/overview`
  - `GET /api/audit-events`
  - `GET /api/reports/export`
  - `GET/PATCH /api/opportunities`
  - `GET/POST/PATCH /api/memberships`
  - `POST /api/billing/checkout`
  - `POST /api/billing/portal`
  - `GET /api/health`
  - `GET /api/readiness`
- Shared API validation/error contracts and query pagination (`limit`, `offset`) on list endpoints.
- In-memory per-IP rate limiting on write endpoints (scan runs, workspace/domain/prompt/competitor writes, billing actions, opportunity updates).
- Inngest integration with staged scan processing and answer snapshot persistence.
- Mutation and scan-run audit logging to `AuditEvent`.
- Server-action onboarding flow for first workspace creation from the UI.
- App-level loading and error boundaries for resilient UX during server-rendered fetches.

## Local setup

1. Install dependencies:

```bash
npm install
```

If your environment requires a private npm registry mirror, set it before install:

```bash
NPM_CONFIG_REGISTRY=https://<your-registry-mirror> npm install
```

2. Copy env file:

```bash
cp .env.example .env.local
```

3. Set up database schema:

```bash
npx prisma generate
npx prisma db push
```

4. Seed demo data:

```bash
npx prisma db seed
```

5. Run app:

```bash
npm run dev
```

6. (Optional) Run Inngest dev server in a second terminal:

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```


## Testing

- Run unit tests:

```bash
npm run test
```

- Run coverage:

```bash
npm run test:coverage
```

- Run E2E suite:

```bash
npm run e2e
```

## Authentication behavior

- **Production mode:** Supabase auth is required for API and app access.
- Sign-in UI supports email magic-link authentication via Supabase OTP.
- App shell includes a server-action sign-out control.
- **Development mode:** if Supabase env vars are not configured, the app can fall back to `DEMO_USER_EMAIL` for local scaffolding.


## Authorization model

- Role model: `owner`, `admin`, `member`, `viewer`.
- Read endpoints require workspace membership.
- Write endpoints require `owner`/`admin`/`member`.
- Billing endpoints require `owner`/`admin`.

## Billing behavior

- `Subscription` rows define plan status and hard limits for seats/domains/scans.
- Billing API routes are scaffolded for Stripe checkout/portal session creation.
- To enable live billing, set `STRIPE_SECRET_KEY` and wire session creation in the billing routes.

## Recommendation engines

- Scan runs now execute recommendation adapters via `lib/engines/*`.
- If `OPENAI_API_KEY` is set, the OpenAI adapter is enabled for live response generation.
- Staged adapter fallback remains enabled by default (`ENABLE_STAGED_ADAPTER=true`) and can be disabled in strict production environments.

## Notes

- Scan execution supports live adapter integration, with staged fallback for resilience.
- For true production deployment, next milestones are: distributed rate limiting (Redis), RLS policies in Postgres, live Stripe session creation + webhooks, observability dashboards, and integration test coverage.
