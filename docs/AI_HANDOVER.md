# AI handover — start here for MHO Companion

> **2026-12-29 current decision:** [V1 finalization and owner handoff](V1_FINALIZATION.md) supersedes historical open implementation queues below. V1 features are bounded and implemented; automated QA is checkpoint-specific, data maintenance continues, online Admin login is deferred, public release remains gated. Do not restart completed batches.
2026-12-24. Applies to any new conversation or development session.

1. Read PROJECT_RULES.md, MASTER_PLAN.md current addendum, PROJECT_STATUS.md, GAME_MECHANICS.md, DESIGN_GUIDELINES.md. Then read FEATURES.md, ROADMAP.md, ARCHITECTURE.md, DATABASE_SCHEMA.md, QA_CHECKLIST.md, REFERENCE_DATABASE.md latest batches, WIKI_CALCULATORS.md and docs/design/UI_UX.md as relevant. Inspect actual source and branch head.
2. Repository alfonbayu8/mho-companion. Latest known implementation branch feat/database-completion-batch13; baseline commit 861eef82d62736fb88e9e2d4d71507bcdf38525f. Documentation commits follow; verify latest head. Never assume main is current.
3. Owner wants autonomous execution, no repeated concept discussions, no further game-data collection by owner, no fabricated data. Preserve accepted decisions. New concepts requiring owner decision must be clearly marked pending and recorded when approved.
4. Start with first unfinished approved task; compare implementation and tests to acceptance criteria before changing code. Keep a traceable checklist for every module and cross-cutting requirement; no silent scope reduction.
5. Unknown facts stay null/unknown, not zero. Distinguish player-confirmed, official, community and conflicting evidence; do not overwrite local player data. Preserve source/patch metadata.
6. Implement in small verifiable batches; run relevant tests, typecheck/build and applicable integration tests; commit and update status/checklist. Report exact gaps, unperformed tests and decisions. Do not claim background work or completion without evidence.
7. Do not deploy production, activate ads, incur cost or publish unlicensed assets without approval. Maintain rollback and local-first functionality.
8. On instruction “Lanjutkan MHO Companion”, recover context from repository and proceed with approved unfinished work. If access fails, report the blocker rather than asking owner to repeat concepts. Proposed B14–20 queue is in PROJECT_STATUS.md; pending concepts are not approval to invent behavior.

### Approved decision documents
Read BATCH14_CALCULATOR_DECISIONS.md (9/9), BATCH15_PLANNER_DECISIONS.md (8/8), BATCH16_DESIGN_DECISIONS.md (10/10) before implementation. These approved decisions supersede conflicting older concepts; do not confuse concept approval with implemented code. Next concept review Batch17; execute queued implementation in batch order when owner resumes coding.

Read BATCH17_OPTIMIZATION_DECISIONS.md (7/7 approved) before Batch17 implementation. Next planning topic Batch18 QA; do not confuse approvals with implementation.

Batch18 owner directive: execute all QA topics as one autonomous work package after B14–17, fix/retest and provide consolidated report; no granular QA concept approval rounds. Read BATCH18_QA_DECISIONS.md. Next planning Batch19.

## Latest resume checkpoint
Database scope discussion complete (14 topics); read `docs/DATABASE_SCOPE_DECISIONS.md` and `docs/data/` alongside approved Batch14–18 decision documents before implementation. Recover deferred historical Keepsake/Buddy costs, reconcile naming and season-specific evidence, and verify unknowns independently. Resume first unfinished Batch14 implementation after owner requests continuation; do not repeat approved discussions or request more screenshots. Batch19–20 planning deferred until Batch18 near completion.

## 2026-12-26 resume checkpoint
Branch feat/calculator-integration-batch14 carries the next implementation checkpoint. Read BATCH14_IMPLEMENTATION.md for actual changes, evidence and remaining gaps. 218 automated tests passed, build and service worker VM smoke passed; no physical device QA. Next Batch 15 planner and runtime reward integration. Verify branch head and any later checkpoint before continuing. No deployment or ad activation.

## Batch 15 checkpoint
Continue from feat/planner-integration-batch15 after the Batch 14 branch. See BATCH15_IMPLEMENTATION.md. Planner/reward/notes foundations are implemented; do not treat incomplete data or unimplemented weekly claim histories, allocation, Quick Equip, or farm views as complete. 225 tests pass; native browser QA pending.

## Batch 16 theme checkpoint
Continue on feat/royal-hunter-batch16. Existing images and layout remain; theme and contrast foundations implemented. Do not claim full visual redesign or browser QA. See BATCH16_IMPLEMENTATION.md.

## Batch 17 checkpoint
Continue on feat/local-backup-pwa-batch17. ZIP archive is store-only (legacy JSON supported); backup includes game profiles with catalog opt-in; restore is as new, not replace/merge. Icon draft pending review. See BATCH17_IMPLEMENTATION.md. Native browser unavailable, no deployment. Batch 18 evidence audit follows; release remains blocked.

## Batch 18 checkpoint
Branch feat/qa-audit-batch18. Read MODULE_AUDIT.md, REQUIREMENTS_MATRIX.md, TEST_REPORT.md, BUG_TRACKER.md, KNOWN_LIMITATIONS.md and RELEASE_CHECKLIST.md. Runtime counts updated; 233 tests pass. This is an incomplete acceptance audit with browser/device blocker, not permission to release. Continue real outstanding B14–17 requirements, keep unknowns, and retest. Never repeat already saved work or request additional player data.

## Batch 18 follow-up checkpoint
Branch feat/qa-allocation-farming-followup. Manual reservation and grouped farming gaps closed at logic level; read BATCH18_FOLLOWUP.md; native UI/QA pending. Preserve reservation semantics: manual minimum first, residual automatic, no deduction; backup remaps IDs. Continue actual remaining requirements, not prior batches from scratch.

## Batch 18 continuation (2026-12-26)
See [checkpoint scope and remaining work](BATCH18_MEDIUM_CONTINUATION.md). Weekly challenge snapshots, local Quick Equip preview, standard gear build-to-target bridge and separate Season 1 reported baseline are implemented. Current catalogue count: 1,758 unverified reference entities; historical counts and tables above remain scoped to their original checkpoint. S1 replacement costs/rewards are incomplete, no live game synchronization, no automatic rewards, and native browser/device qualification remains pending. No deployment.

## Batch 19 — 2026-12-27
Read [BATCH19_SEASON1_PRIORITY.md](BATCH19_SEASON1_PRIORITY.md) first. Branch feat/season1-priority-data-batch19 continues ac8e6584b3cb6f635219a7095ebe7edd2c6f871c. S1 reference additions are in src/season1Reference.ts and integrated into calculators/catalogue; use source URLs and keep unknown numeric fields null. Do not repeat completed collection or replace player observations with community totals. No deployment.

## Batch 20 — 2026-12-27
Read [BATCH20_SEASON1_RECIPES.md](BATCH20_SEASON1_RECIPES.md). Continue feat/season1-recipe-audit-batch20; base 55a8d63942ccbfc57af330e9f8dd41bdfc2ca148. Source-backed numeric material recipes in src/season1RecipeData.ts and src/season1Reference.ts. Do not repeat already reviewed 29 weapon, 35 armor or 8 Apex series tabs unless patch changes; pursue Zenny, Awakening/Tempering and unresolved rewards/drops next. Unknown ≠ zero. No deployment.

## Batch 21 — 2026-12-28
Read [BATCH21_APEX_AWAKENING.md](BATCH21_APEX_AWAKENING.md). Continue feat/season1-apex-awakening-batch21 from Batch 20. S1 slots 0/2/4/5, distinct rank/Season Tempering gates, Scorching Crystallite costs and effects now in src/season1ApexReference.ts and calculator. Do not reapply S0 costs or infer exact S1 Tempering quantities. Preserve historical S0 and candidate indicators. No deployment.

## Batch 22 — 2026-12-28
Read [BATCH22_PRE_SEO.md](BATCH22_PRE_SEO.md) first. Continue feat/pre-seo-functional-audit-batch22 from 8846959ab64da24eba34f0d6d54577df7ec8984b. Dashboard widget layout stored on profile, visual quality on device preferences, explicit recovery rows in Dexie v7. Season 1 grades/unlocks in src/season1Challenges.ts, not historical tables. Do not redo these tasks, add screenshots, start SEO/monetization or deploy. Gate remaining listed in checkpoint.

## Batch 23 — 2026-12-28
Read [BATCH23_ENERGY_AP_CLAIMS.md](BATCH23_ENERGY_AP_CLAIMS.md). Continue feat/pre-seo-energy-claims-batch23 from Batch 22 ac7d17e029efccac5eab2b34a3f9137a665c3a89. Energy snapshot and AP claims now in Activity; do not duplicate, infer regeneration or create currency entries from simulations. Native QA, data, rights and advanced offline/sync gates still pending. No SEO or deployment.

## Batch 24 — 2026-12-28
Continue feat/batch14-finalization-batch24 from 26be19aeacf21f0b7c4db6eb629862587d1cc938. Read [BATCH24_B14_FINALIZATION.md](BATCH24_B14_FINALIZATION.md). Original B14 closure matrix and residual evidence gaps there. Saved gear refs support read-only version/cost review; do not auto replace targets or infer missing S1 Zenny/Tempering. Existing B15–23 work retained; no deployment.

## Batch 25 — 2026-12-28
Continue feat/pre-seo-build-offline-batch25 from 4856fc4e2da2ac62bc494521368442bd0d6ace5e. Read [BATCH25_BUILD_OFFLINE_CLOSURE.md](BATCH25_BUILD_OFFLINE_CLOSURE.md). Build progression identity and drafts in src/buildProgression*, UI in BuildProgressionBridge; optional wallpaper manifest/cache in scripts/generate-sw.mjs and src/offlinePack.ts. Do not redo or claim full acceptance. Next: unresolved non-gear recipe review, weekly granular reward history, verified build compatibility and data, native device QA, rights/performance and optional sync security; no SEO/monetization/deployment.

## Batch 26 — 2026-12-28
Continue feat/pre-seo-weekly-runs-batch26 from ef9d624c1296a1b98f65f74932e322fa45b28e1f. Read [BATCH26_WEEKLY_RUN_LOG.md](BATCH26_WEEKLY_RUN_LOG.md). Run observations are separate from ticket/AP/claim summaries, not an auto ledger. Do not repeat these changes; next unresolved high-priority data evidence and non-gear recipe reconciliation, then full build compatibility/real-device QA and safe optional sync feasibility. Do not start SEO, monetization or deploy.

## Batch 27 resume
Branch feat/pre-seo-data-reconciliation-batch27; see BATCH27_DATA_RECONCILIATION.md. 272 tests across 56 files; production build, SW VM, local release/contrast checks pass. Candidate rank/progression gates and Bounty/Apex policy reconciliation, deterministic non-gear recipe review integrated. Next: missing S1 monster drops/recipes (do not repeat Dodogama, Lavasioth, Zinogre existing rows), exact Apex Zenny/Tempering, remaining non-deterministic review, native QA if executable available. Preserve unknowns, historical S0 and user-confirmed data. No SEO/monetization/deploy.

## V1 feature freeze — current authoritative next step
Read V1_SCOPE_FREEZE.md. Branch feat/v1-pre-seo-freeze, based on Batch 27. Owner requested ending the indefinite feature phase; stop opening more development batches solely to chase every changing game fact, optional feature or unverifiable value. Scope is 18 local-first modules (not a complete/live game database), automated gate 273/273. SEO preparation is the next phase only on explicit request; no publication until native/device, rights, performance and owner release gates pass. Existing portrait source files are retained historically; default build excludes their payload. Preserve data and unknowns; don't add ads, deploy, main merge or request screenshots.

## UI/UX refinement — latest direction
Continue feat/v1-ui-ux-refinement, based on ebd8614f17515fe861c1b40c5fad819576c89c2d. User explicitly reopened UI/UX; read V1_UI_UX_REFINEMENT.md. 275 automated tests pass. UI not frozen or finally accepted. Next prioritize true rendered local/browser/device QA and concrete fixes; keep data scope frozen, no SEO/monetization/deployment until directed. Do not repeat module picker/dashboard shortcuts/resource layout/event focus work.

## V1 UI/UX Pro Max — latest resume
Continue feat/v1-ui-ux-pro-max, based on 441c1b04600c53fc61e5238e870b4825709062f9. Read V1_UI_UX_PRO_MAX.md; targeted upstream UX and React search actually used, no new dependency. 280/280 tests; build/SW/artifact/palette successful. Do not repeat measured shell, shared ScrollTable, modal fallback, IME guard, study labels or prior UI changes. Remaining UI milestone is rendered browser/device acceptance and demonstrated defects, not more speculative feature batches. Preserve all data and unknowns. No SEO, monetization, deployment, main merge or screenshot request.

Direct browser QA: GitHub Actions browser-qa.yml on feat/v1-ui-ux-pro-max is the supported workaround for missing local Chromium. See run #2 and follow-up in V1_UI_UX_PRO_MAX.md. Fix explicit IME-aware Escape in LocalModal verified by unit/build; wait for corrected browser run and examine artifacts before acceptance. No deployment.

Direct QA verified: run #3 52239145790, source 4e4b37bf88cacce061d2142c11d1bb6c76e8fb71, 104/104 actual Chromium and 281/281 unit tests. Escape bug closed, no need to repeat browser smoke without code changes. Artifacts from GitHub Actions contain 12 captures and results; emulated sizes, not physical devices. Remaining visual acceptance includes decoded artwork and other untested interactions; no general feature expansion or deployment.

## Final V1 release audit — latest resume checkpoint
Branch feat/v1-ui-ux-pro-max, tested code bdaa3aabe42bb0c54690526ce36a80a54e677238. CI #5 52241021149 success, 281 unit + 104 general browser + 11 release browser checks pass. Read V1_FINAL_RELEASE_AUDIT.md for evidence and remaining public release gates. Do not reopen completed feature batches or repeat native QA unless changed. V1 technical audit complete. Next only on explicit direction: SEO/privacy/monetization preparation without publishing, or outstanding publication gate checks. No deploy, merge, ads, invented data or screenshot requests.

## V1 SEO prelaunch — latest resume
Continue feat/v1-seo-prelaunch from V1 scope checkpoint 556a94429c12829fec738969c22a8f946816cacd. Read V1_SEO_PRELAUNCH.md, WEB_MONETIZATION.md and CLOUDFLARE_DEPLOYMENT.md. Do not reopen technical batches. SEO preparation only: no real indexing, deployment, analytics or ads. Public rights/physical/hosting acceptance and owner publication decision remain. Monetization preparation may follow on direction.

## Audience-first ad-free launch — current resume
Continue feat/v1-adfree-launch-prep from d3705fc4ca95fafbeebb4876107781a84499fe8e. Read V1_ADFREE_LAUNCH.md and V1_PERMISSION_INQUIRY.md. Monetization frozen until real audience; no new ad work. Bilingual static portal and Search Console preparation implemented; preserve private local player origin and noindex by default. Focus next on rights, physical device acceptance, and authorized hosting. Do not duplicate feature batches, invent game data, deploy, or purchase a domain without owner direction.

## Season 1 equipment reset maintenance — 2026-12-28
Continue feat/v1-adfree-launch-prep from 30d2e697f470cdbd8a83a5c29e1c104464d432ed. Read V1_SEASONAL_EQUIPMENT_RESET.md and docs/data/season1-baseline.json. S1 R15–17 read-only reset preview and split gross seasonal costs integrated in calculators and build drafts; collection and saved-target warnings implemented. Exact compensation null; do not reuse S0→S1 refund or change local records automatically. Maintain existing V1 release and no-ads gates.

## Release candidate 1 — 2026-12-28
Continue feat/v1-adfree-launch-prep from 584c2c1501213028b3fd7dd02842bba66f513df9. Read V1_RELEASE_CANDIDATE.md for current technical acceptance, sources, external blockers and rollback. Candidate CI includes full native browser and bilingual portal QA; inspect actual workflow results for the candidate commit. No public release, no ads, no new feature batch.
Corrected RC1 accepted for automated technical scope: code 5ccca164ecd4d2171ce83374d2d628e98bfd5072, CI 52301112103 and 52301112097 both success. Do not repeat unchanged technical QA. Continue only factual maintenance or external publication gates; no deployment without explicit authorization.

RC1 Season Tempering maintenance: continue from the head of feat/v1-adfree-launch-prep, see V1_RELEASE_CANDIDATE.md latest section. 15 talent records in src/season1Talents.ts, bilingual Tasks UI; Stage 3–5 requirements unknown, no official talent names inferred. Local 289 tests passed. Inspect new CI before accepting native browser scope, do not repeat unchanged work.
Maintenance native CI complete: 7d92672c41b9297456fd86b7d761527f1017d18d, runs 52302598935 and 52302599036 successful. Do not reopen QA unless code changes. No public deployment.

RC1 owner catalogue workflow: read STUDIO_GUIDE.md (Pon section) and V1_RELEASE_CANDIDATE.md. Download built-in candidate catalogue without installing it, open JSON in Studio, review and export to local Companion. Public release still a reviewed maintainer action; special-source recipes and Wiki are not globally changed by Studio. Local 290 tests and ZIP checks passed. Verify new CI roundtrip.
Owner catalogue workflow tested end-to-end by corrected native CI 52304776653 and portal CI 52304776570. Actual local Studio ZIP packaged at source 75dd95b1e0bc41858a87ec344540e101419e71e0; test-only correction does not change package. Do not repeat unchanged checks. Global DB self-service remains future work (rights and separate data/calculator pipeline).

## Owner Admin Panel checkpoint — 2026-12-28
Owner requested no-code maintenance first. Implemented separate, disabled-by-default hosted admin, server-verified Access identity, bounded single-sheet XLSX import, five draft snapshots, release preview/history, fixed GitHub catalogue slot and optimistic-lock publication/rollback. No production change; release branch, Access policy, credential, asset/source permission and live integration remain unconfigured. See [V1_ADMIN_PANEL.md](V1_ADMIN_PANEL.md). The public reference falls back to the bundled dataset; code-bound formulas remain outside catalogue editing. Local QA: 295/295 unit tests (63 files), typecheck, Companion and Admin builds, SW VM, 67 release artifact/HTTP files, 120 palette pairs, portal build/test all pass. Extended browser CI to verify XLSX import, draft restore and local publication lock; CI pending. No deployments, ads, costs, or invented records.

## V1 calendar and owner-data maintenance (2026-12-28)
[Checkpoint](V1_EVENT_MAINTENANCE.md): owner deferred admin login testing. Prior Admin CI passed (f39ac05, Browser 52319173785 and Portal 52319173542). Added eight S1 event references, candidate UTC/date boundaries and reward maxima; no inferred server timezone, exact S1 reset refund, Marathon VI quantities or higher Apex costs. Closed calendar integration defect: complete event candidates are in Studio reference export, reviewed release schedules overlay matching public event IDs, dashboard consumes the release and explicit local event selection respects local IDs. Uncertain rows remain candidates outside mandatory release baseline. Full rights/verification gate unchanged. 297/297 unit tests and production build pass; extended native browser roundtrip pending. No public deployment, admin login activation, new cost, ads or release authorization.

### Season Tempering claim milestone follow-up
Source https://mhobuilds.com/unlocks/ (2026-12-28): community cumulative claim thresholds for advancing to Stage 2–6: 4/8/13/18/23; Stage 2–4 explicitly marked expected by source. Stage 6 stars 1–5: 27/31/35/39/42 total claims and 50 reported tasks. Added bilingual read-only target view beside existing stage rewards; exact individual quest requirements and live availability still unknown, no automated progress or reward changes. 298/298 local tests, typecheck/build, SW VM, release artifact/HTTP, contrast and portal checks pass. New branch CI pending. No deployment or activation.

### Calendar performance regression and correction
10e1420 Browser QA run 52320885530: 116/116 general Chromium scenarios, actual calendar Studio note edit/reimport and public isolation passed; 1,983-entry roundtrip, XLSX and draft restore passed; 0 runtime vulnerabilities. Native release performance case timed out under throttled network (other browser test step passed). Portal 52320885398 succeeded. Do not mark this intermediate commit accepted. Removed eager import of full referenceCatalog from CalendarEvents used by Dashboard; lazy-load only approved publication slot independently, validate before use and render bilingual default immediately. Inspected build static imports: Dashboard → CalendarEvents → small eventBulletin; no eager referenceCatalog/monster-data/equipment-data on this dependency edge. 298/298 local tests, typecheck/build, SW VM, 70 artifact/HTTP files, contrast checks passed. New CI required for measured mobile acceptance; no threshold relaxation. No live hosting/credentials/deployment.
