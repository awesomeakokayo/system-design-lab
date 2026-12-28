# Assets & credits ledger

All imagery and photography are stored locally under `public/`; the app makes no runtime requests to asset CDNs. The hero's floating 3D icon tiles are original HTML/CSS/SVG in this codebase.

## Fonts & icons

| Asset | Source / creator | Licence | Use | Modified? |
| --- | --- | --- | --- | --- |
| Bricolage Grotesque Variable | The Bricolage Grotesque Project Authors (via Fontsource / Google Fonts) | SIL Open Font License 1.1 | Display headings, big numerals, demo titles | Self-hosted via `@fontsource-variable/bricolage-grotesque` |
| Instrument Sans Variable | Instrument (via Fontsource / Google Fonts) | SIL Open Font License 1.1 | UI and body text | Self-hosted via `@fontsource-variable/instrument-sans` |
| JetBrains Mono Variable | JetBrains (via Fontsource / Google Fonts) | SIL Open Font License 1.1 | Code, numeric data, IDs | Self-hosted via `@fontsource-variable/jetbrains-mono` |
| Lucide icons | Lucide contributors | ISC | All interface icons | Existing icon family; single stroke style |
| Topology logo / BrandMark / favicon | Original to this project | Project code | Header, sidebar, onboarding, footer, `src/app/icon.svg` | **Unchanged** during this redesign |

Removed during earlier iterations: `@fontsource/instrument-serif`, `@fontsource-variable/manrope`, `@fontsource-variable/archivo`.

## Photography (Pexels License)

All photos below were downloaded from Pexels (free to use under the [Pexels License](https://www.pexels.com/license/)); attribution is not required but recorded. Final local copies were resized/compressed for web delivery and are cropped via CSS.

| Local file | Pexels photo | Used for |
| --- | --- | --- |
| `public/images/people/team-board.jpg` | [pexels.com/photo/3913021](https://www.pexels.com/photo/3913021/) | Landing “How it works” section |
| `public/images/people/studio-team.jpg` | [pexels.com/photo/5257576](https://www.pexels.com/photo/5257576/) | Onboarding profile step |
| `public/images/people/focus-window.jpg` | [pexels.com/photo/7584716](https://www.pexels.com/photo/7584716/) | Sign-in aside |
| `public/images/cases/url-shortener.jpg` | [pexels.com/photo/22602074](https://www.pexels.com/photo/red-mailbox-near-street-22602074/) | URL shortener studio cover |
| `public/images/cases/news-feed.jpg` | [pexels.com/photo/29085706](https://www.pexels.com/photo/morning-coffee-with-newspaper-on-wooden-table-29085706/) | News feed studio cover |
| `public/images/cases/chat-messaging.jpg` | [pexels.com/photo/7489039](https://www.pexels.com/photo/a-group-of-friends-sitting-while-holding-their-mobile-phones-7489039/) | Chat studio cover |
| `public/images/cases/notification-delivery.jpg` | [pexels.com/photo/32959143](https://www.pexels.com/photo/close-up-of-hand-holding-smartphone-with-notifications-32959143/) | Notifications studio cover |
| `public/images/cases/video-streaming.jpg` | [pexels.com/photo/6552592](https://www.pexels.com/photo/women-sitting-on-the-sofa-while-watching-a-movie-6552592/) | Video streaming studio cover |
| `public/images/cases/file-storage.jpg` | [pexels.com/photo/31139000](https://www.pexels.com/photo/modern-library-archive-storage-room-with-compact-shelving-31139000/) | File storage studio cover |
| `public/images/cases/ecommerce-backend.jpg` | [pexels.com/photo/4487361](https://www.pexels.com/photo/warehouse-workers-carrying-boxes-4487361/) | E-commerce studio cover |
| `public/images/cases/payment-wallet.jpg` | [pexels.com/photo/7755457](https://www.pexels.com/photo/close-up-shot-of-a-person-paying-through-credit-card-7755457/) | Payment wallet studio cover |
| `public/images/cases/ride-hailing.jpg` | [pexels.com/photo/40535173](https://www.pexels.com/photo/aerial-view-of-city-street-at-night-with-taxi-40535173/) | Ride-hailing studio cover |
| `public/images/cases/ai-document-assistant.jpg` | [pexels.com/photo/41072101](https://www.pexels.com/photo/modern-library-interior-with-circular-design-in-jerusalem-41072101/) | AI document assistant studio cover |
| `public/images/cases/ai-customer-support.jpg` | [pexels.com/photo/8866777](https://www.pexels.com/photo/woman-wearing-headset-smiling-8866777/) | AI customer support studio cover |
| `public/images/cases/ai-coding-assistant.jpg` | [pexels.com/photo/1181263](https://www.pexels.com/photo/two-women-looking-at-the-code-at-laptop-1181263/) | AI coding assistant studio cover |

Pexels pages list individual photographers; Pexels does not require naming them, so the canonical photo URLs above are the attribution record. Source URLs for studio covers are also embedded in `src/lib/caseMedia.ts`.

## Interface art

- Product previews, floating cards and icon tiles, bars, charts, the topology mark and simulation visuals are original HTML/CSS/SVG in this codebase.
- **No AI-generated images, stock illustration packs, 3D model files, motion files, screenshots of assets, or third-party UI kits** are used. The only third-party visual assets are the credited Pexels photographs listed above.
- Design references (outcrowd.io, antigravity.google, ouiwill.com, surya-aditya.com, awwwards.com and the owner’s ChronoTask image) were reviewed for principles only; see `design-notes/references/README.md`.
