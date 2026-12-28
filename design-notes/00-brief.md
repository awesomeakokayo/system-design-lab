# 00 · Brief — Daylight Studio redesign

## Why this redesign

The second release (“Signal Board”) was technically careful but visually and verbally overbuilt. The product owner rejected it: the industrial dark-blue/yellow console felt cold, the landing page carried roughly ten times the copy it needed, and pages across the app felt congested. The new direction had to be **human-centred, calm, visually pleasing, and genuinely researched** — without discarding the working learning product or the logo.

**Scope:** a full visual and copy redesign of the landing page, authentication, onboarding, application shell, dashboard, learn, practice, labs index, interview hub, case-studio header, progress, resources and settings. Learning logic, routes, data, simulators, and all persisted flows stay intact.

## Audience & circumstances

- Developers who can ship software and now want to reason clearly about scale, data, failure, and AI cost — often while preparing for interviews or taking on more production ownership.
- They arrive tired of video courses, 20-paragraph articles, and dashboards that reward streaks over understanding.
- They want a place that feels like a thoughtful studio: quiet enough to think, concrete enough to show what they will actually do, and honest about effort.

## Job to be done

“Help me practise the decisions I will have to make and defend — and show me clearly where I am and what to do next.”

## Promise

Learn system design by making the calls: short interactive lessons, simulations that respond to one changed variable, design studios, and reasoning-based mock interviews.

## Proof (real, verifiable in the product)

- 6-week path, 30 modules, 29 guided lessons, 87 concepts, 12 design studios, 11 interactive labs, 7 interview scenarios + a final assessment.
- Every lesson opens with a decision, includes an interactive stage, independent practice, explanatory feedback, a teach-back, and scheduled review.
- The AI systems week teaches provider-neutral tokens, cost, caching, RAG, agents, and evaluation without requiring a provider key.
- Free to start; guest progress saves on the server; core learning works with no AI key.

## Personality

Warm, clear, candid, and unhurried. A senior colleague who makes time to explain the why, not a brand shouting “unlock your potential”. Short sentences. Specific nouns. No hype, no cute slogans, no fake testimonials.

## Constraints

- Existing Next.js 16 / React 19 / custom CSS system; preserve accessibility, all flows, and E2E-tested behaviour.
- **Keep the existing logo/topology mark** (`BrandMark`, yellow tile with navy and blue nodes). Do not redraw it.
- Two type families plus a mono for code: self-hosted via Fontsource. No external runtime requests for fonts or images.
- WCAG 2.2 AA colour contrast, 320–1440px support, keyboard operation, reduced-motion support.
- No stock “team high-fiving” clichés, no fabricated proof, no dark-pattern urgency.
- Reuse open, high-quality resources where it makes sense instead of inventing every piece: fonts, icon family, curated photography, principled component patterns.
- No AI provider key is configured; AI remains optional.

## References reviewed

Owner-supplied: `outcrowd.io`, `antigravity.google`, `awwwards.com`, `ouiwill.com`, `surya-aditya.com`, and a ChronoTask hero screenshot. Findings are summarised in `design-notes/references/README.md`. Only principles were borrowed; no assets, copy, or code were copied.

## Success signals

- Five-second test: a visitor can say what it is, who it is for, and the next step without scrolling.
- Landing page: one focal promise inside a self-contained hero canvas, one primary CTA, a real product showcase, and only short supporting sections.
- App pages: each page leads with its job and next action; secondary detail is available but not competing.
- No horizontal overflow or console errors at 1440 / 768 / 390 / 320.
- Qualitative: “this feels calm, human, and considered — I know where to click.”

## Assumptions & limits

- No analytics or usability-test sessions were available; priorities come from the owner’s feedback, the supplied references, and review of rendered screens.
- Validation is by production-build screenshots, automated responsive/console checks, typecheck, unit tests, and five Playwright journeys — not a formal user study.
- Photography is context-setting, not evidence of learner outcomes. No testimonials or outcome claims were invented.
