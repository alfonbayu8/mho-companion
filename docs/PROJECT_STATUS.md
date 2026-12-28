# Project status and execution register

> **2026-12-29 current decision:** [V1 finalization and owner handoff](V1_FINALIZATION.md) supersedes historical open implementation queues below. V1 features are bounded and implemented; automated QA is checkpoint-specific, data maintenance continues, online Admin login is deferred, public release remains gated. Do not restart completed batches.
2026-12-24. Baseline feat/database-completion-batch13, implementation commit 861eef82d62736fb88e9e2d4d71507bcdf38525f; documentation commits follow. Source: REFERENCE_DATABASE.md latest sections, prior batch report. Not a fresh code audit.

## Recorded progress
- Foundation, 18-module scope, local-first PWA, Wiki/calculator flows, Event/Notice redesign and Cloudflare preview established; latest production deployment and real-device QA not verified.
- Batch 6–13: gear recipes/skills, Visage Atlas/grouping/sources, Character Atlas, Visage planner, Buddy Atlas, Monster/Material/Investigation reference integration.
- Batch 13 reported 1,704 catalogue entries, 8,029 relations, 839 materials, 557 sources; 69 monster identities, 851 drop rows, 773 distinct monster material names, 128 player material/rank observations; 821 notes (150 exact/671 candidate); 43 Buddy identities/129 tiers; 16 Character identities; 56 Superior Visage identities/91 memberships/12 sets/24 effects.
- Gear 231/243 standard paths complete in compared index, 245 armor pieces/49 sets with recorded-range recipes, 4,606 gear recipe stages, 2,240 skill rows; 48 Apex S0 variants. Not live-game completeness.
- Prior report: 211 tests passed (210 app + one temporary audit), typecheck/build/offline service worker passed. No new app tests performed during documentation consolidation.

## Open evidence register
- 12 absent-from-player-Forge candidate paths/52 stages; 26 additional armor candidates; threshold conflicts; Season 1 gear/ranks/availability and costs.
- Two Radiant small-monster drop lists unknown; three reported no-drop/no-carve cases not future guarantees. Investigation exact rewards/difficulty/slot coverage incomplete. Quest/shop/event data gaps.
- Character/Buddy progression and duplicate counts, Engraving per-character costs, Character Dew conflict. Visage Rare/Epic identities/effects/photos, Main/Sub recommendations, seasonal acquisition, Album rank gates, refund rounding/charges. Buddy portraits and public asset rights review.
- No additional data collection requested from owner; research independently, retain unknowns and do not block unrelated implementation.

## Execution queue (proposed sequence from conversation; verify before coding)
- [ ] B14: integrate and audit all calculators (Weapon, Armor, Apex, Character, Buddy, Engraving, Visage, Replenish); initial/current/target, unknown vs zero, shared Wiki/catalog sources, material/Zenny tests, target handoff.
- [ ] B15: Inventory, Target and Farming Planner end-to-end; stock, deficits, sources, explicit transactions, build/loadout, Investigation completion, task/reset/shop links. Detailed concept pending owner discussion.
- [ ] B16: UI/UX redesign across all routes, review mobile/tablet/desktop and preserve approved flows.
- [ ] B17: images, provenance, performance, PWA/offline/cache, backup/restore, migration, optional sync security/fallback.
- [ ] B18: full 18-module acceptance audit against FEATURES.md, QA_CHECKLIST.md and ROADMAP.md; map, analytics, profile isolation, settings, bilingual UI, regression and real-device QA. Fix critical issues.
- [ ] B19: SEO, ad placement, privacy/asset rights, monetization readiness; no ad activation without approval.
- [ ] B20: deployment/release gate, stable main integration, rollback, documentation, owner approval for public release. Domain optional later.
- [ ] Cross-cutting: reconcile stale docs, preserve original 18-module scope, track every requirement with status/evidence, revalidate patch-sensitive facts; no false completion.

After each batch record commit, files, tests, limitations, next action. Check actual repository state first; do not assume main is current. Historical ROADMAP dates are planning baseline, not evidence of completion.

## Batch 14 concept gate — 2026-12-24
All nine calculator concepts approved in docs/BATCH14_CALCULATOR_DECISIONS.md. Implementation/testing pending. Includes exact level/ascension endpoints, named engraving ranks, Buddy tier exclusion, separate Visage Album reference, integrated Replenish instead of standalone calculator, season-aware gear, and optional saved targets. Next concept review: Batch 15 Inventory Manager, then Target/Upgrade and Farming Planner; implementation remains ordered Batch 14 before Batch 15.

## Batch 15 concept gate — 2026-12-24
All eight concepts approved in docs/BATCH15_PLANNER_DECISIONS.md; implementation/testing pending. Read before Batch 15 implementation. Includes aggregated Resource Manager, priority allocation, daily energy planner (owner-confirmed 20 energy/run), build targets, Investigation Notes total coverage audit and end-to-end integration. Next concept review Batch 16 UI/UX; implementation order remains Batch 14 then 15 then 16.

### Planning update — 2026-12-24
Batch 16: all 10 design concepts approved in BATCH16_DESIGN_DECISIONS.md; implementation and acceptance testing pending. Royal Hunter mood supersedes older palette. Batch17 concept review next; Batch14–16 implementation remains queued.

### Batch 17 planning update
All 7 optimization concepts approved in BATCH17_OPTIMIZATION_DECISIONS.md; implementation/testing pending. ZIP backup, original app logo, optional account and cross-device sync approved; infrastructure feasibility pending. Next Batch18 QA concepts.

Batch 18: owner approved 18.1/18.2 and directed unified autonomous execution of all QA topics after B14–17, with consolidated report instead of further granular concept approvals. See BATCH18_QA_DECISIONS.md. Next planning Batch19.

## Database scope discussion complete
All 14 scope topics concluded with owner approval; see `docs/DATABASE_SCOPE_DECISIONS.md` and `docs/data/` for structured rewards and reset baselines. Recover Keepsake/Buddy costs and independently verify unresolved data during Batch14–18 as applicable. Discussion completion is not database or implementation completion. Resume Batch14 after usage reset; follow approved B14–18 decisions and autonomous QA. B19–20 discussion deferred until B18 near completion. No coding/deployment in this documentation session.

## Batch 14 implementation checkpoint — 2026-12-26
Development branch feat/calculator-integration-batch14, see BATCH14_IMPLEMENTATION.md. Working exact progression, season-aware calculators, named engraving tracks, separated Visage modes, safe Replenish simulation and target metadata/priority. 218 tests, typecheck/build/SW smoke passed. Unverified values and specific dependency conflicts remain explicit; B14 is implemented to the recorded scope, not fully game-verified. Next: Batch 15, integrate player-confirmed activity/hunt reward JSON into runtime and complete remaining planner flows. No production release.

## Batch 15 checkpoint
Implemented reward references, profile/AP checklist, energy simulation, staged transactional targets, confirmed queue Replenish, known-objective progress, and acquisition-source linkage. See [Batch 15 implementation](BATCH15_IMPLEMENTATION.md) for exact scope and outstanding work. Typecheck, 225 tests, production build and SW VM passed; no browser/device QA or production deployment.

## Batch 16 partial checkpoint
Royal Hunter dark/light tokens, System theme, decorative overlay corrections and new planner panel styling implemented. 120 contrast pairs passed (minimums 5.37:1 dark, 5.75:1 light). Browser executable unavailable; actual responsive visual QA and complete page redesign remain pending. See [Batch 16 implementation](BATCH16_IMPLEMENTATION.md).

## Batch 17 partial checkpoint
Versioned ZIP backup/restore as new profiles, optional catalog, configurable in-app reminder, original draft app icon/manifest variants, portrait chunk separation and browser-reported offline notice. Standard ZIP interoperability and release/SW/palette checks passed. See [Batch 17 implementation](BATCH17_IMPLEMENTATION.md). Performance metrics, full asset audit, browser installation and optional account/sync not implemented or validated.

## Batch 18 QA checkpoint — 2026-12-26
Fresh runtime audit: public-reference-2026-12-26.15 has 1,739 entries, 8,088 relations and 558 sources; all public catalog entries unverified. 233/233 tests across 44 files, TS, production artifact, SW VM, ZIP interop, and opaque contrast passed. Audit documentation: REQUIREMENTS_MATRIX.md, MODULE_AUDIT.md, TEST_REPORT.md, BUG_TRACKER.md, KNOWN_LIMITATIONS.md, RELEASE_CHECKLIST.md. All 18 modules have partial acceptance (working foundations, uncompleted requirements and native QA). Actual browser/device/performance tests blocked by missing executable. No deployment; do not proceed to monetization/release until blockers are addressed or explicitly deferred by owner.

## Batch 18 follow-up
Manual virtual resource reservations integrated across shared queue; farming target/monster grouping and public source fallback implemented. See [Batch 18 follow-up](BATCH18_FOLLOWUP.md). Remaining data, Quick Equip/build-to-target, weekly ticket/claims and native QA still open. No deployment.

## Batch 18 continuation (2026-12-26)
See [checkpoint scope and remaining work](BATCH18_MEDIUM_CONTINUATION.md). Weekly challenge snapshots, local Quick Equip preview, standard gear build-to-target bridge and separate Season 1 reported baseline are implemented. Current catalogue count: 1,758 unverified reference entities; historical counts and tables above remain scoped to their original checkpoint. S1 replacement costs/rewards are incomplete, no live game synchronization, no automatic rewards, and native browser/device qualification remains pending. No deployment.

## Batch 19 — 2026-12-27
See [Season 1 high-priority data checkpoint](BATCH19_SEASON1_PRIORITY.md). New community-reported, season-scoped gear/material/monster, activity/Shop and Keepsake/Buddy records; unknown quantities remain unknown. Historical S0 remains unchanged. Database completeness and native device QA not claimed, no deployment.

## Batch 20 — 2026-12-27
[Season 1 material recipe audit](BATCH20_SEASON1_RECIPES.md): 29 weapons and 35 pieces have four documented material stages; eight Apex series have R14–17 crystal amounts. Community-reported data, Zenny unknown, no claim of full or live-game verified database. Separate S1 Apex Normal reward/unlock reference added. No deployment.

## Batch 21 — 2026-12-28
[Season 1 Apex Awakening audit](BATCH21_APEX_AWAKENING.md): corrected reported unlocking to 0/2/4/5 slots at R14/15/16/17. Scorching Crystallite cost 18 per awakening, 8 masteries/16 weapon effects/17 hunter-specific identity leads and stage 6 reward reference. Exact S1 Tempering cost and Zenny remain unknown. No deployment.

## Batch 22 — 2026-12-28
[Pre-SEO functional closure checkpoint](BATCH22_PRE_SEO.md): profile-specific ordered Dashboard widgets, three visual quality modes, three local recovery checkpoints (clone-only), reported S1 Monster Challenge grades and five Investigative Journey unlock prerequisites. Reference 1,950 entities, 8,939 relations, 615 sources. Original pre-SEO B14–18 gate still partial/blocked; SEO and deployment untouched.

## Batch 23 — 2026-12-28
[Persistent energy and AP claim tracking](BATCH23_ENERGY_AP_CLAIMS.md): per-profile last-observed energy snapshot and manual daily/weekly AP reward claim flags (reset-safe, backup/restore preserved). Original B15 workflow advances; full pre-SEO gate still partial/blocked. No SEO, ads or deployment.

## Batch 24 — 2026-12-28
[Original Batch 14 calculator closure audit](BATCH24_B14_FINALIZATION.md): automatic standard gear recipe/season review without mutation, explicit S1 unknown Zenny, regular rarity gate reference, Visage feed XP estimator and Yumia Dragon core material. All nine original calculator areas have implementation evidence; data and native acceptance gaps remain. Do not claim complete game database. No SEO or deploy.

## Batch 25 — 2026-12-28
[Build progression and offline closure](BATCH25_BUILD_OFFLINE_CLOSURE.md): expanded B15 build-to-target to Keepsake, Buddy, Visage and named Apex; explicit endpoints, origin/duplicate guards and clone restore. B16 responsive form refinements; B17 optional integrity-checked Wilderness wallpaper cache isolated from core/profile data. B18 automated regression: 266/266 across 54 files; local production build, SW VM, release artifact and palette checks pass. Original B14–18 overall remain partial, native device, data, optional cloud and rights/performance gates open. No SEO, monetization or deployment.

## Batch 26 — 2026-12-28
[Weekly challenge run observations](BATCH26_WEEKLY_RUN_LOG.md): per-profile granular manual outcomes/ticket/reward observations, history, corrections and backup compatibility for the five weekly challenge families. No automatic inventory, summary or game changes. Native browser binary still absent. Original pre-SEO B14–18 remain partial, no SEO/monetization/deployment.

## Batch 27 — 2026-12-28
[Data reconciliation](BATCH27_DATA_RECONCILIATION.md): candidate ecological rank/difficulty gates and Expedition/Free Hunt unlocks; opt-in farming rank filter; deterministic Apex/Keepsake/fixed Berry Buddy saved recipe review; historical/current weekly challenge policy separation. All 272 tests pass. Original B14–18 acceptance remains partial or blocked, native pending. No SEO, ads or deployment.

## Version 1 feature freeze — 2026-12-28
[V1 scope and acceptance](V1_SCOPE_FREEZE.md): first-version core functionality frozen after owner requested an end to indefinite feature batches. 18 modules, 273/273 automated tests, production/SW/artifact/palette checks passed. Production excludes uncleared embedded game portrait payloads; saved non-deterministic Wiki recipes have manual review. Remaining data gaps are maintenance, not feature expansion. Native/device/rights/performance and owner publication acceptance remain open. Next phase may prepare SEO only on owner request; never infer release approval.

## V1 UI/UX refinement — 2026-12-28
[Refinement checkpoint](V1_UI_UX_REFINEMENT.md): user reopened UI/UX acceptance. All-module picker, quick dashboard actions, compact phone hero and responsive widget hierarchy, resource-first browsing, mobile Event detail focus return and shared ergonomics implemented. 275 tests passed. No native visual acceptance or deployment. Database scope unchanged.

## V1 UI/UX Pro Max — 2026-12-28
[Targeted UX checkpoint](V1_UI_UX_PRO_MAX.md): upstream skill search informed measured shell insets, reusable semantic table scrolling, safe modal focus fallback, IME-safe search and contextual accessibility labels. 280 automated tests pass; build/SW/artifact/palette guards pass. UI implementation checkpoint saved, rendered interaction acceptance remains open; no feature expansion, data mutation, SEO, ads or deployment.

## V1 direct browser QA — 2026-12-28
GitHub Actions resolves local browser execution blocker for specified scenarios. Run #2 96/104 (8 dialog-related failures), fixed Escape handling, run #3 104/104 real Chromium across four emulated viewports, 281 Vitest pass. Scope-specific browser QA accepted; physical-device, full interaction/accessibility and publication gates remain distinct. No deployment.

## Final V1 release audit — 2026-12-28
[Final audit](V1_FINAL_RELEASE_AUDIT.md) completed for bounded technical scope at bdaa3aabe42bb0c54690526ce36a80a54e677238: CI run #5 281 unit, 104 responsive Chromium, 11 native release scenarios all pass. Runtime audit zero reported vulnerabilities; core 3.12 MiB. No additional feature batches needed. Public release still blocked by physical-device/assistive technology, hosted verification, rights and owner acceptance. No SEO/ads/deploy/merge.

## V1 SEO prelaunch — 2026-12-28
See V1_SEO_PRELAUNCH.md. Eight static guides, 11 index-eligible paths in synthetic approved build; explicit publication/index flags, noindex player and staging, canonical/social/sitemap checks. No SEO deployment/indexing activation, ads or domain purchase. Technical SEO preparation complete; actual search verification and rights/publication gates remain.

## Audience-first ad-free launch preparation — 2026-12-28
Owner postpones monetization until real traffic. See V1_ADFREE_LAUNCH.md: 8 English equivalents alongside ID, localized public calculators/checklist, 22 SEO paths in approved fixture, optional Search Console verification, no ad/analytics integration. Official EULA checked; rights clearance/physical test/hosting and owner publication approval still required. Do not deploy without authorization.

## V1 Season 1 equipment maintenance — 2026-12-28
[V1 seasonal reset checkpoint](V1_SEASONAL_EQUIPMENT_RESET.md): player-reported and community-corroborated S1 R15–17 → R14 reset, Zenny rates unknown. Read-only gross cost split and reset previews for standard/Apex calculator and build drafts, conditional collection/build warning and explicit S1 saved upgrade targets. No local record reset or refund credit, no future-season assumption. Remaining evidence and publication gates unchanged.
Local final checks: 286/286 unit tests, production build, SW VM, release artifact and unchanged portal tests passed; native browser/physical acceptance for new UI not yet verified.

## V1 release candidate 1 — 2026-12-28
[V1 RC acceptance record](V1_RELEASE_CANDIDATE.md): 28 newly sourced monster/material records; Atlas 76 identities, 879 drops, 797 material names; previous player observations unchanged. Candidate local 287/287 tests and all build/SW/artifact/visual/portal checks pass. Full browser QA enabled for current branch with 2 additional scenarios per viewport; actual candidate CI pending. Exact S1 remaining data not invented; external rights/physical/host/owner gates remain. No deployment or ads.
RC1 CI follow-up: portal succeeded; browser 108/112, release 11/11, runtime audit zero reported vulnerabilities. Corrected Wiki select accessible name after four Season selector timeouts; full CI retest required.
Corrected RC1 code 5ccca164ecd4d2171ce83374d2d628e98bfd5072: both CI workflows success (52301112103 and 52301112097); 287 unit, 112 browser, 11 release, 88 bilingual renders, 40 tool and 8 switch checks passed, zero reported runtime vulnerabilities. Bounded V1 technical QA accepted; public release approval and external evidence gates still separate. See V1_RELEASE_CANDIDATE.md.

RC1 maintenance: added 15 S1 talent reference records, bilingual effects, 3 stage pairings and clarified Stage 1/2 progress in existing Tasks reference. 289/289 local tests, build, SW, artifact, palette, portal pass. Native browser retest pending for this code; no public release. Core V1 freeze unchanged; unknown S1 reward/refund amounts and external permission/device/hosting gates remain.
Maintenance code 7d92672c41b9297456fd86b7d761527f1017d18d: Browser QA 52302598935 success (116/116, 11/11 release, 0 vulnerabilities); portal 52302599036 success (88 render, 40 tool, 8 language switches). RC1 automated qualification retained.

RC1 owner maintenance: read-only bundled catalogue download, Studio JSON import shortcut and Indonesian step-by-step guide. 290 unit tests and local Companion/Studio build and ZIP checks pass. Browser handoff QA added; pending CI. Local edits not global changes, separate V1 publication gates retained.
Owner catalogue handoff CI accepted: e7687c701dd2db8b76439925c71dfd4a66f7399d; browser 116/116 + complete 1,973-entry Studio handoff roundtrip, release 11/11, portal success. No public publication or permission override.

## Owner Admin Panel checkpoint — 2026-12-28
Owner requested no-code maintenance first. Implemented separate, disabled-by-default hosted admin, server-verified Access identity, bounded single-sheet XLSX import, five draft snapshots, release preview/history, fixed GitHub catalogue slot and optimistic-lock publication/rollback. No production change; release branch, Access policy, credential, asset/source permission and live integration remain unconfigured. See [V1_ADMIN_PANEL.md](V1_ADMIN_PANEL.md). The public reference falls back to the bundled dataset; code-bound formulas remain outside catalogue editing. Local QA: 295/295 unit tests (63 files), typecheck, Companion and Admin builds, SW VM, 67 release artifact/HTTP files, 120 palette pairs, portal build/test all pass. Extended browser CI to verify XLSX import, draft restore and local publication lock; CI pending. No deployments, ads, costs, or invented records.

## V1 calendar and owner-data maintenance (2026-12-28)
[Checkpoint](V1_EVENT_MAINTENANCE.md): owner deferred admin login testing. Prior Admin CI passed (f39ac05, Browser 52319173785 and Portal 52319173542). Added eight S1 event references, candidate UTC/date boundaries and reward maxima; no inferred server timezone, exact S1 reset refund, Marathon VI quantities or higher Apex costs. Closed calendar integration defect: complete event candidates are in Studio reference export, reviewed release schedules overlay matching public event IDs, dashboard consumes the release and explicit local event selection respects local IDs. Uncertain rows remain candidates outside mandatory release baseline. Full rights/verification gate unchanged. 297/297 unit tests and production build pass; extended native browser roundtrip pending. No public deployment, admin login activation, new cost, ads or release authorization.

### Season Tempering claim milestone follow-up
Source https://mhobuilds.com/unlocks/ (2026-12-28): community cumulative claim thresholds for advancing to Stage 2–6: 4/8/13/18/23; Stage 2–4 explicitly marked expected by source. Stage 6 stars 1–5: 27/31/35/39/42 total claims and 50 reported tasks. Added bilingual read-only target view beside existing stage rewards; exact individual quest requirements and live availability still unknown, no automated progress or reward changes. 298/298 local tests, typecheck/build, SW VM, release artifact/HTTP, contrast and portal checks pass. New branch CI pending. No deployment or activation.

### Calendar performance regression and correction
10e1420 Browser QA run 52320885530: 116/116 general Chromium scenarios, actual calendar Studio note edit/reimport and public isolation passed; 1,983-entry roundtrip, XLSX and draft restore passed; 0 runtime vulnerabilities. Native release performance case timed out under throttled network (other browser test step passed). Portal 52320885398 succeeded. Do not mark this intermediate commit accepted. Removed eager import of full referenceCatalog from CalendarEvents used by Dashboard; lazy-load only approved publication slot independently, validate before use and render bilingual default immediately. Inspected build static imports: Dashboard → CalendarEvents → small eventBulletin; no eager referenceCatalog/monster-data/equipment-data on this dependency edge. 298/298 local tests, typecheck/build, SW VM, 70 artifact/HTTP files, contrast checks passed. New CI required for measured mobile acceptance; no threshold relaxation. No live hosting/credentials/deployment.
