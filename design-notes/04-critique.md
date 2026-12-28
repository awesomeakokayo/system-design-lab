# 04 · Critique, verification & what remains

## Frame

Review the new **Daylight Studio** build against the owner’s brief: human-centred, visually pleasing, much less copy, nothing congested, good imagery/resources, logo retained. Evidence is the production-build screenshots in `design-notes/evidence/daylight-studio/`, the responsive/console check, and the automated test suite.

## Describe what changed (what a reviewer sees first)

1. **Landing:** a soft blue-to-apricot daylight field; a self-contained dotted studio canvas holding the brand glyph, a two-tone centred headline, a one-line deck, one blue primary CTA and a quiet secondary link; a pinned yellow sticky note for spaced review, a competency report, today’s lesson card and a cache-lab card in the corners; directly below, a real dashboard preview under “A look inside your dashboard”. No dark console, no full curriculum ledger, no do/don’t lists, no star/sparkle icons.
2. **Method:** one large photo of a team sketching at a glass board beside a short headline, one paragraph, three one-line steps, and a text link.
3. **Practice:** a heading and a 4-card bento — lessons, labs, studios, interviews — each with a small working product demo. Studio covers appear as a stacked photo collage.
4. **Path & AI:** six compact week tiles, then one tinted panel with the AI-week message and a cost formula card.
5. **Close:** one deep-navy gradient panel (“Start with what you already know.”) with one CTA and micro-reassurance. Footer keeps the logo.
6. **In-app:** light translucent sidebar, page titles that state the page’s job, short leads, stat strips instead of dense hero stats, and shorter empty states. Dashboard now has one “Today’s lesson” card (no duplicate “Continue learning” card for the same lesson), max three weak spots, an “Up next” list, compact readiness card and 2×2 lab tiles.
7. **Onboarding / sign-in:** photo-led aside panels, shorter reassurance copy, same forms and flows.

## Evaluate

| Criterion | Score | Evidence |
| --- | --- | --- |
| Fit to brief / human warmth | 4 / 4 | Daylight palette, real people photography, plain language, soft cards, no warning-tape visuals. |
| Hierarchy | 4 / 4 | One H1 per page, one primary CTA in the hero, one primary action per app view; duplicated dashboard blocks removed. |
| Typography | 4 / 4 | Bricolage gives display warmth without serif cliché; Instrument Sans reads cleanly; mono is now limited to data/code. |
| Colour roles | 4 / 4 | Ink = action; blue = selected/links/focus; sun = small highlight; mint/peach/lilac = categories; dark navy = one highlight moment per page. |
| Distinctiveness | 3.5 / 4 | Richer than a template thanks to product-specific previews, Bricolage voice, photo direction and the retained topology mark; light-pastel bento is a current pattern, so distinctiveness rests on craft not shock. |
| Accessibility | 4 / 4 | Contrast checked in tokens (AA for body/UI; ink on white, muted `#5d687f` on white ≈ 5.6:1, secondary text `#65728b` lifted for small captions), focus-visible rings, large tap targets (40px+ controls; 52px hero CTAs), aria labels retained, 320px no-overflow, reduced-motion honoured. |
| Craft / performance | 4 / 4 | Local images (≈1.7 MB total across 15 photos), self-hosted fonts, no external runtime image/font calls, no console errors, production build passes. |

## QA evidence

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass |
| `npm test` | 17 / 17 test groups pass |
| `npm run build` | Pass |
| `npm run test:e2e` | 5 / 5 Playwright journeys pass (onboarding → dashboard → full lesson → teach-back → review; labs; guided interview → report privacy → final assessment; case studio → guest upgrade → sign-in merge → pricing gating → CSRF; 390px mobile overflow); runs in roughly 2 minutes |
| `node scripts/design/check-design.mjs` against `next start` production server | Desktop 1440px, tablet 768px, mobile 390px, small 320px: **no horizontal overflow** across 15 signed-in routes plus landing and onboarding; **0 console/page errors** |
| Production screenshots (`capture-design.mjs final`) | 0 page/console errors; reviewed landing (desktop/full/mobile), onboarding, sign-in, dashboard + mobile, learn, practice, lesson + mobile, test-out, labs index/cache/architecture/AI cost/RAG, interview, final assessment, review, drill, case studio, resources, progress, settings |

**Landing footprint measured:** 590 words of rendered text on `<main>` *including labels inside the product preview, hero cards and bento demos*; seven sections (hero canvas, dashboard showcase, method, practice, path, AI, closing CTA); page height ≈ 5,483px at 1440px. Before, the landing carried eight content blocks plus a banner, a full week/module ledger, do/don’t list, 11-lab list and two long outcome essays.

**Hero v3 — floating 3D accents:** added four physical-looking 3D objects in corner clusters (orange Layers tile on the sticky note, blue Route tile on the report card, ivory Database tile on the lesson card, blue Check token on the cache-lab card), using the ChronoTask reference as the positioning lesson: objects anchor to and overlap a corner host card rather than floating in open space, and the central content stays completely clear. Initial independent positions were discarded after review because they read as unrelated floating tiles; the cluster layout also avoids covering “Communication” on the report card and the cache-lab header icon. A later real-assets trial (GLB models, Figma canvas, Lottie motion) was reverted on owner request back to these icon tiles. The hero kicker pill was then removed so the brand glyph leads straight into the headline, and the two outer icons on compact/mobile layouts were enlarged and inset from the canvas edges (full-size-ish at ≤1340px, 18px inset at ≤760px). Screenshots at 1440, 1280, 768, 390 and 320 confirm the composition; overflow/console check remains clean.

**Hero v2 (post-review iteration):**

- Replaced the open gradient hero with a self-contained dotted studio canvas (≈760px tall) that fits the first viewport with a centred brand glyph, kicker, two-tone Bricolage headline, blue primary CTA, quiet secondary link and three short facts.
- Corners now carry four specific product moments: pinned yellow sticky note for spaced review, mock-interview competency report, today’s lesson card and cache-lab metric card. Below 1340px a two-card tray replaces them; below 540px only the lesson card shows. At 320px the nav CTA is hidden so the brand never collides with it.
- Moved the full dashboard preview into its own “Dashboard showcase” block directly under the hero, with a green-dot “Dashboard preview” pill.
- Removed every `Sparkles` star-like icon from the project and replaced each use with an icon that names its function (see `03-decisions.md`).

## What surfaced and was fixed during the pass

- Landing floating lab/studio cards initially overlapped the product-preview window; repositioned above it. Verified in screenshots.
- `.eyebrow` pills stretched full width inside flex-column stacks on the case hero; added `align-self: flex-start` on stacked eyebrows.
- Sign-in photo initially rendered at intrinsic height and pushed the form low; constrained height/object-position, restoring the intended split.
- Onboarding photo-aside filled the entire form height and hid its caption below the fold; constrained to 580px and made it sticky on desktop.
- Account-creation success message disappeared after `router.refresh()` swapped the guest branch for the registered branch; lifted it above the branch so the E2E flow and real users still see confirmation.
- Duplicate `#pricing` id between Resources page and pricing editor removed.
- 320px overflow traps from previous release were rechecked on every redesigned page; none remain. Table wrappers still scroll intentionally on narrow screens.
- The 12 studio covers were switched from lazy to eager only in the tiny bento collage so they are visible immediately; curriculum covers keep lazy loading.
- Hero v2 review found the nav brand overlapped the CTA at 320px; hid the nav CTA at ≤380px (the hero CTA remains immediately below) and rechecked all four widths with no overflow.
- Added a sticky-note pin as a non-icon detail; it is a small dot with a highlight, not a star/sparkle.

## Honest remaining weaknesses / next iterations

1. **No formal usability study.** The redesign is validated by expert critique, screenshots and automation. Next: run five first-run sessions (landing → diagnostic → first lesson) and watch where people hesitate; measure CTA click-through and onboarding completion.
2. **Distinctiveness is quieter.** Daylight Studio is deliberately humane rather than theatrical. If brand recall is a priority, the next lever is a small motion identity in the hero (e.g., one product card animating a real state change) and a unique editorial photo treatment, not more copy.
3. **Some pages are still text-heavy by necessity.** Resources, final assessment and lab benches are tools/references; their density is appropriate once found, but their intro copy should stay ruthlessly short. Keep checking new content against the same standard.
4. **Photography is context, not proof.** The people photos set tone; no testimonial or outcome is implied. If the product owner prefers no stock people, the same layouts work by replacing them with real team/learner photos later.
5. **Browser coverage.** E2E uses system Chrome only. Run a manual pass in Safari/Firefox before launch, especially for `backdrop-filter`, `overflow: clip`, `translate`/`rotate` independent transforms, and `conic-gradient`.
6. **Broader product boundaries unchanged:** in-memory rate limiting, no password reset/email verification, no admin role for shared pricing, no CSP, lexical rubrics, simulated labs/RAG.

## Verdict

The redesign directly answers the brief: the landing page is now a single, calm, visual promise with a product preview instead of a wall of copy; the app is airier, more human and easier to scan; real imagery and reused open resources raise the finish without hiding the learning substance. Ship-ready for local review; schedule a short usability round and cross-browser pass before public launch.
