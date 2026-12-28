# 01 · Audit of the previous “Signal Board” release

Evidence: `design-notes/evidence/signal-board/` contains the prior screenshots (`before-*` = the original warm/beige release; `final-*` = the Signal Board release) across desktop and mobile. The critique below follows the six-step frame → describe → evaluate → diagnose → decide → act protocol from the design method.

## Frame

The landing page has one job: help a working developer understand the promise and start the 5-minute diagnostic. The app pages have a different job: help a learner see what to do next without wading through explanation. The question for this audit was not “do we like blue?” but “does this carry the product’s promise clearly and humanely?”

## Describe what was there

- **Palette & material:** cool porcelain canvas, graphite-navy panels, safety-yellow highlights, blueprint-blue links, mostly white cards with 12–24px radii; grid textures on dark panels.
- **Type:** expanded heavy Archivo for display, Archivo for UI/body, JetBrains Mono for most labels and pills. Nearly every eyebrow and small label was tracked-out uppercase.
- **Landing structure:** hero (long deck + board), signal band, method section with three long step paragraphs plus a “what you’ll do / won’t find” ledger, a full six-week ledger listing every module, an 11-item lab index plus preview, a 4-row AI curriculum list plus formula panel, two long outcome cards, final CTA, footer. Eight content blocks plus the banner, most with multiple paragraphs.
- **In-app:** dark sidebar with grid texture and a dark account card; dashboard with a dark hero, four inline stats, a yellow “today” card and a second “Continue learning” card for the same lesson, plus long explanations under every empty state; Learn with module goals and a large explainer callout; Practice with two large cards, three stat cards, four verbose mode rows and a ladder explainer; Resources with long callouts about accounting and provider differences.
- **Icons:** Lucide, used as small decorative glyphs in pills and generic tiles.

## Evaluate

| Criterion | Signal Board | Why |
| --- | --- | --- |
| Fit to product / human warmth | 2 / 4 | It read as a monitoring console, not a place to learn. Strong for telemetry; tiring for a six-week course. |
| Distinctiveness | 3 / 4 | Clearly not a generic course template — but distinctive at the cost of approachability. |
| Hierarchy | 2 / 4 | On the landing page everything competed; in-app, the dark hero, yellow card, duplicated “Continue learning” and sidebars made the next action ambiguous. |
| Typography | 2 / 4 | Legible and consistent, but expanded heavy widths + tracked uppercase in nearly every component created pressure and visual noise. |
| Colour roles | 2 / 4 | Yellow was meant as a single accent but appeared as card fills, badges, buttons and borders; blue/yellow/dark-navy together felt like a construction warning kit. |
| Copy | 1 / 4 | Landing copy was many times longer than a landing page should be. In-app leads and empty states explained internals instead of helping. |
| Accessibility | 3 / 4 | Good base contrast, keyboard and reduced-motion support; some mobile headline/float collisions and tight 320px edges needed care. |
| Craft | 4 / 4 | Real product surface, working interactions, no placeholder fluff. |

## Diagnose

1. **The metaphor drove the UI.** “Incident board” led to dark grids, hard borders and tracked mono labels everywhere, even on reflective reading and onboarding surfaces.
2. **Every idea was explained twice.** The landing page tried to document the entire curriculum; the dashboard showed the same lesson twice; empty states explained system mechanics.
3. **The visual system had too many voices.** A display cut, body cut, mono, all-caps labels, pills, hard cards, grid textures, dots and offset shadows were all active at once.
4. **The interface did not show enough of the product.** The landing board was illustrative but wordy; real screens and learner moments were underrepresented.
5. **Human warmth was absent.** No photography, no soft colour, no quiet space — nothing that said “a person made this for you.”

## Decide

- Replace Signal Board with a **human-centred, airy, editorial-product direction (“Daylight Studio”)**.
- Cut landing copy and sections radically; let a product preview and short lines do the work.
- Make the app shell and pages calmer: light sidebar, one main action per page, shorter leads, fewer stat duplicates, less mono/uppercase, more generous spacing.
- Add **real, credited photography** in a small number of deliberate places (landing method section, onboarding, sign-in, design-studio covers) and reuse open resources (Fontsource fonts, Lucide).
- Keep: the topology brand mark, all flows and routes, the simulation-first learning model, the honest verification and AI-boundary notes.

See `02-directions.md` for the options considered, `03-decisions.md` for the implemented system, and `04-critique.md` for the post-redesign review and QA.
