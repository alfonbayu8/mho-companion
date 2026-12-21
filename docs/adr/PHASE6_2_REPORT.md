# Phase 6.2 — collection gallery, loadout and game catalog

Date: 20 December 2026. Development branch; no merge/deployment.

## Implementation
- Character, Weapon, Build Planner and Game Database have matching distinct original fantasy covers in module mastheads and navigation cards. Equipment and Visage/Buddy also inherit the redesigned collection UI.
- Personal collection has gallery/list layouts, search of name/type/element/notes, dynamic element and category filters, active/archive counts, highest-level/power/rarity or recent/name sorting with unknown numeric values always last, 24-entry increments, exact stable item IDs for edits. Same-name instances shown independently; linked characters, catalog refs and zero vs unknown values remain visible. Element colors are display-only, not game mechanics.
- Loadout cards show active owned, planned, archived and defensive missing-reference slots, with a meter for **active owned slot references / recorded slots only**. No compatibility/damage estimate or claim of a completed build. 12 builds per page increment, search names/notes, edit and duplicate preserved.
- Catalog has a collapsible import area when a dataset is already loaded, category shortcuts from actual entity counts, category and declared verification filters, alias/name search, result paging, source-aware cards, detail and relation links, explicit provenance, and direct links to linked resource details. Import is still manual: no game crawl, API sync, or private reference data in the distributable bundle. A stale async link completion is scoped to the selected catalog entity.
- Four 600×600 local WebP covers derived from an original fantasy artwork atlas; 341,058 total bytes. No copied game/wiki artwork or remote requests. See asset provenance. All existing schema, backup, profile boundaries and local storage mechanisms preserved; no new dependencies. Gallery/list choice is session UI state, not persisted.

## Verification
- 42 tests in 10 files passed (four new tests include filters, order, duplicate identity, SSR guest/build states, per-slot state and verification search).
- TypeScript strict and Vite production build, SW VM precache/offline smoke and loopback HTTP smoke passed. 25 release files, 24 precached, private reference catalog excluded.
- Actual browser, device and visual tests remain pending: the Chromium wrapper does not have an executable in the selected workspace. See Phase 6.2 manual checks in `docs/QA_CHECKLIST.md`. No public host, app publish or merge. Keep draft alpha.
