# Phase 6.3 — Daily logistics workspace

Date: 20 December 2026. Development branch; no merge/deployment.

## Implementation
- Resource & Inventory: matching supply cover, counts of known/unknown balances and favorites (never sums of incompatible units), scope-aware category/stock/favorite filters, stable resource IDs for duplicate names, quick links to editor, set/add/subtract mode buttons and resulting balance preview. History filter per resource and pagination, including clear recorded delta wording for set-total corrections. Inventory excludes currency and currency transactions. Existing balance adjustment CAS, atomic ledger, request ID and profile safeguards retained. Resource route lazy-loaded; shared controls extracted.
- Upgrade: thematic forge cover, full-queue state counts/filter, per-target stage/priority, per-resource needs/allocation/minimum deficits with direct editor links. No determinate meter if uncertain. Filtering never recalculates reservation from a filtered list. Templates expandable; costs manual, no game compatibility/readiness guarantee.
- Farming: expedition cover, minimum needs list with covered toggle, stock goal and manual rate estimate, only certain stock meter, queue-linked goal identity unchanged. Record editor now shows status filters, search, pagination; pending tasks ahead of done, earliest unclaimed active events first.
- Tasks: configured current-period counts, task frequency/status filters, prominent complete/undo action, disabled tasks excluded, check reset crossing before toggling. No assumed game server reset.
- Events & Shop: manual UTC-native datetime picker with device-time preview, deadlines show remaining recorded time and distinguish unknown/expired. Purchase queue computed for all planned offers before filtering; position reflects entry order. Expose uncertainty for known simulated deficits when previous cost/other requirements are unknown. No automated purchases, rewards or balance deductions.
- Original four 600×600 WebP module covers plus existing expedition art; new cover assets total 354,790 bytes. No new dependencies, no changes to stored schemas/backups or private dataset, no network image fetches.

## Verification
- 49 tests / 11 files passed, including seven new model/SSR tests.
- TypeScript strict, Vite production, SW VM and loopback HTTP smoke passed; 33 files, 32 precached; private catalog excluded. Main JS about 494 kB minified / 152 kB gzip; lazy resource route about 12 kB.
- No native browser or Android/Xiaomi Pad 6 manual visual/touch/install/real offline testing: Chromium executable absent. Native UTC datetime picker and responsive layouts remain manual gates in `docs/QA_CHECKLIST.md`. Keep draft alpha; no deploy/publish or merge.
