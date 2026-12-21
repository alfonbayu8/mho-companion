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


## Atlas field workflow review — 2026-12-21

Branch: `feat/atlas-field-workflow`. Deployed source: `b3769e06ceb301a751fd82291eeb1396da9e3fcd`. Cloudflare review: https://9b658586.mho-companion-app.pages.dev (preview only; production unchanged).

- Hunter hub: profile/rank values from local data, illustrated collections, active build count and Wiki links. Planner hub introduces the Wiki → Upgrade → Resource/Inventory → Farming workflow and agenda links.
- Upgrade filters are count-bearing buttons; queue priority and full-queue summary remain independent of the filter. Resource views show scoped known shortage/uncertainty/covered counts and upgrade-linked resources. Inventory excludes currency and its shortage links retain Inventory mode. Farming requirements expose source leads before creating linked goals; random drops remain unquantified. No schema changes or fabricated costs.
- Automated: 156 tests (33 suites), TypeScript check, 120 opaque color-pair checks, web build, service worker VM and release smoke all passed on refined code. Private data excluded from release.
- Live desktop walkthrough on pre-refinement preview (source c41ee309): synthetic profile created, Visage draft saved, Ready filter excluded uncertain draft, 1,000 synthetic Zenny recorded, minimum missing 271,000 + unknown costs shown, Inventory excluded Zenny, source disclosure worked, three linked farming goals created without further deductions. Candidate figures are test data, not verified game costs. No app console errors observed (extension logs only).
- After inspecting screenshots, refined duplicate Upgrade/Farming blocks; compact Resource panel, localized Farming numbers, equipment imagery and Inventory links. Final preview Hunter seen in desktop browser; final repeat of the populated Farming browser walkthrough was blocked by browser URL policy after the test tab expired. The automated suite covers the refined code; actual mobile/tablet and final populated screens still require device QA. Photos/data from the user's Visage workbook have not been imported.


## Atlas agenda and events — 2026-12-21

- Preview: https://3c67f21d.mho-companion-app.pages.dev/#/planner/events (Cloudflare Pages preview, source 60e7bd71e99cec8ce2fcbf78cd233c9c75180e53); production unchanged.
- Event Center: public reference bulletin of eight independently summarized entries, including a Season 1 feature. Local catalog remains separate and takes priority when present. Public region/SEA offsets are not verified; show candidate status, UTC reference, source and review date. Date-only and timezone-unknown entries deliberately have no fabricated countdown. The 2x drop event has a known reference end only. Verify every deadline in game before relying on it.
- Browser smoke test on deployed preview: anonymous Event Center rendered correctly at desktop viewport; timer updated from 40 to 36 to 29 seconds; Camp Supply Plan search narrowed to one card, matching reward and description. Season 1 feature opened its detail, showed announced date in the description, and correctly showed unknown countdown. Return to all events worked. Visual review of desktop title, original illustrative banners, filter controls and live timer cards. Timers are below the initial fold. Physical phone and Xiaomi Pad 6 not tested.
- Daily/Weekly task grouping, per-currency shop estimates with blocked purchases excluded, per-resource analytics and Build Planner links implemented. No simulated damage formula, purchasing, account mutation, online schedule sync or fake material drop amounts. Visage spreadsheet and photos pending user input.
- Automated checks passed: typecheck, 161 tests in 34 suites, visual color-pair check (120), web build, service-worker and release checks.

## Atlas calculator workbench — 2026-12-21

- Preview: https://e2dcc387.mho-companion-app.pages.dev/#/database/wiki (Cloudflare deployment e2dcc387-f340-4609-b7d0-75d9c94d8254; source f3cfd7ce59e32bda3508c19af172b49a50a86ad7); separate preview, unchanged production branch. Eight changed source/test files verified byte-for-byte against the GitHub commit.
- Wiki hub retains original Atlas artwork, with explicit Guide and Calculate links and direct Visage upgrade access. Character/Buddy calculators show all 13 progression boundaries with passed/planned/not-included stages. Requirements are grouped by recorded kind (currency, material, other item), with individual needs, available balances, minimum shortages and uncertainty. No invented recipes, no new assumed drop rate, no balance deduction. Source/balance links intentionally open another tab so the original calculator stays open.
- Farming source directory supports prefilled query + resource-kind URL filters, candidate source leads and non-conflicting local catalog acquisition relations; no guaranteed drops. Saving tracks exact plan/profile signatures for duplicate-click protection in the mounted calculator; changed calculations may be saved as separate drafts. This is not persistent database deduplication.
- Nearest future recorded event start/end now appears above bulletin notices, with candidate status, region and clear detail link. Missing, elapsed and conflicting deadlines excluded.
- Automated: 166 tests (35 suites), typecheck, 120 palette contrast pairs, web build, SW and release checks passed. Private dataset excluded.
- Live desktop browser: Wiki hub and direct Character calculator visible and screenshot-checked. Changing current stage to Lv. 60 after Ascension reduced included stages 13 → 3; reference result (not confirmed game cost) 2,564,000 Zenny + incomplete material data, correctly separated currencies/materials and unknown balances. Mystic Dew source link opened a tab with exact filtered URL; original calculator retained the three stages. Browser policy prevented inspecting the new source tab; a separate Event Center navigation returned ERR_FAILED. New deadline spot and Farming filter covered by automated tests but final live render not verified. Physical phone/tablet still not tested. Real Visage workbook pending.
