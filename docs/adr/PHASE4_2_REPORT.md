# Phase 4.2 — Account, Hunter collection, Build Planner

20 December 2026 | personal alpha development branch | no deployment.

## Implementation
- M02: optional guild/region/timezone (IANA validated), manual ranks, EXP and research level. Null means unknown; changed stats append a snapshot with time and UUID; earlier snapshots immutable. M01 shows latest ranks, EXP on account and collection/build counts.
- M05–M08: reusable collection screen for characters, weapons, Visage, Buddy and equipment. Individually identified instances with name, optional element/type/role/slot, numeric level/rarity/power/stage, notes and active/archive state. Duplicate names permitted. Weapon may link to a character instance from the same profile. Search by name/type/element, Visage/Buddy category filter, archive filter. Generic art reused intentionally.
- M09: create/edit/duplicate/archive manual build; up to 30 slots each. Slot kind and label, owned instance or free-text planned item. Owned references checked against profile and kind. Archive preserves references, shows archived warning. No damage simulation or game-specific slot rule guesses.
- Dexie schema v3 adds hunter table keyed by profile_id. Nested state contains revision, info, stats, owned and builds; single-record atomic write with optimistic revision validation. Existing collection/build IDs cannot be deleted or changed to another kind through save. Max 1,000 stat snapshots, 1,000 owned entries and 200 builds per profile. Backup v3 includes nested state, restores as a new profile and remaps linked character/build/slot IDs; v1/v2 remain accepted with empty Hunter state. Catalog separate from personal backup.
- React lazy routes/modules for Hunter/Upgrade/Catalog; all emitted files included in SW precache.

## Verification
- 21/21 Vitest tests pass including real v2 schema migration fixture, immutable rank history, invalid progress/timezone, identically named weapon instances, archive stable references, cross-profile and slot-kind guards, stale updates, backup v3 ID remapping and v2 compatibility.
- TypeScript/Vite production build passes; initial JS 487.30 kB minified, 149.81 kB gzip; emitted precache 15 assets. No chunk size warning in final build.
- Service worker VM smoke passes. Actual browser/mobile/tablet QA and upgrade/offline lifecycle remain pending.

## Limits
- Manual names/attributes only; no game facts, catalog-to-owned template selection, structured skills/stat comparison, damage simulator or automatic upgrade target attachment yet. Generic visual illustrations are not game artwork.
- Build slots deliberately flexible. No verified equipment slot count, element restrictions or game-specific compatibility. Duplicate action opens editable copy; save creates independent build.
- Rank history capped and no deletion. Archive item/build rather than delete. Profile timezone stored but no reset calculation yet.
- No live game data or cloud sync; no deployment. Next: M11 farming, M12 daily/weekly, M13 events, M14 shop, M16 map and M17 analytics; then game data verification and device QA.
