# Batch 18 — 18-module audit (2026-12-26)

Scope: development checkpoint after Batch 17; module identifier follows Master Plan and src/modules.ts. “Partial” means a working foundation with at least one open acceptance requirement or insufficient end-to-end evidence. It does not mean 100% implemented. No module is given blanket Passed without native browser, source/data and integration acceptance.

| Module | Status | Observed implementation + representative automated evidence | Remaining acceptance |
|---|---|---|---|
| M01 Dashboard | Partial | DashboardScreen, dashboard model, resource shortcuts, agenda/farming brief, backup reminder; phase61, uiRender, backupArchive | widget order/visibility, device layout, current event verification |
| M02 Profile | Partial | local creation/switching, isolated data and restoration; storage, phase4, backupArchive | account/sync, explicit recovery/replace, browser flow |
| M03 Resource | Partial | shared ledger, unknown vs zero, catalog linking/setup, queue deficits; storage, phase73, batch15 | real browser transactions, full catalog/source coverage, manual allocation |
| M04 Inventory | Partial | same ledger, filters including Owned, resource identity, verified conversion transactions; resourceKinds, phase73, batch15 | manual stock allocation, full acquisition data, mobile UX |
| M05 Keepsake | Partial | collection and atlas, 16 entries, progression endpoints and engraving links; collectionCatalog, characterReference, batch14 | exact individual level costs, Dew conflict, all engraving effects, rights |
| M06 Weapon | Partial | 243 standard paths, 231 complete over recorded range, 48 historical Apex candidates, calculator ownership/season snapshot; referenceCatalog, wikiEngine, batch14 | 12 path gaps, S1 recipes/unlocks and live-game verification |
| M07 Visage & Buddy | Partial | 56 Superior Visage identities, 91 memberships, 24 set effects; 43 Buddies, tier 0–2 reference, separate progression/Visage tools; buddyReference, visageReference, wikiMedia, batch14 | tier effects missing, rare/epic, all progression charges, recommendation/asset rights |
| M08 Equipment | Partial | 245 armor pieces, skill comparison, set effects, Apex rules; referenceCatalog, wikiEngine, batch14 | candidate additional pieces, source conflict, S1, Quick Equip integration |
| M09 Build Planner | Partial | loadout planner and comparison, wiki build library; buildPlanning, fieldWorkflow | full build→target expansion, Quick Equip, verified recommendations |
| M10 Upgrade Planner | Partial | staged status, priority, queue allocation, remaining costs, explicit transactional real spend; phase4, batch14/15, backupArchive | manual allocations, automatic revision diffs, all recipes, browser flow |
| M11 Farming Planner | Partial | queue-linked goals, acquisition, energy simulation, existing manual goals; phase73, batch15 | full Monster/Target grouped views, exact difficulty gates/drop rates and persistent energy |
| M12 Daily & Weekly | Partial | 13 AP tasks, reward tables, daily/weekly caps, server boundaries, 7 modes × 5 D, Marathon and weekly reward reference; agenda, batch15 | weekly tickets/first clears/claims history and seasonal schedule verification |
| M13 Event & Notice | Partial | separate reference/notice and event interfaces and sources, dates when recorded; agenda, phase84 | live authoritative refresh, expired/upcoming correctness, device acceptance |
| M14 Shops | Partial | existing purchase plans, 17-entry Radiant exchange reference; agenda, batch15 | complete prices/currencies, actual exchange purchase and dynamic weekly constraints |
| M15 Database & Wiki | Partial | source-backed 1,739 public entries, 8,088 links, 10 structured reward/reset baselines; referenceCatalog, batch18Audit | all public entries formally unverified, missing data, rights and linked detail verification |
| M16 Map | Partial | location and personal map/list foundation, links where known; agenda/render tests | real calibrated map art/coordinates, zoom/markers/farming acceptance |
| M17 Analytics | Partial | recorded progress and resource history through profile models; agenda, dashboard/phase tests | deeper analytics and clear source coverage, UI/physical devices |
| M18 Settings | Partial | ID/EN, dark/light/system, wallpaper, local storage, ZIP restore as new, reminder; wallpaper, storage, backupArchive | physical install, visual quality modes, snapshots/replace/merge, optional sync/account deletion |

Automated tests cover specific logic, not all interactions, responsive rendering, accessibility or source accuracy. User's no-new-screenshot direction remains in force. Publication is blocked pending data/source and device QA.

## Follow-up after initial audit
M03/M04/M10 now share explicit virtual reservations, bounded by known stock and remaining costs, released on progress/status changes (see BATCH18_FOLLOWUP.md). M11 now adds target/monster grouping and public source fallback. Remaining data gaps, full integration, physical/native-browser QA and release blockers keep these module statuses Partial. Manual reservation is a minimum, with residual stock auto-allocated.

## Batch 18 continuation (2026-12-26)
See [checkpoint scope and remaining work](BATCH18_MEDIUM_CONTINUATION.md). Weekly challenge snapshots, local Quick Equip preview, standard gear build-to-target bridge and separate Season 1 reported baseline are implemented. Current catalogue count: 1,758 unverified reference entities; historical counts and tables above remain scoped to their original checkpoint. S1 replacement costs/rewards are incomplete, no live game synchronization, no automatic rewards, and native browser/device qualification remains pending. No deployment.

## Batch 22 delta
Dashboard widget controls and device visual-quality modes available; Settings provides validated local recovery checkpoints (restore as independent profile). Weekly reward panel distinguishes S1 Monster Challenge grades and S0; Monster Atlas includes separate Journey prerequisites. Existing 18 routes retained. Full user/device usability and game data completeness remain unverified. See BATCH22_PRE_SEO.md.

## Batches 25–26 delta
M03/M04/M10: Build upgrade bridge uses shared calculators for standard equipment plus named Apex/Keepsake/Buddy/Visage progression, preserving source-linked target/stock separation; full equipment compatibility and data acceptance partial. M12: manual weekly run observations for all five challenge families (Solo/Squad and Normal/Master split), independent of existing weekly snapshots, AP and claim counters; no verified full current-season reward history. M18: integrity-checked optional Wilderness wallpaper pack, core/profile isolation, no native install or cache/performance measurements. Other module evidence unchanged; all 18 full acceptance gates remain Partial. See BATCH25_BUILD_OFFLINE_CLOSURE and BATCH26_WEEKLY_RUN_LOG.
