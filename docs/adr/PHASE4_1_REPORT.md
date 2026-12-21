# Phase 4.1 — Upgrade Planner + Game Database

20 December 2026 | personal alpha development branch | no deployment.

## Implemented
- M10 manual upgrade target: numeric current/target stages (0–100), explicit cost rows for destination stages, multiplier (1–100), priority (1–10000; low first), active/done state, notes. Manual completeness assertion covers all stages, including genuinely free steps. Duplicate resource rows add together. Unknown costs/balances are not zero; known costs are minimum when incomplete. Earlier incomplete target conservatively prevents subsequent "ready". Shared stock reserved only once in priority order (creation time then ID tie-break); overall deficit is a lower bound when uncertainty exists. Planner never writes ledger balances. Marking done does not deduct stock.
- M01 live Dashboard target summary (up to three active targets). M03/M04 continue owning all balance writes.
- M15 device-wide, local read-only catalog: browse cards, search name/aliases, filter 15 categories, source/patch/region/status details, relation navigation, bounded list pagination. Generic original art reused by category, not exact game artwork.
- Import JSON validated before preview/confirmation; a single atomic IndexedDB record replaces the active catalog. 5 MiB cap, duplicate/dangling ID validation and HTTPS-only optional source URL. No catalog values are seeded.
- Dexie v2 adds targets and catalog while preserving v1 tables. Personal backup v2 includes targets; v1 parses with empty target array. Restore remaps IDs and cost references atomically into a new profile; catalog is separate. Keep original dataset file to restore catalog. Inputs are scoped to profile.
- Per cost max 100,000,000, up to 100 cost rows/target, 100 units and 1,000 targets/profile; bounded aggregate fits JS safe integer. Keep documented limits instead of silent rounding.

## Catalog v1 contract
Root fields (strict):
- catalog_schema_version: 1; dataset_version: nonempty label.
- sources: [{id,title,url (HTTPS or null),observed_at (UTC ISO datetime),patch (label or null),region (label or null),redistribution_status (permitted/unknown/restricted),verification_status}]
- entities: [{id,kind,original_name,aliases (string array),description (string or null),source_id,verification_status}]
- relations: [{id,from_entity_id,to_entity_id,relation_type,source_id,verification_status}]
- IDs stable ASCII namespace keys, not labels. Categories: monster, character, weapon, equipment, material, currency, item, visage, buddy, skill, location, upgrade, farming, event, shop. Verification enum: verified/unverified/conflicting/deprecated/user_provided. A dataset's own claims are not independently verified by software.
- Source provenance and permission are distinct. Catalog does not export to public or fetch source URLs automatically; user may open a source link. Keep original datasets and verify rights before sharing. No Game8 copying.
- Example empty valid dataset (not actual game data): `{"catalog_schema_version":1,"dataset_version":"empty","sources":[],"entities":[],"relations":[]}`.

## Verification
- npm test: 16 passed (including migration from actual v1 fixture schema, backup v1/v2 compatibility, target ownership/ID remapping, stage and queue math, unknown propagation, no automatic expenditure, atomic invalid catalog rejection).
- npm run build: TypeScript and production build passed; precache 12 assets.
- npm run test:sw: VM smoke passed, not actual browser.
- Real browser/mobile/tablet, install and offline lifecycle remain release gates. Test fixtures are synthetic only.

## Known limitations and next steps
- Not full M10/M15: no automatic catalog-to-planner mapping, typed structured game attributes/recipes, patch history, explicit stage free records, or independent fact verification yet. Manual completeness is self-attested; costs do not represent verified game facts.
- Current catalog replace is confirmed but there is no internal rollback history; keep original JSON. Existing personal targets use local resource IDs and free-text subjects, not catalog IDs. Personal backup does not bundle catalog; no auto-sync.
- No automatic migration of old cached app shell across devices has been browser-tested. Backup before updating.
- Completed targets can be edited/reactivated, not deleted; no automatic spending. No public deploy. Next slice can use planner deficits for Farming Planner, then collection/loadout and tasks/events.
