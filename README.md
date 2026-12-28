# System Design Lab

An interactive engineering learning laboratory for system design, backend architecture, distributed systems, production engineering, and AI application architecture.

It is not a video library or article site. Learners predict production failures, run simulations, answer applied knowledge checks, teach concepts back, review them on a spacing ladder, complete design studios, and defend decisions in mock interviews.

> Working title: “System Design Lab” can be renamed. Core learning works without any AI provider or API key.

---

## What is included

| Area | What ships |
| --- | --- |
| **Onboarding** | Low-pressure profile, 7 self-ratings, 14-question applied diagnostic, transparent scoring, recommended start. Learners can always start from Week 1. |
| **Curriculum** | 6 weeks, 30 modules, **29 guided core lessons**, **87 concepts**, **129 knowledge-check questions** (97 objective + 32 open-response), 12 design case studies, and a final assessment. |
| **Lesson engine** | 8 stages: problem/prediction → concept + diagram → interactive lab → worked example → independent practice with graduated hints → knowledge check → teach-back rubric → summary, sources, and review scheduling. Progress persists after each stage. |
| **Assessment** | Immediate explanatory feedback for every option; open answers are graded against key-idea rubrics (wording-independent cues); each concept has its own mastery state and review schedule. “Demonstrated” requires repeated evidence, an application success, and at least two successful recalls. |
| **Spaced review** | Again / Hard / Good / Easy grading with a 1 → 3 → 7 → 14 → 30 day ladder, adaptive ease, lapses, review history, and alternating free-recall / objective formats. |
| **Practice** | Daily review, weakness-targeted drill, deterministic interleaved mixed drill, and test-out challenges at a 75% pass mark. |
| **Engineering Lab** | 11 interactive labs: architecture builder, request flow, caching, queue, database workbench (indexes, concurrent debits, replication/failover), scalability, failure/incident response, AI cost calculator, prompt-caching lab, token playground, and RAG playground. |
| **Interview Room** | 7 scenarios + final assessment, 12 stages each, covering all 12 competencies. Four modes: untimed (hints + expert reasoning after each answer), guided (probes), timed (countdown, auto-submit at zero), weakness-specific. Deterministic rubric scoring, stage-by-stage reports, competency levels, expert reasoning, and privacy between users. Optional server-side AI follow-ups and AI second-opinion review. |
| **Case studios** | 12 distinct systems with client briefs, scale assumptions, 5–6 decision stages each, incremental worked reference answers, and a full reference architecture, APIs, data, scaling, reliability, security, cost, alternatives, trade-offs, interview traps, and sources. The full reference unlocks only after every stage is attempted. |
| **AI systems curriculum** | 7 lessons: tokens and context, token usage and cost, context/prompt engineering + injection, prompt caching, RAG/vector search, agents/tools, and evaluation/monitoring. Provider-neutral, with explicit provider differences and editable pricing. |
| **Progress & resources** | Dashboard, concept mastery distribution, module table, weak areas, review log, lab history, interview readiness, editable pricing table, AI usage ledger, and a sourced reference library. |
| **Account & data** | Guest sessions with upgrade-in-place to email/password or Google accounts; sign-in merges a guest record into an existing account; JSON export; progress reset; sign-out. |
| **Recovery & 404** | Custom Daylight Studio 404 for unmatched URLs and for missing lab, lesson, case-study, report, or session IDs. Returns HTTP 404 with `noindex`, renders inside the app/focus shell when a page calls `notFound()`, and offers routes back to home, sign-in, curriculum, practice, labs, and the interview room. |

---

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Custom CSS design system** (no Tailwind) with self-hosted Fontsource variable fonts: Bricolage Grotesque (display), Instrument Sans (UI/body), and JetBrains Mono (data and code)
- **PostgreSQL** via `pg` with parameterised SQL and explicit transactions
- **Zod** request validation
- **lucide-react** icons
- **Playwright** end-to-end tests (system Chrome channel) and Node's built-in test runner for pure engines

No paid infrastructure, third-party auth vendor, or AI provider is required for the core product.

### Design direction: Daylight Studio

The interface is now a **calm, human learning studio**: a soft blue-to-apricot daylight field, white surfaces with generous rounded corners, Bricolage Grotesque display type, Instrument Sans body text, one clear action per view, and a single bespoke topology mark (unchanged from the previous release). The landing hero is a self-contained dotted studio canvas with a brand glyph, two-tone headline, one line of supporting copy, a blue primary CTA and four floating corner clusters: a pinned review note, a mock-interview report, Today's lesson card and a Cache lab card. Four small CSS-rendered 3D icon tiles anchor those cards for depth — an orange Layers tile overlapping the review note, a blue Route tile on the report, an ivory Database tile on the lesson card and a blue Check token on the Cache lab. Below 1340px the cards collapse into a two-card tray while the two outer icons grow and sit inside the canvas corners; at 540px only the lesson card in the tray remains and the icons stay clear of the headline down to 320px. `prefers-reduced-motion` stops the gentle float. (A trial of photoreal GLB models, a Figma architecture canvas and Lottie motion was reverted by the owner in favour of these icon tiles.) The dashboard preview sits directly beneath the hero as its own showcase. All star/sparkle icons were replaced with mechanism-specific Lucide icons.

This replaced the earlier “Signal Board” iteration (dense dark-blue/yellow incident console, expanded Archivo, and very long landing and in-app copy), which the product owner rejected as too congested and not human enough. The redesign was informed by a review of [Outcrowd](https://www.outcrowd.io/), [Google Antigravity](https://antigravity.google/), [Oui Will](https://www.ouiwill.com/), [Surya Aditya](https://surya-aditya.com/), [Awwwards](https://www.awwwards.com/), and the ChronoTask reference supplied by the owner. Only principles were borrowed — one focal idea, real product visuals, whitespace, clear hierarchy, human imagery. No reference site’s code, layout, copy, or assets were copied.

Reusable resources used instead of building everything from scratch: Fontsource variable fonts (Bricolage Grotesque, Instrument Sans, JetBrains Mono — SIL OFL), Lucide icons (ISC), and locally hosted Pexels photography (Pexels License). The logo/topology mark is unchanged. See [`design-notes/`](design-notes/) for the brief, audit, directions, decisions, asset ledgers and critique, and [`CREDITS.md`](CREDITS.md) for credits.

---

## Quick start (local)

Prerequisites: Node.js ≥ 20.9, Docker (or any PostgreSQL 14+ database), npm.

```bash
npm install
cp .env.example .env.local        # Windows: Copy-Item .env.example .env.local
docker compose up -d              # PostgreSQL 17 on 127.0.0.2:55432
npm run db:setup                  # apply migrations + seed curriculum, interviews, pricing
npm run dev                       # http://localhost:3001
```

Why `127.0.0.2`? The Docker service is published on `127.0.0.2:55432` so it cannot collide with a PostgreSQL already listening on `127.0.0.1`. The credentials are development-only (`sdl` / `sdl` / `system_design_lab`). Use a managed PostgreSQL connection string in production.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string. Use TLS (`?sslmode=require`) for managed providers when required. |
| `APP_URL` | recommended | Public origin, e.g. `https://your-app.vercel.app`. Used to decide secure cookies (HTTPS) and documented origin checks. |
| `AI_PROVIDER` | no | `openai`, `anthropic`, `gemini`, or `deepseek`. `AI_PROVIDER`, `AI_API_KEY`, and `AI_MODEL` must all be set for AI features to activate. |
| `AI_API_KEY` | no | Server-only provider key. Never exposed to the browser. |
| `AI_MODEL` | no | Exact provider model ID. Also used to match a pricing row for measured estimates. |
| `AI_BASE_URL` | no | Override provider base URL (proxy or gateway). Not needed for native DeepSeek. |
| `AI_MAX_OUTPUT_TOKENS` | no | Default 900; caps provider output (includes reasoning tokens on DeepSeek when thinking is on). |
| `AI_TIMEOUT_MS` | no | Per-attempt timeout, default 25000. |
| `AI_DAILY_LIMIT` | no | Per-user daily AI action limit, default 25. |
| `AI_REASONING_EFFORT` | no | `none`, `low`, `high`, or `max` for Responses API calls. Defaults to `none` for `deepseek` and is unset for the others. |
| `GOOGLE_CLIENT_ID` | no | Google OAuth **Web application** client ID. With the secret, shows "Continue with Google" on `/signin` and in Settings for guests. |
| `GOOGLE_CLIENT_SECRET` | no | Google OAuth client secret. Server-only; never prefix with `NEXT_PUBLIC_`. |
| `PG_POOL_MAX` | no | Connection pool size, default 8. |

If AI variables are missing or incomplete, the settings page shows the app as deterministic-only and all lesson/lab/interview features remain available. No AI key is needed to run the product.

> **DeepSeek V4.1 Flash 1214:** set `AI_PROVIDER=deepseek`, `AI_MODEL=deepseek-flash` (the model id for DeepSeek-V4.1-Flash-1214), and `AI_API_KEY`. The adapter calls DeepSeek's native Responses endpoint at `https://api.deepseek.com/responses`; with the default `AI_REASONING_EFFORT=none` it disables thinking so reasoning tokens do not consume the output budget. Measured token counts use DeepSeek's Anthropic-compatible `count_tokens` endpoint; if that call fails, the labs fall back to the illustrative estimate. The seeded `DeepSeek · deepseek-flash` pricing row uses off-peak rates (peak hours are 2x).

> **Google sign-in:** set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from a Google Cloud **Web application** OAuth client, and add `https://your-domain/api/auth/google/callback` as an authorized redirect URI (local: `http://localhost:3001/api/auth/google/callback`). The button appears on `/signin` and in Settings for guests. Guests are upgraded in place so progress is kept; a verified Google email that matches an existing password account is linked to that account. Session cookies stay `HttpOnly`; OAuth state and PKCE verifiers live in short-lived `HttpOnly` cookies. Without the two variables the app stays on email/password only.

> **Verification note:** the AI provider adapters, usage normalisation, cost estimation, limits, and routes are implemented and type-checked, but this build was validated **without a live provider key**. No external AI call, invoice, or provider-side rate limit was verified live. Configure a key in a staging environment and confirm model IDs, token-count endpoint access, and returned usage fields before enabling in production. Google OAuth was likewise verified locally only without live Google credentials; test a real Google sign-in on a staging URL before relying on it.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server. |
| `npm run build` | Production build with strict type checking. |
| `npm run start` | Start the production build. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Unit tests for learning engines, simulators, pricing/capacity math, RAG, content integrity, and interview scoring. |
| `npm run test:e2e` | Playwright browser journeys (starts `next start -p 3100` unless `E2E_BASE_URL` is set). |
| `npm run db:migrate` | Apply SQL migrations in `db/migrations` inside a transaction per file. |
| `npm run db:seed` | Idempotently upsert curriculum, concepts, questions, interview scenarios, and reference pricing. Re-running does not overwrite edited pricing rows. |
| `npm run db:setup` | Migrate then seed. |
| `npm run check` | Typecheck + unit tests. |

E2E notes:
- Build first (`npm run build`), then run `npm run test:e2e` with the seeded database reachable from `.env.local`.
- The Playwright config uses `channel: "chrome"` because managed Windows images often already have Chrome. If Chrome is absent, run `npx playwright install chromium` and remove/change the channel in `playwright.config.ts`.
- Tests create real guest/account rows and update review dates in the configured database. Use a dedicated test database for CI.
- Tests default to port 3100 (`E2E_PORT`) to avoid colliding with the dev server on 3001.
- `npm run dev` uses port **3001** by default because port 3000 is often occupied by another local site. For a local production preview, run `npx next start -p 3001`.

Design QA helpers (optional, need Chrome and an existing non-guest test account in `.env.local`):

```bash
node scripts/design/save-auth-state.mjs      # saves signed-in storage state to the OS temp directory
node scripts/design/check-design.mjs         # overflow + console-error check at 1440 / 768 / 390 / 320
node scripts/design/capture-design.mjs final # screenshots into design-notes/evidence/daylight-studio/
```

---

## Architecture

```
src/
  app/
    (marketing)/page.tsx          Landing page
    (auth)/signin                 Sign in / create account
    (onboarding)/onboarding       Diagnostic experience
    (app)/                        Sidebar workspace: dashboard, learn, practice hub, lab, interview hub, progress, resources, settings
    (focus)/                      Focused workspace: lessons, test-out, review, drill, interview sessions/reports/final, case studios
    not-found.tsx                 Branded standalone 404 for unmatched URLs
    (app)/not-found.tsx, (focus)/not-found.tsx   Embedded 404 inside the workspace and focus shells
    api/                          Validated route handlers (auth, onboarding, progress, quiz, teachback, review, pricing, AI, interview, health)
  components/
    AppShell, BrandMark, NotFoundPanel, OnboardingFlow, SignInForm, SettingsForm
    lesson/                       LessonWorkspace, ConceptDiagram, QuestionCard, TeachBackPanel, TestOutChallenge
    labs/                         Lab components + LabEmbed (all client simulations)
    interview/                    Launcher, Runner, Report feedback, final starter
    case-study/                   CaseStudyStudio
    practice/                     ReviewSession, DrillRunner
    resources/                    PricingTableEditor
  content/                        Version-controlled curriculum: types, 6 week files, diagnostic, 12 case studies, 7 interviews + final, pricing seed, catalog/index
  lib/
    db.ts, auth.ts, http.ts       Pool/transactions, scrypt + sessions + guest merge, origin checks + in-memory rate limits
    learning.ts                   Question evaluation, rubrics, mastery, SRS, interview rubric levels, readiness helpers
    progress.ts                   Progress, mastery, schedules, review outcomes, simulation attempts
    simulators.ts                 Pure capacity/cache/queue/scale engines
    pricing.ts, pricingDb.ts      Cost formula, break-even, pricing reads
    rag.ts, tokens.ts             Simulated hashing-vector RAG + extractive answerer; illustrative token segmentation
    ai.ts                         Provider abstraction (OpenAI Responses, Anthropic Messages, Gemini generateContent), usage adapters, cost recording, limits, measured token counts
    interview.ts, derive.ts, labCatalog.ts, caseMedia.ts, client.ts
  db/migrations/001_initial.sql
public/images/                    Locally hosted Pexels editorial photos + studio covers
scripts/migrate.ts, seed.ts
scripts/design/                   Auth-state, screenshot and responsive/console QA helpers
tests/                            core.test.ts + e2e/app.spec.ts
design-notes/                     Brief, audit, directions, decisions, critique, asset ledger, evidence
```

### Data model (PostgreSQL)

- **Identity**: `users`, `sessions`, `profiles`
- **Content**: `modules`, `lessons`, `concepts`, `lesson_concepts`, `lesson_prerequisites`, `questions`, `interview_scenarios`
- **Learning**: `lesson_progress`, `quiz_attempts`, `concept_mastery`, `review_schedule`, `review_history`, `simulation_attempts`
- **Interviews**: `interview_sessions`, `interview_assessments`
- **AI accounting**: `model_pricing`, `ai_usage_events`

Course content is canonical in version-controlled TypeScript and seeded into the database for metadata/reference. Progress rows use foreign keys to lesson IDs. Case studios and generated review items are keyed by content IDs; a seed re-run is safe and does not delete learner data.

### Mastery and review rules

- States: not introduced → learning → practising → developing → demonstrated, plus needs revision.
- Evidence comes from knowledge checks, scenarios, multi-select, short answers, teach-back, test-out, and reviews.
- **Demonstrated** requires ≥ 5 evidence points, strength ≥ 80, at least one successful application, and at least two successful recalls.
- Two lapses while strength < 65 mark a concept **needs revision**; only new correct evidence recovers it.
- SRS ladder: 1, 3, 7, 14, 30 days. `Hard` multiplies the previous interval by 1.2 and lowers ease slightly; `Good` advances one step; `Easy` skips ahead and raises ease; `Again` resets repetitions, adds a lapse, lowers ease, and returns in 10 minutes.
- One correct multiple-choice attempt can never demonstrate mastery. Repeating an already-correct question does not add mastery evidence again.

### Objective vs open assessment

- Objective questions are exact-match (multi-select must include the full set; partial credit does not count as correct).
- Open answers use a transparent keyword/synonym rubric: criteria are key ideas, each with interchangeable wording groups. The learner sees which ideas were detected and missed. This is a lexical cue check, not a semantic grader; the UI says so. Optional AI feedback supplements, never replaces, the rubric.

### AI usage observability

Each optional AI call records: provider, model, request ID, feature, input tokens, output tokens, cached input, cache creation, reasoning tokens, tool tokens, latency, retries, estimated cost, pricing version/snapshot, status, and error code. Missing provider fields stay `null`.

General cost formula (per-million prices divided by 1,000,000):

```
request cost = uncached_input × input_price
             + cached_input × cached_input_price
             + cache_write_tokens × cache_write_price
             + output_tokens × output_price
             + other applicable modality/tool charges
```

Provider adapters normalise usage differently:
- **OpenAI Responses**: `input_tokens`, `output_tokens`, cached and reasoning details.
- **Anthropic Messages**: `input_tokens` is uncached input; cache read and cache creation are separate fields and are combined into total input here.
- **Gemini generateContent**: prompt, candidate, thoughts, cached-content, and tool-use prompt token counts.

The ledger distinguishes **estimated cost** (calculated from returned usage × selected pricing row), **provider-reported usage** (stored fields; provider-reported cost remains null because providers do not return a final invoice per call), and **actual billed cost** (not claimed).

**Pricing is not hardcoded in the estimator.** Seeded rows were read from official provider pricing pages on **2026-12-25** and live in the editable `model_pricing` table. They will age; verify against the linked source and edit them in Resources. Blank cached/write prices fall back to the input rate and the UI flags that assumption.

---

## Security & privacy

- Email/password auth with salted **scrypt** hashes; session tokens are random 256-bit values stored only as SHA-256 hashes; cookies are `HttpOnly`, `SameSite=Lax`, `Secure` when `APP_URL` is HTTPS (or `x-forwarded-proto` is HTTPS).
- Session token is rotated when a guest upgrades to an account.
- Every user-owned query and mutation is scoped by the signed-in `user_id`. Interview reports, profile export/reset, progress, reviews, and AI usage return 404/empty for another user. E2E verifies a second account gets 404 on another learner's report.
- Cookie-authenticated mutations enforce a same-origin `Origin` check in addition to `SameSite`.
- All request bodies are validated with Zod; password length, email format, UUIDs, allowed enums, array bounds, and payload sizes are constrained.
- Secrets come only from server environment variables. No API keys are stored in the browser or local storage. Optional AI calls happen only when the learner presses an AI button.
- Provider data minimisation: only the answer/context needed for the chosen feature is sent; never passwords, session tokens, or unrelated learning history.
- Safe error messages for provider and database errors; public health probe does not leak connection details.
- Response headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`.
- Pricing edits require a registered account; guests can read and use rows. There is no admin role in this release — any registered user can edit the shared pricing table. For a multi-tenant public deployment where pricing must be admin-controlled, add a role/allowlist before opening registration.

### Known boundaries (honest list)

- **Rate limiting is in-memory per server instance** for auth and API throttles. Serverless/multi-instance deployments should replace it with a shared store (Redis/Upstash) or provider-level protection. AI daily budgets are enforced from the database and are stronger than the per-minute limits.
- **Password reset / email verification for password accounts are not implemented** because no mail provider is configured. Google accounts are verified by Google, and the sign-in page states that there is no password reset email. Add a transactional email provider and single-use reset tokens before a public launch.
- **No admin role**; shared pricing rows can be edited by any registered user. Use a separate database or admin gate for a public multi-tenant deployment.
- **No CSP header** is set in this release; add a tested nonce/hash-based CSP when deploying behind your final asset origins.
- **Simulated labs** are teaching models with stated assumptions, not capacity-planning tools. RAG uses hashing vectors + an extractive template, not neural embeddings or an LLM. Token segmentation is illustrative; measured counts require a matching configured provider.
- **Deterministic rubrics are lexical.** They reward presence of required ideas in accepted wording and cannot fully judge semantic correctness, coherence, or alternative valid designs. The UI tells learners to use the rubric cues and reference answers honestly.
- **AI paths are not live-tested** in this environment (no provider key). See the verification note above.
- **Self-graded free recall** can be gamed by a dishonest learner; the app is a learning tool, not a proctored credential. The rubric cue check is a self-check aid, and objective review items are server-graded.
- **Seeded model pricing** is dated 2026-12-25 and must be maintained. Nothing in the app claims those are current forever.
- **Product name / brand** is a working title; rename UI strings before launch.

---

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for a step-by-step Vercel + managed PostgreSQL runbook (Neon/Supabase/Vercel Postgres or any Postgres 14+), migration/seed workflow, environment configuration, post-deploy verification, backups, monitoring, and rollback.

Short version:
1. Provision PostgreSQL.
2. Set `DATABASE_URL` and `APP_URL` in the hosting project.
3. Run `npm run db:migrate && npm run db:seed` against the production database (CI job or one-off from a trusted machine).
4. Deploy the Next.js app (Vercel preset, Node runtime).
5. Verify `/api/health`, landing, onboarding, lesson, review, lab, interview, and account flows.

Do not put `DATABASE_URL` or AI keys in any `NEXT_PUBLIC_*` variable. No deployment has been performed by this build because no hosting credentials were available.

---

## Testing

Latest local verification (this build):

- `npm run typecheck` — passes
- `npm test` — 19 tests passing: question evaluation, mastery, SRS, AI cost formula, capacity arithmetic, cache simulator, queue simulator, scale simulator, token segmentation, RAG retrieval/abstention, 30-module/29-lesson/12-case/87-concept/129-question content integrity, all authored sample answers pass their own rubrics, 12-competency interview scoring, AI provider config (including native DeepSeek), Google auth config, readiness/weak-concept derivation
- `npm run build` — passes (production build)
- `npm run test:e2e` — 6 browser journeys using system Chrome: onboarding → dashboard → full lesson → teach-back → spaced review; labs; guided interview + report privacy + final assessment; case studio + guest-to-account upgrade + sign-in merge + pricing edit gating + cross-origin rejection; custom 404 status/shell checks; 390px mobile overflow check
- `node scripts/design/check-design.mjs` — no horizontal overflow or console/page errors across 15 signed-in routes plus landing and onboarding at 1440, 768, 390 and 320px
- Custom 404 manually verified at 1440, 1024, 768, 390, 360 and 320px: HTTP 404, a single `<main>` and `<h1>`, `noindex` with no conflicting `index` tag, no horizontal overflow, and no duplicate chrome when `notFound()` is thrown inside the workspace or focus shell
- Design QA screenshots captured from the production build and reviewed page by page (landing desktop/mobile, onboarding, sign-in, dashboard, learn, practice, lesson, test-out, labs, interview, final assessment, case studio, resources, progress, settings; custom 404 screenshots in `design-notes/evidence/custom-404/`)

The E2E suite writes real rows to the configured database. Use a disposable test database in CI.

---

## Content notes & sources

- Reference lessons use reputable primary sources. Engineering/AI links were checked on 2026-12-25 and the Resources page lists them with descriptions.
- Model provider behaviour (token accounting, prompt-caching minimums/TTLs, rate limits, pricing) differs and changes. Lessons say so explicitly and avoid universal discounts or permanent prices.
- Learning-science references (spacing, retrieval, interleaving, worked examples, cognitive load, transfer) inform the design. The platform does **not** claim these techniques guarantee mastery or interview success, and does not make unsupported neuroscience claims.
- Simulated market/scale examples in lessons and case studies are labelled assumptions; arithmetic is internally consistent.
- Landing, onboarding, sign-in and the twelve design-studio covers use local copies of free Pexels photos (Pexels License). Source links are recorded in `design-notes/assets.md` and in `src/lib/caseMedia.ts`; the app makes no third-party image requests at runtime.
- The hero's floating 3D icon tiles (extruded Layers, Route, Database and Check tiles) are original HTML/CSS/SVG in this codebase; no third-party 3D models, motion files or renderers are bundled.

---

## License / attribution

Built for this project. Fonts are self-hosted via Fontsource under their respective open licenses. Lucide icons are ISC licensed. Photography is used under the Pexels License, recorded in `CREDITS.md` and `design-notes/assets.md`. Provider names and documentation links are trademarks of their respective owners and are used for reference only.
