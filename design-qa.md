# Hunter Expedition Atlas — design QA

- Approved source: generated image `exec-fc506101-d7b0-4a03-b5aa-a553ca2291c1.png` (1487 × 1058, landscape desktop concept).
- Implementation: redesigned existing React/Vite dashboard, navigation and shared visual tokens. No player data, schema, catalog, calculator or deployment changes.
- Intended viewport: desktop 1440 × 1024; 700px mobile and 1170px tablet layout breakpoints. Actual browser viewport and density could not be measured.
- Browser-rendered implementation screenshot: unavailable. Cloud browser returned “Site Unavailable. Unable to access this site.” (HTTP 403) when opening local preview at the required address.
- State: profile and guest states passed SSR tests; mock values, item names and assets are not imported as verified game data.
- Automated checks: typecheck, 130 unit/SSR tests, 120 token contrast checks, production build, service worker smoke and release artifact checks passed. These are not a substitute for browser-rendered comparison.
- Primary interactions and console errors: not verified in live browser due to access denial.
- Full-view and focused region comparison: unavailable; cannot claim a visual match or responsive-device verification.
- Intentional deviations: real local profile data and empty states replace mock values; original app artwork and brand assets reused to avoid new paid dependencies and preserve offline coverage. The 18 existing routes remain intact.
- Remaining checklist: capture same-state dashboard in a desktop viewport; compare typography, composition, contrast, imagery and labels with approved image; examine mobile/tablet breakpoints and touch targets; test checklist, quick capture, search, rank editor and navigation; fix observed visual discrepancies before deployment.

final result: blocked

## Wiki + Calculators extension
- Added illustrated Wiki chapter navigation in the existing Atlas visual system (eight chapter pages, six calculators, Build Library and source index), using the same opaque surfaces, typography, colors and original artwork.
- Added a lazy-loaded Wiki route and separate responsive stylesheet. Both themes continue using Atlas tokens; narrow screens use two-column covers, stacked forms and horizontally scrolling data tables. No copyrighted third-party UI or copied game artwork added.
- QA: TypeScript, 144 unit/SSR tests (including 14 new calculator, storage, dataset and chapter tests), 120 contrast pairs, production build, service worker VM smoke and release/loopback HTTP checks passed. Private datasets excluded. No actual browser/device screenshot available, so interaction and visual match to mobile and tablet remain unverified.
- Wiki figures are explicitly candidate/conflicting where not player-observed; this is not a complete game dataset. Full Visage/gear/build entries remain an import workflow, not invented content.
- Avoid deploying the production site before real-device visual review; keep work in a separate review branch.

## Illustrated Visage Atlas iteration
- Existing charcoal/copper Atlas layout retained; chapter hub redesigned with feature/secondary cards and dedicated Visage collection, guide, calculator, set directory and five-slot loadout workspace.
- Photo gallery uses only locally imported raster photos; honest pending-photo/empty dataset states. Large gallery images use contain sizing to avoid clipping the supplied photo, with searchable fields, modal detail, quality and cost labels and responsive four/three/two-column layouts.
- Tested by TypeScript, regression/SSR, media package validation and transactional IndexedDB tests, token contrast and build/service worker checks. Browser/device verification pending preview availability. No real Visage workbook has been imported.

### Live preview QA — 21 Dec 2026
- Cloudflare Pages preview (not production): https://eb0f4f6e.mho-companion-app.pages.dev/#/database/wiki, deployment eb0f4f6e-ffca-4241-b5bb-7a7dd938d2a7, successful source commit 860809365c3862b4831b007f18288b4e44d1bc33. The existing production branch/configuration was not changed.
- Desktop cloud Chromium rendered the Wiki hub and Visage Set Planner, with the feature covers and readable Atlas layout. Verified navigation from collection to planner, all five empty slots and the 12-cost meter. Calculator quality change from Superior to Rare updated candidate Zenny 272,000 → 39,200, Brush and Pigment; moving between guide and calculator preserved the selection. No app error was observed in the inspected console logs (browser-extension errors unrelated to the app were present).
- TypeScript, 151 automated tests, 120 palette contrast pairs, dedicated app build, release/HTTP and service worker VM tests passed. No browser test with actual photos or filled Visage data, and no real HP/tablet QA yet. Preview storage is separate from production; don't enter actual data there unless intentionally testing and export it separately.
