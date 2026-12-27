# Personal Alpha QA checklist
Development branch. This is a test plan, not evidence of device testing.

## Automated gates
- [x] TypeScript strict / Vite production build.
- [x] Unit and fake-IndexedDB tests, migration and restore.
- [x] SW VM smoke, generated precache covers assets, failed install safe.
- [x] Built artifact and loopback HTTP smoke, PNG dimensions, private dataset excluded.
- [ ] Native browser tests (Chromium wrapper exists but executable absent in this workspace).
- [ ] Android handset and Xiaomi Pad 6 manual QA with consent and private HTTPS origin.

## Device/browser matrix
- Redmi mobile portrait: 360–420 CSS px widths; landscape as available.
- Xiaomi Pad 6: portrait and landscape (actual CSS viewport from device, not assumed resolution).
- Laptop: desktop navigation and keyboard focus.
- Test dark and light, ID and EN, large text, zoom, keyboard, focus and scrolling dialogs.

## Critical flow
1. Create two synthetic profiles, switch between them; ensure no private data leakage.
2. Add Zenny and material resource with unknown balances; set known zero, add and subtract; invalid negative and stale changes rejected.
3. Pin favorites; Dashboard opens the correct balance editor and displays same number as Inventory. Reload.
4. Import starter JSON privately; confirm preview and source labels. Link existing same-name resource without duplicating stock. Add owned collection and duplicate build.
5. Draft selected engraving stages via linked resource IDs; candidate costs remain incomplete until manually reviewed. Plan two targets; same stock allocated once.
6. In Farming Planner create queue-linked goal; change balance and active target costs and verify live deficit. Manual goal remains independent. Unknown inputs never become definite readiness.
7. Configure a synthetic daily/weekly reset; toggle, undo, cross boundary, keep history. Event/shop date and unknown states correct. Shop plan does not spend.
8. Export JSON, restore as new profile, compare balances, targets, favorites, linked farm goals, collection and builds. Reject invalid payload; no replacement.
9. Check PWA status and optionally request persistent storage; browser permission result is not guarantee. Download a backup.
10. On a dedicated private secure origin, install supported PWA, fully load and reload; ensure service worker controls page, turn off internet, open every route including lazy chunks and write/update local records, reload. Restore connectivity. Test service worker waiting, closing old tabs, update, fallback and backup recovery.
11. Confirm no public deployment, private dataset or personal data embedded in application bundle. Inspect networking for unexpected calls and review access/privacy before any real account data.

## Phase 6.1 visual gates (manual, not yet checked)
- [ ] Inspect dashboard with empty and populated profiles at 320/360/390/600/840/960/1024/1280 CSS px; check 840–1023 portrait bottom navigation and landscape sidebar.
- [ ] Check long nickname, long resource/target names and large balances; no overflow, line clipping or obscured content; click each supply tile, module search result and focus card.
- [ ] Check dark/light and ID/EN, reduced motion, keyboard focus, sticky header / bottom safe area, high zoom, all 18 module headers. Verify artwork remains decorative, never replaces data or suggests a specific game entity.
- [ ] Verify unknown cost/stock and incomplete queue never receive a determinate coverage meter; event and checklist change at explicit reset periods.
- [x] Unit and server-render smoke test coverage: dashboard lookup, null vs zero, priority focus, per-resource coverage, task reset, unclaimed event sort, guest CTA and correct resource links.

## Phase 6.2 collection/database visual gates (manual, not yet checked)
- [ ] Open Character, Weapon, Equipment and Visage/Buddy with empty and populated profiles. Test gallery/list, search, element and category filters, reset, archive toggle, pagination and level/power/rarity ordering (unknown last).
- [ ] Test 320/360/390 px phones, tablet portrait/landscape and desktop; long names, high values, duplicate names, zoom, dark/light and ID/EN, focus, touch and reduced-motion.
- [ ] Edit, archive and switch profile; record duplicate names as independent instances; open duplicate build; preserve linked references; ensure no stale editor overwrites.
- [ ] Verify ownership meter refers only to active owned slot references, not damage, compatibility, or completion of a game build. Planned/archived references remain clearly distinguished.
- [ ] Import a valid and invalid local dataset, close import UI, browse/category/verification filter, open relationships, link resource without duplicating stock, add a catalog-owned instance. Source claims and rights remain separate from verification. Check private data excluded.
- [x] Model and SSR tests for collection filter/sort, unknown vs zero, duplicate identity, build slot statuses, and catalog filters/category counts.

## Phase 6.3 daily logistics visual gates (manual, not yet checked)
- [ ] Resource and Inventory: known zero vs unknown, favorites, category and stock filters, duplicate labels, direct links from dashboard/upgrades/farming/catalog, scoped history and 15-record pagination, quick set/add/subtract, stale balance prevention.
- [ ] Upgrade: queue priority, ready/missing/uncertain filters leave full-queue allocation unchanged; no determinate meter for uncertain costs; template import retains manual review; link names to correct resource editor.
- [ ] Farming: hide/show covered needs, create/edit linked goal, independent manual goal, unknown and minimum day estimate. Stock meter only with known target and balance.
- [ ] Tasks: test daily/weekly/once choices, disabled exclusion and undo history, boundary between displayed and actual reset period, task model and filters.
- [ ] Event & Shop: UTC-native datetime input, device-time preview, missing timestamp, countdown, active/upcoming/ended/claimed status, unknown price/limit/expiry, full purchase order and uncertainty, no ledger deduction.
- [ ] Real-device visual checks for new covers, responsive card layout, long amounts/names, zoom, focus, light/dark and reduced motion. UTC picker must be checked on Android browsers.
- [x] Seven additional model/SSR tests: scoped resource/history, zero vs unknown, queue filter, reset/event ordering, full shop allocation, UTC/countdown, empty activity states.

## Local Windows web preview
- [x] Optional synthetic demo backup parses and restores as an independent profile; existing profile stays intact.
- [x] Built ZIP smoke: all 33 assets, correct MIME, loopback-only binding, rejects other host, no served demo/private catalog or write routes.
- [ ] Launch extracted ZIP on actual Windows laptop with an existing Python runtime, open exact loopback URL in Edge/Chrome, import DEMO profile, navigate/edit/export, close and reopen same origin.
- [ ] Real browser and offline PWA install/update tests remain pending; no Android/Pad 6 requirement for the initial laptop review.

Do not mark the release ready until real-device gates pass. If no safe test origin/browser is available, retain draft PR and record the limitation.

## Phase 6.4 — wallpaper review
- [x] Fake IndexedDB: initial preset, persistence/reopen, switching and deleting custom image, invalid formats and size, independent player data and backup.
- [x] Worst-case calculated contrast of primary, secondary and accent text against the wallpaper blend at all strengths on both themes ≥ 4.5:1. Does not certify every UI state.
- [x] Build, SW precache and static HTTP smoke: built-in WebP bundled and available offline via application asset caching.
- [ ] Real browser: screenshot selection/decoding/compression, error handling, persistence after reload, mode changes while navigating, removal, no unexpected network traffic, light/dark and responsive wallpaper composition.
- [ ] Windows update from previous version: backup first, restart local server on same origin, wait for SW update and close old tabs, confirm existing profile remains visible. Never clear site data as an update step.

## Phase 7.1 — quick capture
- [x] 6 model/DB/SSR tests covering batch sequence and backup roundtrip, unknown vs zero, planner allocation, duplicate/ownership/invalid/limit checks, rollback, concurrency, dashboard entry point and inventory scope.
- [x] Production build, SW and loopback HTTP smoke.
- [ ] On actual laptop, open from dashboard and from Resource/Inventory. Filter/search/pin, enter multiple totals, create rows with blank and zero, review and save; inspect ledger, planner and restore into a separate profile. Verify canceled drafts do not save and profile switching does not carry drafts.
- [ ] Native browser check on 320/390/768/1280 CSS px: modal scroll/footer and keyboard, long labels, dark/light and ID/EN, invalid/duplicate/stale handling, focus/Escape and close, service-worker update without clearing browser data.

## Phase 7.2 — resource categories
- [x] Five model, SSR and IndexedDB tests: independent groups and favorite previews; deep link and quick-capture filters; inventory exclusion and zero/unknown; metadata correction preserves balance, ledger, target/farming and valid backup; ownership/stale/catalog/shop/duplicate guards.
- [x] Full production build, SW VM and HTTP smoke.
- [ ] Actual browser/laptop and tablet: category selection, filter history, dashboard links, quick capture across all groups and changing saved manual category. Test dark/light, ID/EN, long labels, touch/keyboard and narrow widths. Verify update with same origin and old profile.

## Phase 7.3 — integrated workflow and recovery
- [x] 6 DB/model/SSR tests: opt-in starter and no fabricated balances; cross-category duplicate prevention; atomic catalog link/create and conflict rollback; current deficit batch and no duplicate goals; full workspace restore preserving profiles/active profile/catalog; invalid/duplicate workspace rejection and optional catalog; manual UI disclosure.
- [x] All 72 tests, strict build, service-worker VM precache and static HTTP artifact smoke. Split validation/storage runtimes and verify each asset is cached and served. No private catalog or actual profile files bundled.
- [ ] Native browser review: starter modal, catalog import/link/export, deep-linked and batch farming, full backup/restore with multiple profiles, theme and wallpaper, waiting worker update. Browser UI and actual offline behavior have not been tested here.
- [ ] Validate MHO-specific names, costs, rates, map locations and reset rules in-game. Automatic sync is deliberately off; manual backup/restore is available. No public deployment without explicit consent and separate rights/security review.

## Phase 7.4 — Hunt Brief
- [ ] On laptop, tablet and narrow phone, inspect re-ordered dashboard, checklist/farming cards, long names and both themes.
- [ ] Mark one task complete on Dashboard; verify current period, undo in Daily & Weekly, reset boundary and stale cross-tab edit.
- [ ] Verify farming counts for missing/unknown/covered stock, incomplete queue costs, direct resource editor and all-module toggle.
- [ ] Inspect actual offline/update lifecycle in browser; automated tests are not a substitute for device QA.

## Phase 8 — Studio
- [ ] Verify Windows launcher and layouts on laptop and tablet/phone browser if needed.
- [ ] Register a synthetic source, import CSV and repeat with identical IDs; review blocked conflicts and malformed files.
- [ ] Test stale draft in two tabs, source/entry edits, JSON replacement confirmation, and export.
- [ ] Import local Studio JSON into Companion; export prior catalog first, check player balances and links untouched.
- [ ] Review source licensing/permission and evidence before public release; no scraping of unapproved sites.

## Phase 8.3 — catalog v3 and Event Center
- [x] Schema/reference/UTC and duplicate validation, legacy import, Studio draft migration, grouped CSV/TSV and atomic conflicts, calendar status/region, linked balances and ICS formatting, catalog change preview and stale transaction, workspace backup.
- [ ] Actual browser/Windows: Studio edit and import/export, Companion dataset diff, local-time display and currency expiry, calendar app import/alarm behavior, phone and tablet layouts, update from prior build with same origin.
- [ ] Verify candidate event dates in the game/server. Source rights remain a separate public export gate; no automatic feeds or push notifications.

## Web-only scope and catalog lifecycle
- [x] Automated release envelope checksum/tamper tests, three-version history, stale import/restore, linked identity guard, typed-name batch references and conflict checks, review CSV, provenance-filtered acquisition.
- [x] Static portal generation, internal links, calculator arithmetic and validation, production sitemap/canonical configuration, preview noindex, separate-origin guard, ads disabled by default and rejected until review; app output security headers.
- [x] Live desktop Chromium smoke: app Dashboard, module discovery (18 entries), settings/empty local workspace; portal home and four calculators plus checklist; correct cross-origin app link and noindex metadata.
- [ ] Remaining browser/Windows/Android tablet and mobile UI, full accessibility, live CSP/response headers, PWA control/offline lifecycle, app data entry and real backup across origins; no controlling service worker observed on initial load, reload blocked by test environment.
- [x] Cloudflare Pages staging origins deployed successfully and opened over HTTPS; automatic development-branch builds enabled, automatic preview-branch builds disabled. See [deployment record](CLOUDFLARE_DEPLOYMENT.md).
- [ ] Source rights and reviewed dataset, original content completeness, correct privacy/consent and ad provider approval. No live ads or income until these gates pass.

### Catalog-to-upgrade workflow
- [x] Automated: selected stages resolve unique resource requirements, preserve unknown costs, and match catalog IDs rather than names.
- [x] Automated: catalog relationship cards open the relevant template range; guests are directed to profile creation.
- [x] Automated: encoded return links preserve selected stages and malformed ranges fall back safely.
- [ ] Browser smoke: import a vetted local catalog; open a weapon/material detail, follow the template, link a missing resource, return, and confirm draft creation requires manual review. Check mobile and tablet layout.
- [x] Automated: selected-stage bulk setup lists only required IDs, rejects stale versions and ambiguous names, retains existing balances, creates no ledger entries or target, and hides unrelated starter suggestions.
- [ ] Browser smoke: open "Set up together", review selection, save once, check linked statuses and unchanged balances, then create the upgrade draft separately.

### Profile timezone UX
- [x] Automated: Indonesian timezone picker offers valid IANA IDs; preserves supported existing/device choices and optional blank profile timezone; profile rank/EXP saves with valid timezone, invalid bare city remains rejected.
- [ ] Device/browser smoke: edit a profile and choose WIB; confirm EXP validation and recurring task timezone selection.

### Catalog collection setup
- [x] Automated: only owned catalog categories, unique normalized exact matches, source/entry conflict and archive handling, ambiguous catalog names, encoded picker routes.
- [x] Automated: atomic confirmed collection setup preserves existing instance ID, stats, notes and build references; new instances have unknown stats; no resource ledger writes; stale profile, changed catalog (even same version), duplicate selections and already-recorded entries rejected.
- [ ] Device/browser smoke: with a locally imported catalog, open a Hunter collection, choose several owned entries and review; confirm existing link and new instance, then open catalog details and explicit additional instance flow. Check narrow phone dialog scrolling. Current hosted browser access restricted; no claim of native smoke.

### Additive catalog import
- [x] Automated: additive merge retains existing records, skips identical entries, promotes schema, generates a deterministic local merge version, blocks changed IDs/source assertions and semantic duplicates, preserves unknown upgrade costs, and avoids no-op version churn.
- [x] Automated: guarded merge import retains linked balances and prior catalog history; stale previews rejected.
- [ ] Device/browser smoke: import a supplementary catalog, review Add records/Replace dataset modes, verify conflicts do not overwrite by default, inspect incoming checksum labeling, confirm additions and restore from history.

### Global companion search
- [x] Automated: normalized exact/prefix/alias and multiword matches, bounded result groups, correct resource (known zero vs unknown), personal collection, catalog and template deep links, active profile isolation, guest fallback, archived focused collection and invalid cross-category links.
- [ ] Browser/device smoke: open search from each module and with Ctrl/Cmd+K; verify keyboard focus, touch layout, link navigation and no unwanted interaction with other open dialogs. Current hosted browser access restricted; automated rendering is not native browser QA.

## Batch 18 audit checkpoint
See MODULE_AUDIT.md, REQUIREMENTS_MATRIX.md, TEST_REPORT.md, BUG_TRACKER.md, KNOWN_LIMITATIONS.md and RELEASE_CHECKLIST.md. Current export is ZIP with legacy JSON import; test both. Test System theme and offline notice as well. Previous native browser and real-device gates remain unchecked; Chromium executable unavailable. No public release.

## Batch 22–23 native acceptance (not run)
- [ ] Switch two synthetic profiles with distinct widget layouts, hide/show all, reorder across focus/follow-up, restore defaults; keyboard focus order follows visible order on narrow and wide screens.
- [ ] Switch High/Balanced/Data Saver and both themes; verify all controls and reference imagery remain accessible, decorative covers skipped, contrast and no clipped cards. Compare measured bytes/CPU with cached vs fresh install; no claim of precache saving.
- [ ] Create three recovery checkpoints; fourth blocked, deletion only affects checkpoint, clone restore preserves historical balance and widget layout. Test browser quota failure; verify independent external ZIP backup.
- [ ] Save known energy, reload and switch profiles; ensure conversion and simulations do not modify observation or stock; verify concurrent edit rejects stale revision.
- [ ] Mark AP rewards claimed in game, unmark correction; simulate server 05:00 UTC+8 day and Monday week reset. Old flags remain historical, new period unclaimed, no stock or AP granted.
