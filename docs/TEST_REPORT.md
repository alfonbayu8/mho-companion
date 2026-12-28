# Batch 18 — consolidated test evidence (2026-12-26)

Baseline: Batch 17 checkpoint 2702be1168925211359f58cf62bdad6542984778. Scope: automated runtime data audit and regression, not release/device qualification.

| Gate | Result | Evidence |
|---|---|---|
| TypeScript | Passed | npm run typecheck after B18 audit test |
| Full Vitest regression | Passed | 233/233 tests across 44 files |
| Data audit | Passed (internal invariants only) | 1,739 entries, unique IDs/source IDs, valid relation endpoints, 18 route identities, 5 primary destinations, recorded complete stages contain no null quantity, 821 notes and no duplicate objective IDs. See KNOWN_LIMITATIONS for count scopes. |
| Production build | Passed | B17 final build 59 precache assets; 141.06 kB Wiki JS plus 469.89 kB portrait chunk; no >500 kB chunk warning. B18 adds only test/docs. |
| Service worker VM | Passed | precache coverage, offline navigation/asset, excluded requests, activation, failed install; not a native offline test |
| Built artifact + loopback HTTP | Passed | 60 files, manifest icons/dimensions, byte-for-byte assets, private dataset excluded by existing test |
| Palette contrast | Passed (limited) | 60 opaque color pairs dark, 60 light; min 5.37:1 and 5.75:1 |
| ZIP interop | Passed | TS-created ZIP validated by Python zipfile; exact manifest/payload and SHA-256; automated corruption, path, size, kind, legacy, profile-isolation and staged-target roundtrip checks |
| Browser viewport/interaction | Blocked | Playwright launch attempted with /usr/bin/chromium; wrapper error: /usr/lib/chromium/chromium not found. /opt/codex/browsers empty. No screenshots/measurements generated. |
| Real HP / Xiaomi Pad 6 / laptop | Not Tested | no native environment/device access; do not infer from CSS or tests |
| LCP, INP, CLS, Lighthouse | Not Tested | no portable browser measurements |
| Live game and source completeness | Not Tested / Partial | candidate/user-reported sources; not game-wide verification |
| Optional account/sync security | Not Tested / Missing | not implemented; no network/auth changes made |

Automated tests include fake IndexedDB, SSR/logic tests, schema and transactional checks. They do not simulate a complete real browser workflow. See BUG_TRACKER and RELEASE_CHECKLIST; release blocked.

## Follow-up regression
236/236 tests across 45 files pass after manual reservations and farming grouping. Typecheck and final build pass. Explicit cacheable reference/equipment/monster/portrait groups: 57.13 / 306.76 / 325.40 / 469.89 kB minified, no >500 kB warning; total network/runtime not measured. Final release artifact smoke 61 files; 60 precache assets in build, SW VM and contrast passed. Native/browser/physical QA remains blocked.

## Medium continuation regression — 2026-12-26
Final TypeScript and Vitest: 243/243 across 47 files, including seven new tests and the runtime catalogue audit (1,758 entities, 8,094 relations, 561 sources). Final production build completed with 61 precache assets (version 86c3a691a0cb1fccb07b); largest chunk 469.89 kB minified. SW VM, 62-file release artifact/loopback HTTP, 120 palette pair checks (5.37:1 dark, 5.75:1 light) passed. Native browser/device visual, performance and live game verification remain pending. Tests are not production qualification.

## Batch 19 regression — 2026-12-27
TypeScript passed; Vitest 246/246 across 48 files. Production build passed (61 precache assets, 6d073d2adda3e5f025f6; largest chunk 469.89 kB). Service worker VM checks, 62-file release/loopback HTTP smoke, and 120 contrast token checks passed (dark 5.37:1, light 5.75:1 minimum). No native browser/device, actual in-game or deployment QA performed.

## Batch 20 regression — 2026-12-27
TypeScript passed; Vitest 247/247 across 48 files. Per-stage recipe delta, 7 independent forge-total reconciliation checks, forge-only Radiant Gem, slot gem mapping, S1 Apex crystal total and unknown upper-tier rewards assertions pass. Runtime catalogue: 1,934 unverified reference entities, 8,856 relations, 612 source records. Production build passed (61 precache assets, 7386d92d40e971da8c44; largest chunk 469.89 kB). Service worker VM, 62-file release + loopback HTTP smoke, 120 contrast token checks passed. Native browser/device app QA and in-game verification remain pending. No deployment.

## Batch 21 regression — 2026-12-28
TypeScript passed; Vitest 252/252 across 49 files. S1 0/2/4/5 Awakening slot mapping, 90 full Awakening materials, partial progress, unknown Tempering costs, season isolation, 8/16/17 effect reference counts and new star rewards pass. Runtime catalogue: 1,940 unverified reference entities, 8,918 relations, 613 source records (876 materials). Build passed (61 precache assets, e85edf14498abd50fa97; largest chunk 469.89 kB). Service worker VM, 62-file release + loopback HTTP smoke, 120 contrast token checks passed. No native device or in-game QA, no deployment.

## Batch 22 regression — 2026-12-28
TypeScript passed; Vitest 256/256 across 50 files, focused final re-run 21/21 across 3 files. Four new tests cover per-profile dashboard reorder/visibility backup roundtrip and rejection, persisted quality validation, bounded recovery clone/isolation, and cumulative S1 reward groups. Catalog version public-reference-2026-12-28.20: 1,950 unverified entities, 8,939 relations, 615 sources, 876 materials. App and Studio production builds, 62-asset SW VM checks, 63-file release/loopback smoke and 120 opaque contrast token checks pass. No native browser/device or physical QA. No deployment.

## Batch 23 regression — 2026-12-28
Vitest 258/258 across 51 files, including persistent per-profile energy, stale revision and backup clone, AP reset boundary, idempotency and manual claim flags independent of inventory and projected AP. TypeScript/app production build passed (62 precached assets, 4e7a620dcd1848c1cb16); SW VM, 63-file release/loopback HTTP smoke and 120 contrast token checks passed. Catalogue unchanged (1,950 candidate entities). Native browser/device testing remains pending; no deployment.

## Batch 24 — original Batch 14 closure audit (2026-12-28)
Focused calculator regression 17/17 across 3 files; complete regression 262/262 across 52 files. Four new tests cover saved gear identity, recipe quantity changes, historical/missing recipes, no mutation/backup restore, explicit unknown S1 Zenny, gate reference, Visage feed EXP and Yumia core. TypeScript and production build passed (63 precached assets, d5aa139dbbb928d2817a). Service worker VM, 64-file release/loopback smoke and 120 contrast token pairs passed. Native device and in-game verification not performed. No deployment.

## Batch 25 — 2026-12-28
266/266 tests across 54 files, including four new tests for build progression and optional offline pack guards. TypeScript and production build passed (63 core precache assets, wallpaper 174,238 bytes, 8f2d18fea82ebc0821f2); service worker VM tests cover separate optional pack lookup, missing-offline fallback, preservation on core install failure and existing cache isolation. 65-file release artifact and loopback HTTP byte checks; 120 opaque palette checks (minimum dark 5.37:1/light 5.75:1) pass. No actual browser, installation, physical device, performance metrics, live-game verification or deployed QA.

## Batch 26 — 2026-12-28
Full Vitest 268/268 across 55 files; final focused journal regression 6/6 across two files; TypeScript and production build passed (63 core assets, optional wallpaper 174,238 bytes, c613b4825e930e6d9df3). Service worker VM, 65-file release/loopback HTTP and 120 opaque palette pairs pass. No native browser/real-device testing (Chromium wrapper exists, executable missing); no deployment.

## Batch 27 — 2026-12-28
272/272 Vitest across 56 files; four added tests cover gate conflicts, optional filtering, immutable deterministic recipe review and weekly policy compatibility. TypeScript/build passed; 63 core precache assets, optional wallpaper 174,238 bytes, hash 94aafece06e73e43d3bd. SW VM, 65-file artifact/loopback HTTP, 120 opaque palette pairs (5.37:1 dark/5.75:1 light) pass. No native browser/device test or deployed QA.

## V1 feature freeze — 2026-12-28
273/273 tests across 57 files; TypeScript and production build passed (62 core precache assets, build c45d44dc2821db88eeec). SW VM, 64-file release/loopback HTTP, explicit absence of original embedded portrait signatures and 120 palette pairs pass (dark 5.37:1/light 5.75:1 minimum). Native browser attempt: missing local Chromium executable, cloud tab local-preview access blocked (403). No simulated or physical device QA claim; no deployment.

## V1 UI/UX refinement — 2026-12-28
275/275 tests across 58 files; new tests cover all 18 routes plus Wiki in module picker, current group priority and filtered lookup, Settings launcher, Wiki route state and Data Saver artwork omission. TypeScript/build passed (62 precached core assets, a0ece86f27fb9dbe553a); SW VM, 64-file artifact/loopback with portrait exclusion, 120 palette checks pass. Native/browser/device rendering and input behavior untested, no deployment.

## V1 UI/UX Pro Max — 2026-12-28
280/280 Vitest across 59 files. Five added tests check inset measurement rules, modal restoration conditions, Enter/IME safety, overflow threshold and semantic table/dialog markup. TypeScript/production build passed (62 core assets, 9022430a8b11d3a8ef76); SW VM, 64-file artifact/loopback HTTP and 120 opaque palette pairs passed. Chromium wrapper present but executable missing. Native keyboard, screen reader, phone/tablet/laptop rendering, PWA installation and release acceptance remain untested.

## Direct browser QA follow-up — 2026-12-28
GitHub Actions now provides real Chromium on a private loopback preview. Run #2 (52238830026) observed phone profile creation, 20 route renders, Wiki scroll region, profile persistence and no uncaught browser errors; Escape in a populated module picker failed and blocked the subsequent global-search click. Added explicit IME-aware Escape handler, test failure isolation and regression rule. 281/281 local automated tests passed; typecheck/build bb951a7b2d74aefc467a. Browser QA rerun required; no deployment or physical-device acceptance claimed.

### Browser QA verification
Run #2 (52238830026): 96/104 (80/80 render checks; 8 Escape/cascading search failures). Run #3 (52239145790), code 4e4b37bf88cacce061d2142c11d1bb6c76e8fb71: 104/104 Chromium, 26/26 per phone 360×800, tablet portrait 800×1280, tablet landscape 1280×800 and laptop 1366×768. Both modal dismissal/focus restoration scenarios pass at every viewport. 281/281 Vitest, production build, SW VM, release artifact smoke and opaque palette guards pass. 12 CI screenshots reviewed in contact sheet; some images captured before decoding, no physical device or full visual/accessibility acceptance claim.

## Final V1 release gate — 2026-12-28
Run #5 (52241021149) on bdaa3aabe42bb0c54690526ce36a80a54e677238: 281/281 Vitest, 104/104 general Chromium, 11/11 release Chromium, 65 artifact files, 120 contrast pairs, SW VM and build passed. Core cache 3,270,226 bytes/63 assets; cold median 468 ms; simulated mobile ready 5218 ms, hero decoded 8597 ms. No installability errors, external requests or CSP violations observed; zero runtime dependency vulnerabilities reported. Physical devices, screen reader and live hosting not tested. See V1_FINAL_RELEASE_AUDIT.md for initial failures and limitations.
