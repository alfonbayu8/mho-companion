# Phase 4.3 — Activity, farming, shops, location directory and analytics

20 Dec 2026 | development branch | no deployment.

- M11: manual resource stock goal and optional daily net rate; estimate ceil(deficit/rate) with unknown and zero safeguards, computed minimum deficits from shared Upgrade Planner queue. Actual gains recorded through existing Resource ledger. Manual goals independent (not automatically generated from queue); verified farming drop/rate sources not populated.
- M12: once/manual, daily or weekly checklist, explicit IANA timezone and wall-clock reset, configurable weekly start. Period based on local calendar date after configured reset, not browser UTC or assumed server reset. Rule locked after completion history; new task for changed rule. Toggle records completion or undo; prior periods remain. Repeated DST wall-clock hours remain a future edge-case QA gate. No push notification.
- M13: manual event UTC ISO timestamps or unknown; active interval [start,end), upcoming/ended when known, reward claim flag/notes only, no auto-credit.
- M14: manual purchase plan with known/unknown price, pack, remaining limit, quantity, expiry and status. Shared allocation in insertion order; expired/over-limit rows not reserved; unknown cost propagates uncertainty for same currency. No automatic balance changes, even when marked purchased. Unlimited offers and purchase history/actual transactions remain pending.
- M16: manual private location directory and searchable imported catalog location list, generic forest art clearly marked not a map. No fabricated marker coordinates or game map. Actual interactive map and source-linked monster/farming details require verified/licensed map data.
- M17: actual ledger running balance by transaction order (last 20 observations), no interpolation before first transaction; account rank snapshot history, completion and transaction counts. No analytics time-bucketing yet.
- M01: live checklist completion and active event summary.
- Dexie v4 adds activity state keyed by profile_id and optimistic revision. Validate task history, refs and profile ownership; personal backup v4 remaps farm/shop resource IDs and task/completion IDs, v1–v3 import compatible. Data caps 200 each for tasks/farming/events/shop, 10,000 completions, 500 locations.
- All 18 route entry points now have initial functionality, not all full acceptance criteria. No actual game facts or user account data seeded. No paid services, no deployment, no cloud sync.

## Test evidence
- 27/27 Vitest automated tests pass, including actual v3 IndexedDB fixture migration, v4 backup roundtrip and v3 legacy import, ownership, immutable reset history and stale write, local reset boundaries, farm estimates, event intervals, shop queue and no spending.
- TypeScript/Vite build and service worker VM smoke pass, 16 precached assets. Real browser, Android, tablet, offline install/update and accessibility tests are pending.
- Next gate: collect verified MHO game evidence and prepare personal dataset, then functional QA, privacy/deployment decisions and handover. Source and redistribution status distinct; use original artwork or assets with permission. Do not copy Game8 content.
