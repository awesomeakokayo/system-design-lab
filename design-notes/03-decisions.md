# 03 · Decisions

## Kept

- **Logo / topology mark:** `src/components/BrandMark.tsx` and `src/app/icon.svg` are unchanged. The brand mark is still the yellow tile with navy/blue nodes.
- All routes, navigation destinations, lesson and lab logic, mastery/review engine, interview scoring, guest/account flows, pricing edits, exports and tests.
- Honest boundaries: no fake testimonials, no performance claims, no hard-coded model prices, no AI requirement.

## Design tokens (Signal Board → Daylight Studio)

| Role | Before (Signal Board) | After (Daylight Studio) | Why |
| --- | --- | --- | --- |
| Canvas | `#edf1f4` | `#f4f7fc` with soft blue/peach radial tints | Lighter, airier, less like a console grid. |
| Surface | `#fbfcfd` | `#ffffff` | Crisp cards floating on a slightly cooler field. |
| Ink | `#0b1622` + navy boards | `#161927` | Darker, warmer charcoal-navy; softer contrast with white. |
| Action / links | Blueprint blue `#165dff` on yellow highlights | Ink `#161927` primary buttons; blue `#3157ff` for links/focus/selected | One clear primary action per view; blue becomes “focus/selected” instead of decoration. |
| Highlight | Safety yellow `#ffd43b` everywhere | Sun `#ffe38a` in small doses | One warm highlight (hero underline, final CTA button hover, sun icon tiles), never whole panels of alarm. |
| Supporting tints | Green grid + dark panels | Mint `#e7faf2`, peach `#fff0e5`, lilac `#f2edff` | Soft, human category colours for the four practice worlds. |
| Display | Archivo Variable 830–860, expanded 112% | Bricolage Grotesque 650–700, normal width | More human and distinctive; less compressed and aggressive. |
| Body/UI | Archivo Variable | Instrument Sans Variable | Neutral, legible at small sizes, warmer than Archivo for prose. |
| Mono | Used widely for eyebrows, pills, labels | JetBrains Mono only for code, numeric data, IDs and measurements | Removes the “instrument panel” texture from normal UI. |
| Radii | 12 / 8 / 4, pills for tags | 24–28 / 16–20 / 12, pills for tags and buttons | Softer, more organic geometry. |
| Shadows | Hard offset / border-first | Diffuse, low-opacity blue-grey shadows; border-light cards | Calm depth without floating-card clutter. |
| Labels | Tracked uppercase mono eyebrows | Sentence-case pill eyebrows (blue-soft), sentence-case captions | Scannable without shouting. |

## Typography rules

- Bricolage Grotesque is reserved for page titles, section titles, big numbers, demo preview titles and modal card titles. Body copy stays Instrument Sans.
- No italic emphasis, no serif, no all-caps tracking except where it is truly a system status inside a simulation (e.g. incident console log).
- Display sizes are fluid: landing H1 `clamp(2.9rem, 5.4vw, 4.85rem)`, section H2 `clamp(2.05rem, 4vw, 3.35rem)`, in-app H1 `clamp(2rem, 3.1vw, 2.9rem)`.
- Large numerals use `font-variant-numeric: tabular-nums`.

## Icons & imagery

**Icon test applied to every icon choice** (owner’s two questions):

1. *What part of the product does it fit?*
2. *Can it be seen, and does it give a clue about the product?*

| Icon | Used for | Fit |
| --- | --- | --- |
| `BookOpen` | Guided lessons / Learn | The lesson studio. |
| `SlidersHorizontal` | Labs | Changing one variable on a bench. |
| `PenLine` | Design studios | Making design calls. |
| `MessagesSquare` | Mock interviews / Interview room | Thinking out loud with follow-ups. |
| `RotateCcw` | Spaced review / retry | Returning to an idea. |
| `Database`, `ListTree`, `Calculator`, `Network`, `Route`, `Blocks`, `Coins`, `FileSearch`… | Specific lab benches | Each describes the mechanism in that bench; no generic sparkle or rocket. |
| `Shuffle` | Mixed drills | Interleaving concepts. |
| `Target` | Weak-spot drills | Focusing on gaps. |

**Photography (all stored locally, no runtime hotlinks):**

- Landing method section: team sketching at a glass board — shows the human act of a design review.
- Onboarding: team at a whiteboard — sets a collaborative, low-pressure tone beside the baseline form.
- Sign-in: developer working by a window — quiet, focused, human.
- 12 design-studio covers: one editorial photo per system (post box, newspaper & coffee, friends with phones, notifications, movie night, archive shelving, warehouse, contactless payment, city street at night, modern library, support agent, two developers reading code).
- All photos are from Pexels (Pexels License), downloaded at build/research time, and credited in `design-notes/assets.md` and `src/lib/caseMedia.ts`. Selected via the contact-sheet process in `references/`.

## Components & resources

- **Kept custom CSS system** rather than adding Tailwind or a component kit: existing components, tests, and accessibility logic stay stable.
- **Reused instead of writing from scratch:** Fontsource variable fonts (OFL), Lucide icons (ISC), Pexels photos, native HTML `<dialog>`-free semantics for forms, existing reusable CSS patterns.
- **New reusable classes:** `.stat-card`, `.lab-card`, `.mode-tab`, `.case-tile`, `.case-hero`, `.onboard-aside`, `.resource-link`, `.mode-row`, `.mixed-banner`.
- **Design QA helpers:** `scripts/design/save-auth-state.mjs`, `capture-design.mjs`, `check-design.mjs`, `snap.mjs` (dev-only, outside the app bundle).

## Landing page restructure

| Signal Board | Daylight Studio |
| --- | --- |
| 8 content blocks plus a banner, many paragraphs and lists | 7 short sections + footer: hero canvas, dashboard showcase, method, practice bento, path strip, AI week, closing CTA (≈590 rendered words including in-product demo labels) |
| Hero copy: kicker + H1 + 37-word deck + 2 CTAs + 3 facts, then separate dark board + stat row + signal band | Kicker pill + H1 + 17-word deck + primary/secondary CTA + 3 short facts, framed by four actual product moments and a live product window |
| Method: 3 long step paragraphs + do/don’t ledger | Photo + 3 short steps (one line each) |
| Full six-week module ledger + curriculum note | Six compact week tiles, four words each + one-line promise |
| 11-lab list + sample readout + footnote+ 4-row AI syllabus + formula panel + 2 long outcome cards | Four bento practice cards with live micro-demos + short AI formula card |
| Dark final CTA with long paragraph | One dark gradient card: one H2, one sentence, one CTA, micro reassurance |

## Hero iteration (v2, after owner review)

The first Daylight Studio hero was centred but too open: a large gradient field, small corner cards, and a product window pushed below the fold. The owner asked for a stronger hero and specifically rejected the Sparkles “star” icon used in the preview badge.

The v2 hero is a **self-contained dotted-paper studio canvas** (1320px max, 760px minimum height, 36px radius) that fits in the first viewport beneath the floating nav:

- Soft blue, peach and mint glows sit behind a faint dot grid with a radial white fade behind the headline.
- Centred stack: the existing brand mark in a white tile → two-tone H1 (“Learn system design” in ink, “by making the calls.” in slate) → one-line deck → **blue primary CTA** with a quiet outline secondary → three short facts. The small “Interactive system design studio” kicker pill was later removed on owner request, leaving the brand glyph to lead directly into the headline.
- Four product moments occupy the corners on wide screens: a warm-yellow pinned **sticky note** for spaced review (the human, tactile signature), a mock-interview competency report, today’s caching lesson card, and a cache-lab metric card.
- Below 1340px the corner cards are replaced by a compact two-card tray (lesson + review note) inside the canvas; below 540px only the lesson card remains, so mobile stays focused.
- The real dashboard preview moved into its own **Dashboard showcase** section immediately below the hero, labelled “A look inside your dashboard”, and its old badge is now a neutral “Dashboard preview” pill with a green status dot.
- The hero uses the brand mark as its product glyph; the logo is unchanged.

**Hero v3 — floating 3D accents (owner follow-up):** four small CSS-rendered 3D objects now sit in corner clusters, positioned using the ChronoTask reference as the placement lesson (objects should belong to the corner composition, overlap a host card, and leave the centre completely clear):

- **Upper-left:** an extruded orange `Layers` tile (64px) overlapping the top-right corner of the pinned review sticky note.
- **Upper-right:** a blue `Route` tile (60px) tucked over the lower-left edge of the mock-interview report card, clear of all labels.
- **Lower-left (closer to centre):** a small ivory `Database` tile (48px) resting on the top-right corner of today’s lesson card, above the title.
- **Lower-right (closer to centre):** a blue circular `Check` token (46px) overlapping the top-left corner of the cache-lab card, clear of its header icon and text.

Each object uses a stacked face/edge gradient with inset highlights, multi-step extrusion shadows, a soft cast shadow, restrained perspective rotation (`perspective(...) rotateX/Y/Z`) and a small specular highlight — no blur-heavy glassmorphism, glow, or heavy drop shadows. A `.heroFrame` / `.heroDecor` layer places them above the clipped hero canvas so cast shadows and overlapping corners work without clipping. They drift 6px on a slow alternating loop and stop under `prefers-reduced-motion`. At ≤1340px the lower two are removed and the two outer icons stay full size (orange 64px, blue ~58px), inset 34px from the canvas edges; at ≤760px they scale to 0.86 / 0.82 and sit 18px inside the corners so they read clearly without crowding the glyph or headline (verified at 1280, 768, 390 and 320). Central headline, deck, CTAs and facts remain unobstructed at all tested widths.

**Reverted real-assets trial (owner follow-up):** a trial then swapped the icon tiles for photoreal GLB models (network switch, server rack, SSD drives rendered with `@google/model-viewer`), a Figma-derived architecture canvas in the bottom-left slot and a Lottie “live traffic” tile. The owner asked to reverse back to the previous icons, so the trial was fully removed: `HeroDecor.tsx`, the GLB/Lottie/SVG assets, `design-sources/figma`, the temporary research scripts, and the `@google/model-viewer` and `lottie-web` dependencies are gone, and the hero is back to the CSS 3D icon tiles and lesson card described above. The kicker pill was removed and the compact-view outer icons were enlarged and moved inward in the same follow-up pass.

**Star-like icon removal:** `Sparkles` was removed from the whole product, not just the hero. It was replaced with mechanism-specific icons: `ListChecks` for test-out, `MessagesSquare` for teach-back and “say this in an interview”, `SlidersHorizontal` for the Explore/interaction callout, `Lightbulb` for review rationale and hints, `Info` for the token estimate note, `Bot` for optional AI feedback actions, and `CircleCheck` for test-out submission.

## In-app copy and layout decisions

| Page | Problem before | Now |
| --- | --- | --- |
| Shell | Dark textured sidebar, uppercase group labels, dark account card; nav names long | Light translucent sidebar, simple sentence-case labels (`Learn`, `You`), short nav names (`Labs`, `Interview room`), compact account card with clear upgrade/sign-out button |
| Dashboard | Dark hero + yellow today card + duplicate “Continue learning” card for the same lesson + long paragraph under every heading; 4 small stats competing | Greeting + one concise line; one deep-navy “Today’s lesson” card with goal and single primary CTA; 3 airy stat cards; review due, weak spots (max 3), “Up next” list; compact readiness card, 2×2 lab links, one short mixed-practice banner |
| Learn | Long lead, big progress card, module goals + long case-studio paragraph + callout | 19-word lead, compact progress card, same module content in lighter cards, case studios as 12 photo tiles, one short line at the end |
| Practice | 2 large cards + 3 stat cards + 4 verbose mode rows + long ladder descriptions | Two 3-line cards; four concise mode rows; short ladder descriptions; recent reviews kept |
| Labs | Long lead, big dark “how to use” aside with 4 rules and explanation | 15-word lead, 3-step guide strip, 11 cards with mechanism-specific icons, compact recent runs |
| Interview | Long lead + 4 stat cards with explanatory notes + long callout on every mode + long “how evaluation works” | 12-word lead, 4 compact stats, short mode tabs, recommendation callout only in weakness mode, 3-line scoring note |
| Final assessment | Dense header and multiple long caveats | Same content, shorter caveats and lighter emphasis |
| Progress | Long lead and long hints under cards | 12-word lead, stat strip, cleaner legend, concise empty states and notes |
| Resources | Long intro and three long callouts | Short lead, pricing table, usage ledger, three short notes, reference links in compact rows |
| Settings | Long card headings and explanations | Short heading, short field hint, concise guest/account/AI/data copy |
| Sign in | Dark aside with a headline, paragraph and four bullet reassurances | Soft daylight aside with photo, one heading, one sentence, one footer note; form in a single airy card |
| Onboarding | Dark bullet-panel aside, long explanatory paragraphs | Photo aside with a 3-line note; shorter leads, same fields and diagnostic logic |
| Review / drill / test-out | Long empty states, leads and pass explanations | One-line empty states and shorter leads; required test copy untouched |

## What we deliberately did not do

- Did not redraw or replace the logo.
- Did not redesign flows or remove functionality to make pages look emptier.
- Did not copy reference-site code, layouts, or copy.
- Did not use AI-generated images or invented testimonials; all people imagery is licensed stock photography used as context.
- Did not add paid libraries or remote image hosts.
- Did not keep the Sparkles star-like icon anywhere in the product; every former use now has a function-specific icon.
