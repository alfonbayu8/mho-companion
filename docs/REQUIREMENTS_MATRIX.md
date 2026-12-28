# Requirements traceability — B14–18

> **2026-12-29 current decision:** [V1 finalization and owner handoff](V1_FINALIZATION.md) supersedes historical open implementation queues below. V1 features are bounded and implemented; automated QA is checkpoint-specific, data maintenance continues, online Admin login is deferred, public release remains gated. Do not restart completed batches.
See detailed approved decision files and MODULE_AUDIT.md. Statuses: Passed (specified check only), Partial, Missing, Blocked, Not Tested.

| Requirement group | State | Evidence / missing |
|---|---|---|
| B14 Weapon / Armor | Partial | season-aware calculator, stock and skill results, standard zero Zenny. Candidate S1 cap, actual S1 recipe and missing paths unknown. |
| B14 Apex | Partial | S0 awakening/tempering; actual S1 availability/prerequisites unknown. |
| B14 Keepsake / Buddy | Partial | exact level/ascension endpoints, unknown partial levels, owner food labels; per-level costs, Dew conflict, upper tiers not confirmed. |
| B14 Engraving | Partial | independent named paths/level locks, candidate community costs and owner IV cap; full effect data/dependencies missing. |
| B14 Visage | Partial | separate leveling/Sketch/Reshuffle/Album and manual EXP; exact duplicate EXP/refund charges and variant effects incomplete. |
| B14 Replenish + saved target | Partial | 3:1/1:1/10:1 where recorded, surplus protected, explicit transactional commit; recipe gaps and revision-diff automation missing. |
| B15 Resource/Inventory/Upgrade | Partial | shared ledger, unknown balance, remaining stage, pause/cancel, urgency, actual consumption atomically committed; manual allocation missing. |
| B15 Daily Energy/Farming | Partial | stored→regular 1:1, 20 energy/run, exact reported rewards, simulation/queue links; persistent energy, complete farm views and unlocks missing. |
| B15 Build/Quick Equip | Partial | loadout and build reference, full target expansion missing. |
| B15 investigation/weekly/shop | Partial | known-only notes, AP, reward tables; actual claim/weekly tracking, game totals not confirmed. |
| B16 Royal Hunter palette | Passed (opaque contrast only) | 120 tested color pairs, 5.37:1 dark and 5.75:1 light minimum; all-photo/interactive accessibility not tested. |
| B16 theme/navigation/UI | Partial | dark/light/system, existing 5 destinations + 18 modules, updated decorative panels; full redesign, dashboard widgets, responsive physical QA pending. |
| B17 asset/PWA | Partial | original draft icon with variants, SW VM/offline notice and precache; rights coverage, native installation, removable packs, visual modes pending. |
| B17 optimization metrics | Not Tested | separate portrait chunk, no >500kB warning; not LCP/INP/CLS/Lighthouse measured. |
| B17 local data/archive | Partial | ZIP integrity, legacy JSON, restore-as-new, reminder, persistent-storage request; recovery snapshots, replace/merge and cache-specific manager missing. |
| B17 optional sync/account | Missing | no server auth, RLS, conflict resolution, cloud backup or deletion; no paid infrastructure. |
| B18 unit + artifact checks | Passed (specified checks only) | final run in TEST_REPORT.md. |
| B18 native responsive/browser E2E | Blocked | Chromium executable missing, no physical HP/Pad 6/laptop tests. |
| B18 release | Blocked | see release checklist; no production merge, deploy, ads or domain. |

### Follow-up
B15 manual reservations and target/monster farming group implementation now present, with dedicated automated tests. Their statuses remain Partial because complete device/E2E and data acceptance is not demonstrated.

## Batch 18 continuation (2026-12-26)
See [checkpoint scope and remaining work](BATCH18_MEDIUM_CONTINUATION.md). Weekly challenge snapshots, local Quick Equip preview, standard gear build-to-target bridge and separate Season 1 reported baseline are implemented. Current catalogue count: 1,758 unverified reference entities; historical counts and tables above remain scoped to their original checkpoint. S1 replacement costs/rewards are incomplete, no live game synchronization, no automatic rewards, and native browser/device qualification remains pending. No deployment.

## Batch 22 — Pre-SEO gate delta
B16 Dashboard visibility/order/default restore now implemented for five existing widgets per profile. B17 visual modes and three local profile recovery checkpoints implemented (clone-only, manual, no replacement). B15 S1 Monster Challenge grades and five Journey prerequisites integrated with source provenance; other gameplay data gaps remain. B18 automated checks passed, native/device QA blocked. See [BATCH22_PRE_SEO.md](BATCH22_PRE_SEO.md) for the complete current gate and remaining work. No previous Partial status is promoted to full acceptance.

Batch 23 delta: B15 persistent observed Energy and manual AP claim tracking with period guards and backup persistence implemented. Daily/weekly claim estimates remain separate from real inventory. Other B15 partial requirements and all unqualified B14–18 gates remain. See BATCH23_ENERGY_AP_CLAIMS.md.

## Batch 24 original B14 closure audit
All nine calculator decision areas have executable implementation and automated tests; standard gear target recipe/season review, Visage feed XP helper and S1 gates added. Data completeness still Partial, no promotion of unknown/candidate to verified. Legacy and non-gear snapshots still need manual reconciliation. See [BATCH24_B14_FINALIZATION.md](BATCH24_B14_FINALIZATION.md).

## Batch 25 delta
B15 build-to-target now supports explicit Apex/Keepsake/Buddy/Visage progression in addition to standard gear, with linked-origin deduplication and archive/revision checks; no auto spend. B16 responsive progression form constraints added; physical QA pending. B17 one optional decorative content pack implemented, independent of required core and IndexedDB, with hash verification; remaining cache/asset/optional sync work and native install/performance not accepted. B18 specified automated regression passes, full original gates remain Partial/Blocked. See BATCH25_BUILD_OFFLINE_CLOSURE.md.

Batch 26 delta: B15 granular manual result/reward history implemented for five challenge families, independent of weekly snapshots; B16 bilingual editable history and mode filtering; exact seasonal reward rules and native UI still Partial. See BATCH26_WEEKLY_RUN_LOG.md.

Batch 27 delta: B14 exact non-gear recipe review now covers deterministic Apex, Keepsake and fixed Berry Buddy targets; legacy/auto Buddy/Visage/Engraving still manual. B15/B16 optional rank-aware farming and current/legacy weekly policies implemented from community evidence; data acceptance remains Partial. B18 specified automated checks passed, native QA Blocked. See BATCH27_DATA_RECONCILIATION.md.

## Version 1 freeze supersedes rolling feature-phase decisions
See V1_SCOPE_FREEZE.md for the current bounded acceptance boundary: local-first functionality frozen for B14–17, with data and optional extensions explicitly deferred. B18 specified automated gate passed, native acceptance blocked. This does not turn earlier Partial/Blocked data or publication checks into Passed. No new feature batch by default; SEO planning may begin on explicit owner direction without publishing.

V1 UI/UX clarification: B16 active, not frozen. All-module searchable picker, quick access, responsive layout refinements and mobile Event detail focus behavior added. Structural/automated verification passes; native/device accessibility and visual acceptance remain pending. See V1_UI_UX_REFINEMENT.md.

V1 UI/UX Pro Max: B16 measured responsive shell, semantic local scrolling and context-specific accessible names implemented; B18 specified automated checks passed (280). Native visual, keyboard/focus and device QA still Blocked; no full accessibility acceptance or scope expansion. See V1_UI_UX_PRO_MAX.md.

V1 direct Chromium QA: B16/B18 specified browser smoke acceptance passed (run #3, 104/104; four emulated viewport sizes). Includes actual route renders, overflow guard and measured shell padding, search dialogs/Escape focus, Wiki scroll region, isolated profile persistence and uncaught error checks. Full visual, physical device, screen reader, install/offline and release gates not implied. See V1_UI_UX_PRO_MAX.md.

Final V1 audit: B17/B18 bounded native PWA/backup/cache/update/performance and regression gates passed in CI #5 (11/11 native release, 104/104 general browser, 281 unit). B16 existing responsive acceptance retained. Data and rights/physical-device/hosted verification are still deferred/open as specified in V1_FINAL_RELEASE_AUDIT.md; not public-release clearance.
