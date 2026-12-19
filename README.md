# AVENOR — MHO Companion

> Built for myself. Designed for everyone.

Unofficial, personal-first Monster Hunter Outlanders companion. Private repository; no affiliation with the publisher. Runtime requires no paid AI/API or account. Personal Alpha target is 18 January 2027, not a public-release commitment.

## Current status — Phase 3 Application Foundation (0.1.0)

Initial implementation is a **foundation**, not a complete game database or tested release. All 18 module routes exist; Dashboard, local profile creation/switch/rename, manual Resource/Inventory ledger, theme/language preferences and validated backup/import-as-new-profile have working foundation code. Other 13 modules are clearly marked planned. No live game data is seeded. No cloud sync, public hosting or deployment. Browser/device QA remains a release gate.

## Development (cloud workspace or optional local environment)

Node.js 24 LTS + npm, React + TypeScript/Vite, HashRouter, Dexie/IndexedDB, Zod. Do not install development dependencies on the owner's work laptop unless requested; cloud development is preferred. No GitHub Actions or hosting service configured.

```sh
npm ci
npm run dev
npm test
npm run build
node scripts/test-sw.mjs
npm run preview
```

The preview command serves the built app on localhost:4173 for authorized local development. Browser install/offline behavior requires successful initial download on a supported secure origin. Do not open dist/index.html directly as a filesystem app. Use only root scope on a dedicated, verified origin. Deployment/privacy approval required separately. Keep service worker revisions until safe cleanup; no forced activation.

## Documentation

- [Master plan](docs/MASTER_PLAN.md), [18 module specifications](docs/FEATURES.md), [logical data schema](docs/DATABASE_SCHEMA.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md)
- [Technology decisions](docs/adr/TECH_STACK.md), [Phase 1 spike](docs/adr/SPIKE_REPORT.md), [Phase 3 foundation report](docs/adr/PHASE3_REPORT.md)
- [UI/UX handoff](docs/design/UI_UX.md), [visual prototype](docs/design/AVENOR-visual-prototype.html), [asset provenance](docs/design/ASSET_PROVENANCE.md)

The five planning v1.0 documents are historical snapshots. This implementation does not change scope or validate future deployment automatically.

## Data and privacy

- New profiles have no assumed rank, currency, resource balances, item database, or fake facts. Manual resources are user-provided; unknown is not zero.
- M03/M04 share one IndexedDB ledger. Profile queries and write ownership are scoped; adjustment is atomic and validates nonnegative safe integer amounts, duplicate ID and stale preview. Local isolation is not encryption against others using the same OS/browser profile.
- Exports are private, versioned JSON. Import validates first, restores as a new independent profile, and preserves existing profiles. No deletion or replacement in this slice. Keep backups safe; browser storage can be cleared or evicted. Manual transfer is not automatic sync.
- Do not commit player data, screenshots, backups, tokens or credentials. No game login, cheats, unauthorized extraction, or unlicensed game artwork. Catalog requires provenance, verification and redistribution review independently.
- `main` stable, use short feature branches/PR review. No distribution license selected. No paid service authorization or publishing.

## Next gates

- Actual browser/mobile/tablet behavior (install, reload, offline, service worker waiting/rollback, accessibility, responsive overflow, storage eviction).
- Complete core module depth (profile stats, grouped ledger and catalog); then vertical slice Dashboard + Upgrade + Game Database.
- Real game data sourced and verified; no placeholders misrepresented as actual MHO facts.
- Private deployment consent, privacy and device gate, backup, handover.
