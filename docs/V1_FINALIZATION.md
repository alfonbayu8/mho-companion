# MHO Companion V1 — final scope and owner handoff
2026-12-29 · Branch `feat/v1-adfree-launch-prep`. This document supersedes stale open implementation queues in the historical PLAN, ROADMAP, PROJECT_STATUS, REQUIREMENTS_MATRIX and batch logs. Those documents remain useful historical evidence. Do not open new feature batches to chase 100% game-data coverage.

**Decision:** V1 technical implementation is complete within the agreed local-first, web-only scope. RC remains private/no-public-launch until external gates are met. No owner screenshots or routine approval needed for ordinary local maintenance. Do not label the dataset or the physical-device/public-hosted release as fully verified.

## Agreed V1 disposition

| Workstream | Disposition | Evidence / boundary |
|---|---|---|
| Foundation and data model | Implemented | 18 module routes, local profiles, shared ledger, backup/import, optional PWA. |
| B14 Wiki and calculators | Implemented for recorded inputs | Weapon, Armor, Apex, Keepsake, Buddy, Engraving, Visage, Replenish and saved-target review; unknown costs remain unknown. Album is reference, not fictitious calculator. |
| B15 Planner | Implemented | Inventory, shared allocation and reservations, target/build-to-target, farming, energy, AP, daily/weekly and shop tracking; no automatic game actions. |
| B16 UI/UX | Implemented / automated acceptance | Royal Hunter, themes, ID/EN, mobile-first layouts and 18 routes; real HP/Pad 6/laptop visual check still external. |
| B17 PWA / optimization | Implemented / automated acceptance | Core offline cache, recovery snapshots, ZIP backup, storage warnings, separate optional art, performance budgets. Sync and player accounts deferred. |
| B18 QA | Automated acceptance at prior exact checkpoint | Native Chromium across four emulated viewports; physical device and assistive technology QA still external. |
| B19 SEO / portal | Launch preparation implemented | Bilingual static portal, SEO controls, noindex preview, no ads; indexing must wait for owner-approved production hostname and rights. |
| No-code data updates | Local Studio implemented and browser-tested | Excel (bounded single sheet), JSON, reviewed edit/import/export, five drafts, sources and validation. Does not rewrite hard-coded formulas. |
| Online Admin | Code implemented, inactive | Login, Access policy, server credential, branch write configuration and live rollback/publish tests deferred by owner; do not activate. First-release rollback now supports restoring a historical null slot only with explicit separate confirmation, fresh SHA and enabled write gate. This is a return to the existing candidate fallback, never a direct null publish. Live verification remains pending. |
| B20 Public launch | **Externally blocked** | Rights, physical devices, authorized hosted checks, explicit release approval remain. No public release, main merge, ad scripts or new spending. |
| Monetization | Deferred | Build traffic organically first; ads and paid domain/service are not part of V1 acceptance. |

## Last accepted baseline
Exact checkpoint `fca5ea02db687d1ffe16575a2b20bdb071d2d088`, before this final handoff:
- [Browser QA](https://github.com/alfonbayu8/mho-companion/actions/runs/52321700972): 298 unit tests, 116 Chromium scenarios, Studio roundtrip (1,983 candidate catalogue entities), 11 release checks; zero runtime dependency vulnerabilities reported. Median cold readiness 448 ms; simulated mobile readiness 5,080 ms. Synthetic environment, not physical device.
- [Portal QA](https://github.com/alfonbayu8/mho-companion/actions/runs/52321700959): successful.
- Final handoff changes: S0 Apex reference note with bilingual regression test, corrected owner guidance, single-suite package integrity checks, current status documentation. Packaging regression found and repaired: local launcher rejected the generated offline-packs.json and third-party-notices.txt. Only these exact root metadata files are allowed for the Companion; all other JSON/text and Studio metadata remain blocked. Final commit acceptance requires its own QA; no prior result is presented as a test of new code.

## Database: remaining evidence, not unfinished features
All catalogue entries still require the applicable evidence review; a count is not a verified-game completeness percentage. Maintain existing stable IDs and state (known / candidate / conflict / unknown). Use official notices and permitted original evidence before community guides; avoid reconstructing missing data, claiming live availability or treating unknown as zero.

| Priority | Remaining facts |
|---|---|
| P0 | Exact S1 R15–17 reset compensation; per-stage new gear recipes and Zenny; Apex S1 awakening Zenny, Tempering costs and legacy S0 dismantle payouts. |
| P1 | Season 1 monster/drop quantities, methods and availability; unresolved Investigation Notes, Marathon VI chests, reward/quest/shop updates. |
| P2 | Keepsake/Buddy progression and tier evidence, Visage Rare/Epic details and recommends, Engraving costs, other incomplete/refuted source candidates. |
| Ongoing | New season/event notices, schedule boundaries, patches, UI text/aliases; do not invent future events. |

S0 Apex note, observed 2026-12-29: [GameWith patch summary](https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update) reports S0-only traits stop while gear is usable; S0 Apex upgrade/awakening/tempering Zenny is reimbursed after reset. Leftover Radiant Crystals exchange at Ruck since Dec 25, 12 UTC at 20,000 Zenny each; the ordinary R12–14 weapon crystal refund is distinct. [Apex guide](https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-weapons) describes S0 crafting/upgrade material return on dismantling, not awakening material return. Neither establishes actual S1 dismantle payout for a particular S0 weapon. Check in-game preview; no automatic credit or assumed 77 crystals. If the game independently shows 77 exchangeable crystals, 77 × 20,000 = 1,540,000 Zenny; this is conditional arithmetic only.

## Pon: cara paling gampang update sendiri
1. Extract the private Web Suite ZIP. With Python 3.8+ already installed on the laptop, open each START_*.cmd as needed. Companion on localhost port 8765, Studio 8766, portal 8767. No Node/npm/pip installation needed for this package. Do not distribute the private candidate build.
2. Before every update, Companion → Settings → export full workspace backup; Game Database → export current catalogue (or download the bundled reference into Studio for a first-time edit). Save both files outside the browser.
3. Studio → import the current catalogue JSON → edit the appropriate record or upload a supported one-sheet Excel → review → save draft. Record source/patch. Blank is unknown; do not convert to zero.
4. Export local JSON → Companion → Game Database → Import dataset JSON → review/confirm. Only selected catalogue changes, not profile or balances. Keep previous and new exports. Use the same browser and loopback origin.
5. For errors, re-import the previous catalogue or restore a workspace backup as new profiles; do not delete site data or overwrite profiles. Hard-coded calculator rules require maintainer code changes. For public updates a maintainer must review, validate, publish to the approved slot and verify the new release; local edits never update a public site by themselves.
6. Online Admin login/testing remains deferred. Local Studio needs no login. No credentials or player data included.

## Owner acceptance and release checklist — external, stop until authorized
See [owner UAT checklist and read-only hosting audit](V1_OWNER_UAT.md). The existing hosted sites still point to an older revision.
- [ ] Rights and redistribution: review branding/art/data and source-specific permissions, including existing repo/history; source attribution alone is not permission. Existing inquiry is unsent. Do not assume clearance.
- [ ] Test physical phone, Xiaomi Pad 6, laptop; supported browsers, PWA install/offline/update, touch and keyboard/accessibility, safe backup/restore. Do not infer these from Chromium emulation.
- [ ] Confirm separate hosting origins, actual deployed revision, HTTPS, CSP/security headers, 404, SW/update and public catalogue gates. Keep preview noindex and ads off. Existing staging URLs may be stale; no new deployment.
- [ ] Owner chooses whether/when to test online Admin; if enabled, configure least-privilege Access and fixed slot, test unauthorized requests, concurrent writes, first-publication recovery and rollback on authorized nonpublic environment. No secrets in repo.
- [ ] Owner explicitly approves go-live. Review exact CI-passing commit and permissions, then perform authorized merge/deployment and smoke tests; rollback to prior known-safe release with non-destructive git revert and verified backup if necessary.
- [ ] Domain, indexing and any ad activation are separate later decisions; do not incur cost. No traffic promise.

Maintainer handoff: current branch is the working RC, not the production main branch. Read this document and the latest RC/QA results before editing. Use precise verified changes, tests and commits. Do not reopen closed V1 batches solely because game data evolves.


**Private hosting follow-up:** [V1_PRIVATE_UAT.md](V1_PRIVATE_UAT.md) records the owner-authorized protected preview of the exact 4098655 RC. Static Companion/portal/Studio hosting has passed anonymous guard checks, actual OTP and device acceptance remain pending, and the online publication backend remains disabled. Public launch is still blocked.
