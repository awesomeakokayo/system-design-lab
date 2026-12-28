# Deployment runbook

This project is a standard Next.js 16 application with a PostgreSQL database. It does not require Kubernetes, a dedicated vector database, or an AI provider. Vercel + managed PostgreSQL is the shortest supported path; any Node host with PostgreSQL 14+ (Railway, Fly.io, Render, a VPS) works as well.

> No deployment has been performed as part of this build because hosting and database credentials were not available. The steps below are written to be executed as-is once those exist.

---

## 1. Prerequisites

- A hosting account (e.g. Vercel) with this repository connected.
- A PostgreSQL 14+ database. Recommended managed options:
  - Neon (serverless Postgres)
  - Supabase (Postgres with a pooler)
  - Vercel Postgres / any provider offering a standard `DATABASE_URL`
- A long random value is not required for sessions (tokens are generated per session), but protect `DATABASE_URL` and any AI key as production secrets.
- Node.js 20.9+ locally or in CI for running migrations and tests.

The schema uses `gen_random_uuid()`, `jsonb`, `timestamptz`, and partial/expression-free indexes. No extensions need to be enabled.

---

## 2. Environment variables

Set these in the hosting project (Production, and separately in Preview if you use preview databases):

| Variable | Production value |
| --- | --- |
| `DATABASE_URL` | Managed Postgres connection string. Use the pooled connection string for app traffic if your provider offers one; add `?sslmode=require` if the provider requires TLS and does not include it. |
| `APP_URL` | `https://your-domain.example` (HTTPS so session cookies get `Secure`). |
| `AI_PROVIDER` (optional) | `openai` \| `anthropic` \| `gemini` \| `deepseek`. |
| `AI_API_KEY` (optional) | Server secret. Never prefix with `NEXT_PUBLIC_`. |
| `AI_MODEL` (optional) | Exact provider model ID supported by your account (for DeepSeek V4.1 Flash 1214 use `deepseek-flash`). |
| `AI_BASE_URL` (optional) | Override provider base URL. Not needed for `deepseek` (defaults to `https://api.deepseek.com`). |
| `AI_MAX_OUTPUT_TOKENS`, `AI_TIMEOUT_MS`, `AI_DAILY_LIMIT` (optional) | Start with defaults: 900, 25000, 25. |
| `AI_REASONING_EFFORT` (optional) | `none` \| `low` \| `high` \| `max` for Responses API calls. Defaults to `none` for `deepseek` (thinking off) and unset otherwise. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (optional) | Google OAuth **Web application** client credentials. Both must be set to show "Continue with Google". Authorized redirect URI: `<APP_URL>/api/auth/google/callback`. |
| `PG_POOL_MAX` (optional) | Lower to 3–5 on serverless Postgres if the provider has low connection limits or use its pooler. |

Do not set `NEXT_PUBLIC_*` variants for any secret. The browser never receives database or AI credentials.

### Optional DeepSeek V4.1 Flash 1214 AI block

DeepSeek is supported natively through its Responses API (`https://api.deepseek.com/responses`). Model id `deepseek-flash` is served by DeepSeek-V4.1-Flash-1214. Add these to the Vercel project (Production and Preview) only if you want live AI feedback:

```bash
AI_PROVIDER=deepseek
AI_API_KEY=sk-your-deepseek-api-key
AI_MODEL=deepseek-flash
AI_BASE_URL=https://api.deepseek.com
AI_MAX_OUTPUT_TOKENS=900
AI_TIMEOUT_MS=25000
AI_DAILY_LIMIT=25
```

Leave `AI_REASONING_EFFORT` unset (defaults to `none`, thinking off) unless you want deeper reasoning: if you set `low`/`high`/`max`, raise `AI_MAX_OUTPUT_TOKENS` (up to 4000) and `AI_TIMEOUT_MS` (up to 90000) because reasoning tokens share the output budget and add latency. Re-run `npm run db:seed` with the production `DATABASE_URL` to insert the seeded `DeepSeek · deepseek-flash` off-peak pricing row if it is not already there; peak hours (01:00–04:00 and 06:00–10:00 UTC, Mon–Fri) are billed by DeepSeek at 2x, which you can reflect by editing the row in the app's pricing table.

### Optional Google sign-in ("Continue with Google")

Add these two variables to enable account creation and sign-in with Google. Email/password and guest access keep working if they are unset (the Google button is simply hidden).

```bash
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-client-secret
```

Setup in Google Cloud Console (https://console.cloud.google.com/):

1. Create or select a project, then open **Google Auth Platform → Clients → Create client** (or **APIs & Services → Credentials → Create credentials → OAuth client ID**). If prompted, configure the OAuth consent screen (External; app name, support email, developer email; scopes `openid`, `email`, `profile` are non-sensitive).
2. Choose application type **Web application**.
3. Under **Authorized JavaScript origins**, add your `APP_URL` origin only, e.g. `https://your-app.vercel.app` (local: `http://localhost:3001`).
4. Under **Authorized redirect URIs**, add `<APP_URL>/api/auth/google/callback`, e.g. `https://your-app.vercel.app/api/auth/google/callback` (local: `http://localhost:3001/api/auth/google/callback`). It must match `APP_URL` exactly — scheme, host, port, and path. Preview deployments need their own redirect URI and matching `APP_URL` (or use the production domain for Google sign-in).
5. Copy the **Client ID** and **Client secret** into the Vercel environment variables above, then redeploy. No extra callback URL variables are needed; the app derives the callback from `APP_URL`.

Behaviour: Google OAuth uses the Authorization Code flow with PKCE and a single-use state cookie. Only Google accounts with a verified email are accepted. A guest is upgraded in place (same user id, session token rotated) so progress and review schedules are kept. If the verified Google email belongs to an existing password account, Google is linked to that account on first sign-in; otherwise a new password-less account is created. Tokens and client secrets never reach the browser. Run `npm run db:migrate` first: migration `002_google_auth.sql` adds `users.google_sub` and relaxes the account constraint to allow Google-only accounts.

If using a non-Vercel Node host:

```bash
npm ci
npm run build
npm run start    # listens on PORT (default 3000); put a TLS-terminating proxy in front
```

Set `x-forwarded-proto: https` at the proxy (standard) so cookies are marked `Secure`.

---

## 3. Database migrations and seed

Run these once per environment **before** the first deploy (and on every release that adds a migration):

```bash
# From a trusted machine or CI job with the production DATABASE_URL in the environment
npm ci
DATABASE_URL="postgresql://…" npm run db:migrate
DATABASE_URL="postgresql://…" npm run db:seed
```

Notes:
- `db:migrate` creates `schema_migrations`, then applies each `db/migrations/*.sql` file in a transaction. It is safe to re-run; applied files are skipped.
- `db:seed` upserts modules, lessons, concepts, prerequisites, questions, interview scenarios, and the final assessment. It is idempotent for content. It inserts the six initial pricing rows (including `DeepSeek · deepseek-flash`) with `ON CONFLICT DO NOTHING`, so later edits made in the app are not overwritten.
- Committed database changes are not automatically applied by Vercel builds. Run migrations as a separate CI step or manually before deploy, then deploy the app.
- Back up the database before applying a new migration (see §7).
- To test with a disposable database, point `DATABASE_URL` at that database. `scripts/migrate.ts` and `scripts/seed.ts` load `.env.local` then `.env`, and real environment variables take precedence.

### Schema overview

`users`, `sessions`, `profiles`, `modules`, `lessons`, `concepts`, `lesson_concepts`, `lesson_prerequisites`, `questions`, `lesson_progress`, `quiz_attempts`, `concept_mastery`, `review_schedule`, `review_history`, `simulation_attempts`, `interview_scenarios`, `interview_sessions`, `interview_assessments`, `model_pricing`, `ai_usage_events`.

Deleting a user cascades to their sessions and learning rows. Deleting lessons is not done by the seed (to avoid destroying progress); stale content IDs are simply unused.

---

## 4. Deploy to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import it into Vercel. Framework preset: **Next.js**. Build command: `npm run build`. Install: `npm install` (or `npm ci` with lockfile). Output is handled by Next.js.
3. Add environment variables from §2 for Production (and Preview if used).
4. Run §3 migrations/seed against the production database.
5. Deploy. The app uses Node.js runtime route handlers for database access; do not switch API routes to Edge runtime.
6. Assign your domain and update `APP_URL` to the final HTTPS origin. Redeploy if needed so secure-cookie behaviour matches.

### Why the build works without a reachable database

All pages that read cookies or data are `force-dynamic`; the landing page also handles a DB lookup failure as “signed out”. The build does not query the database. Still, run a post-deploy smoke test because runtime pages need `DATABASE_URL`.

---

## 5. Post-deploy verification

Run these checks after every production deploy:

```bash
curl -fsS https://your-domain.example/api/health
# → {"status":"ok","database":"reachable",...}
curl -s -o /dev/null -w "%{http_code}\n" https://your-domain.example/this-page-does-not-exist
# → 404
```

Browser smoke test (use a fresh private window):
1. Landing page loads over HTTPS; click **Take the 5-minute diagnostic** → guest cookie set, `/onboarding` opens.
2. Complete the diagnostic (or select answers quickly); open the dashboard; Today's learning shows a recommended lesson.
3. Open `m01-l01`; complete stages 1–8; confirm “Lesson complete — saved and scheduled”.
4. Sign in/Create account from Settings (email/password, and the Google button if configured); confirm guest progress is preserved after a hard reload. For Google sign-in, confirm you return to `/dashboard` (or `/onboarding` for a brand-new account) and that a second sign-in resumes the same account.
5. Open `/lab/cache`, run the burst, record a run. Open `/lab/ai-cost`; pricing rows load and edit controls require an account.
6. Start an **untimed** interview, answer one stage, confirm expert reasoning appears; reload the session URL and confirm saved answers/step resumed. Complete a guided interview and confirm the 12-competency report renders. Try the report URL in a second account → 404.
7. On a phone-width viewport (390px and, ideally, 320px), open dashboard, learn, a lesson, and the architecture lab; no page-level horizontal scroll. Local photos under `/images/...` load with the app (no third-party image host needed).
8. If AI is configured: open Resources → AI usage ledger, press an AI action (e.g. untimed teach-back feedback), confirm a new usage event appears with token fields and an estimated cost. Check that `/api/ai/token-count` only measures when the configured provider/model matches a pricing row.
9. Visit `/this-page-does-not-exist`; confirm HTTP 404 and the branded "No route to this page." recovery page. While signed in, also visit `/lab/does-not-exist`; confirm the same panel renders once inside the workspace shell (no double header or nested main) with working links back to home, curriculum, practice, labs, and the interview room.

Automated checks in CI (recommended order):

```bash
npm ci
npm run check                 # typecheck + unit tests
npm run build
# e2e against a disposable seeded database, on a machine with Chrome:
# npx playwright install chromium  (or keep channel: "chrome")
npm run test:e2e
```

The Playwright config starts `next start -p 3100` automatically if no server is already running there. Set `E2E_BASE_URL` to test a preview deployment instead.

---

## 6. Operational monitoring

- **Health endpoint:** `GET /api/health` returns 200 with database reachability and latency, or 503 when the database is unreachable. Point an uptime monitor at it.
- **Application logs:** route handlers log unhandled errors without request bodies or secrets. Provider errors are sanitised and recorded in `ai_usage_events` with status and error code. Use your host's log drain for retention and alerting.
- **Database:** enable provider metrics/alerts for connection saturation, CPU, storage, and slow queries. `quiz_attempts`, `ai_usage_events`, `review_history`, and `simulation_attempts` grow over time; schedule retention or archival for raw attempt/event rows if usage becomes large (aggregates in `concept_mastery` and `review_schedule` remain small).
- **AI usage/cost:** the Resources ledger shows per-user events; for a shared deployment, add a SQL view or scheduled report over `ai_usage_events` grouped by day, feature, provider, and model. Estimated cost uses the pricing row selected at call time (`pricing_version` / `pricing_snapshot`); it is not an invoice.
- **Alerts to add at the provider/host level:** 5xx rate, p95 latency of `/api/health` and key pages, database connections, and function duration. The app itself has no paging integration.

---

## 7. Backups and recovery

- Enable automated daily backups and point-in-time recovery (PITR) if your Postgres provider offers it (Neon, Supabase, RDS, Cloud SQL, etc.).
- Before each migration, take a manual snapshot or verify a recent PITR restore point.
- Restore drill: create a temporary database from a backup, set `DATABASE_URL` to it locally, run `npm run db:migrate`, start the app, and verify a learner's export still contains lessons/reviews.
- User-facing export: **Settings → Download my data (JSON)**. This is for learner portability, not a complete database backup (it excludes password hashes, session tokens, other users, pricing, and content).
- If moving providers: `pg_dump --format=custom` from the old database, `pg_restore` into the new one, run migrations, update `DATABASE_URL`, redeploy, verify `/api/health` and a login.

Suggested recovery objectives (tune to the product): RPO ≤ 24 hours with daily backups (≤ 5 minutes with PITR); RTO ≤ 2 hours for a managed restore and redeploy.

---

## 8. Security configuration checklist

- [ ] HTTPS only; `APP_URL` matches the canonical HTTPS origin and the host forwards `x-forwarded-proto: https`.
- [ ] `DATABASE_URL` and AI keys set only as server secrets; no `NEXT_PUBLIC_` secrets; no keys in source control; `.env.local` is gitignored.
- [ ] Database not publicly reachable without TLS/allowlist; use the provider's pooled connection string for serverless.
- [ ] Run migrations from a trusted environment, never from the browser.
- [ ] Review whether open registration is appropriate for your audience. There is no admin role in this release: any registered account can edit the shared pricing reference table. For a public multi-tenant launch, add an allowlist or admin role, or move pricing to per-user/admin-managed data. Disable open signup or gate it at the edge if pricing data must be curated.
- [ ] Replace in-memory rate limiting with a shared limiter (Redis/Upstash or hosting WAF) for multi-instance production. In-memory limits reset on cold starts and do not coordinate across regions.
- [ ] Add a Content-Security-Policy and HSTS at the hosting/proxy layer after verifying asset and font origins. This release sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`, but no CSP.
- [ ] Before public launch, add password reset / email verification and a transactional email provider (not included for password accounts; Google accounts are verified by Google).
- [ ] If Google sign-in is enabled: restrict the OAuth client to your production origin and exact `<APP_URL>/api/auth/google/callback` redirect URI, keep `GOOGLE_CLIENT_SECRET` server-only, and confirm `APP_URL` matches the deployed domain.
- [ ] If AI is enabled: confirm provider data-retention/training settings, set conservative `AI_DAILY_LIMIT`, monitor usage events, and verify the chosen `AI_MODEL` exists for your account.
- [ ] Backups enabled and a restore has been tested.
- [ ] Uptime monitor on `/api/health` and alerts on database saturation.

---

## 9. Scaling notes

This release is sized for a small-to-medium learning product and deploys as a single Next.js service plus Postgres.

- **Stateless app tier:** sessions are in Postgres and cookies, so multiple instances can serve requests.
- **Database connections:** serverless invocations open pools per instance. Use a pooler (PgBouncer/Neon pooled/Supabase pooler) and keep `PG_POOL_MAX` small.
- **In-memory rate limits** do not coordinate across instances (see security checklist).
- **Long AI calls:** provider calls run in Node route handlers with a 60s `maxDuration`; check your host's function timeout. They abort at `AI_TIMEOUT_MS` per attempt and retry at most twice on 429/5xx/timeouts.
- **Content bundle size:** the entire curriculum is bundled into pages that import the content index. That keeps deliverables simple and version-controlled, but a very large curriculum would benefit from splitting content files or loading case studies/stages on demand.
- **Storage growth:** review attempts and AI usage events are append-only; archive old rows if needed.
- **Vector/RAG:** the product's RAG playground is client-side and simulated by design. It does not require or ship a vector database.

---

## 10. Rollback

1. **Application rollback:** promote the previous Vercel deployment (Instant Rollback) or redeploy the previous image/commit. Migrations are additive in this release, so the previous app version can run against the migrated schema.
2. **Database rollback:** do not edit applied migration files. If a future migration is destructive, ship an expand/contract pair and roll back the app first. Restore from PITR/snapshot only if data integrity is affected.
3. **AI provider incident:** unset `AI_PROVIDER`/`AI_API_KEY`/`AI_MODEL` (or set `AI_DAILY_LIMIT=1`) and redeploy/restart. Core learning, deterministic feedback, labs, and interviews continue to work; AI buttons disappear or report “not configured”.
4. **Pricing mistake:** use Resources → Model pricing reference to edit the row (date-stamped and audited only by `updated_by`/`updated_at`), or restore the affected row from a backup/seed. Existing usage events keep their `pricing_snapshot`.

After any rollback, re-run `/api/health` and the smoke test in §5.
