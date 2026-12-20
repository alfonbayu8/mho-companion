# Phase 7.3 — integrated workflow and recovery
20 December 2026

Personal Alpha remains a private, local-first companion, not a full official or automatically synchronized game database.

## Delivered
- Guided optional starter list in Resource Manager (10 example names from prior discussion; no actual account data, balances, drop rates, prices or unverified quantities, no auto-select). Select name/category from existing imported catalog with status and action, skip conflicts, safely link one exact normalized matching manual entity, or create new unknown balance. Atomic batch of up to 100; stale catalog, duplicate names and cross-profile references fail. Catalog export available independently. The private candidate dataset is still excluded from preview ZIP and distribution.
- Upgrade and farming resource selectors grouped by currency/material/item. Upgrade summary opens a resource-specific Farming Planner view. Confirmed bulk setup creates only current non-covered/uncertain queue requirements with no active linked goal; preserves manual goals, no stock deduction, no rate assumption, skips already covered/linked resources. Existing goal editor remains for manual rate and notes.
- Full-workspace JSON format v1 (up to 50 profiles, 50 MiB total, individual backup v4 limits remain) separately supports all profiles and optional catalog. Validated before writes; atomic restore as new independent profiles with remapped IDs/references, preserves existing active profile when valid. Existing catalog never overwritten; use catalog-only export/import if replacing it deliberately. Theme, wallpaper and device preferences are not included. No schema migration or change to individual backup format.
- Explicit update status in Settings and waiting-worker notice; no automatic skipWaiting/forced reload/clear browser storage. Split existing validation and storage/React-runtime chunks; main JS reduced from ~500 kB to ~312 kB, total required JS not claimed smaller. No new packages, no paid runtime.

## Validation and remaining acceptance
72/72 tests across 16 test files, including 6 new tests; strict typecheck, Vite build, service worker VM, local HTTP artifact checks (42 files), no actual player data/private catalog bundled. Native browser/Windows visual-decode/offline/install/update behavior remains unverified in this environment. In-game source verification, complete catalog/map, cloud sync, public release and user acceptance are separate remaining gates. Continue with device QA and verified game data before claiming stable release; no public deployment or merge.
