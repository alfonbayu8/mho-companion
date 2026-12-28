# QA tracker — unresolved items
Severity refers to release impact, not a claim of a reproduced in-app defect.

| ID | Severity | State | Issue / required action |
|---|---|---|---|
| QA-001 | Blocker | Blocked | Native Chromium binary absent; browser E2E, screenshots, touch, responsive, accessibility, installation and offline testing unverified. |
| QA-002 | Blocker | Open | Review source licensing/redistribution and existing screenshots/portraits; exclude anything not cleared from public artifact. |
| QA-003 | High | Open | Incomplete historical weapon paths; Season 1 cap/availability/costs; do not calculate unknown totals as zero. |
| QA-004 | High | Open | Investigation missing source lists and exact reward/criteria rows; no verified game-wide total. |
| QA-005 | High | Open | Keepsake Dew conflict, Buddy core tiers, partial level costs, Visage charges and engraving rank evidence unresolved. |
| QA-006 | High | Partial | Quick Equip/build→target, manual stock allocation, grouped farm views, weekly ticket/exchange tracking not finished. |
| QA-007 | Medium | Open | Optional accounts/sync/cloud backup, safe conflict handling and data deletion not implemented. |
| QA-008 | Medium | Open | Local recovery snapshots and verified replace/merge not implemented; current import as new is intentionally safe. |
| QA-009 | Medium | Partial | Runtime performance metrics, quality settings, optional packs, cache cleanup not measured or implemented. Portrait code splitting reduces the single large Wiki chunk, not total transfer. |
| QA-010 | Medium | Open | New generated app icon draft not yet accepted, installed appearance untested. |
| QA-011 | Low | Resolved | Backup copy updated to retain explicit screenshot-wallpaper exclusion after test flagged missing wording. |
| QA-012 | Low | Resolved | Old no-progress assertions repaired by distinct stage meter and AP unrecorded state. Regression tests pass. |

QA-006 follow-up: virtual manual reservations and grouped target/monster farming views implemented; planned-build target expansion, Quick Equip and weekly ticket/exchange histories still open. See BATCH18_FOLLOWUP.md.

## Batch 18 continuation (2026-12-26)
See [checkpoint scope and remaining work](BATCH18_MEDIUM_CONTINUATION.md). Weekly challenge snapshots, local Quick Equip preview, standard gear build-to-target bridge and separate Season 1 reported baseline are implemented. Current catalogue count: 1,758 unverified reference entities; historical counts and tables above remain scoped to their original checkpoint. S1 replacement costs/rewards are incomplete, no live game synchronization, no automatic rewards, and native browser/device qualification remains pending. No deployment.

## Batches 25–26 updates
QA-006 still Partial: explicit supported Build-to-Target progression and manual per-run weekly journal now implemented with tests; manual standalone target reconciliation, verified compatibility and live/seasonal reward rules remain. QA-008: three manual local recovery snapshots implemented in Batch 22, safe clone-only; replace/merge still missing. QA-009: quality modes and one removable optional wallpaper pack implemented, no runtime metrics/native cache acceptance; no old-cache deletion. QA-001 rechecked: /usr/bin/chromium wrapper exists, actual /usr/lib/chromium/chromium missing; hardware/browser QA remains Blocked.

V1 freeze: QA-002 portrait payload exclusion mitigated and artifact-tested, broader rights audit remains Open; QA-001 remains Blocked (local Chromium missing, cloud local-preview 403). QA-003–005 data maintenance backlog; QA-007 and destructive replace/merge deferred outside V1, cloud sync not enabled. All specified automated regression passes. See V1_SCOPE_FREEZE.md; no blanket closure of publication defects.
