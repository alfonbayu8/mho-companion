# MHO Companion

> Built for myself. Designed for everyone.

Unofficial, personal-first Monster Hunter Outlanders companion. Public source repository; no affiliation with the publisher. Never commit personal backups, account data, or unreleased candidate catalogs. Runtime requires no paid AI/API or account. Personal Alpha target is 18 January 2027, not a public-release commitment.

## Current status — V1 Release Candidate (private, ad-free)

The agreed 18-module, local-first web scope is implemented. The project is no longer at the foundation stage. [V1 finalization and owner handoff](docs/V1_FINALIZATION.md) is the current status, release boundary, data maintenance backlog and no-code update guide. [Release candidate QA](docs/V1_RELEASE_CANDIDATE.md) records exact tested checkpoints. The 1,983-entry prior candidate catalogue is not a claim of complete or verified game data. Physical device/hosted QA and distribution rights remain external gates. No production merge, public deployment, ads, cost or indexing is authorized by this checkpoint.

## Use and maintain locally

- [Local Companion preview](docs/LOCAL_PREVIEW.md): same browser/origin, backup before updates.
- [Database Studio](docs/STUDIO_GUIDE.md): import the bundled reference export or existing catalogue, edit or import Excel, review and export local JSON, then re-import in Companion. No login/coding needed for local catalogue maintenance.
- [Online Admin](docs/V1_ADMIN_PANEL.md): implemented but disabled by default; login and live tests deferred. Never place credentials in the repository.
- Portal is separate from the player app and private Studio. Local preview is noindex; do not deploy the private suite. Actual staging URLs and deployed versions need separate authorized verification.

## Development

Node 24 LTS, npm, React/TypeScript, Vite, HashRouter, Dexie/IndexedDB, Zod. Prefer cloud development; don't install developer dependencies on the owner's work laptop without authorization. Branch CI runs full Chromium and portal QA without deploying.

```sh
npm ci
npm test
npm run build
npm run build:admin
npm run test:sw
npm run test:release
npm run test:visual
npm run build:portal
npm run test:portal
```

See [finalization](docs/V1_FINALIZATION.md), [scope freeze](docs/V1_SCOPE_FREEZE.md), [requirements](docs/REQUIREMENTS_MATRIX.md), [architecture](docs/ARCHITECTURE.md), [staging deployment rules](docs/CLOUDFLARE_DEPLOYMENT.md), [data schema](docs/DATABASE_SCHEMA.md), and [asset provenance](docs/design/ASSET_PROVENANCE.md). The planning and phase logs below are historical, not a current execution queue.

## Data and privacy

Profiles, inventory and drafts are local unless explicitly exported. Unknown is not zero. Candidate sources require review, and catalogue changes do not change personal stock. Keep profile/workspace and separate catalogue backups; use the same browser origin. Browser storage may be evicted; local isolation is not encryption. No cloud sync, game login or automated game actions. Never commit player data, secrets, uploads or private workbooks. Rights and distribution review are independent of structural validation.

### Phase 6.4 — wallpaper
Settings → Wallpaper offers an original hunting-world wilderness backdrop, optional device-local screenshot, no wallpaper, and three opacity levels. Cards and navigation remain opaque. Light theme uses a lower image blend. User screenshots are decoded/re-encoded locally, never sent to a server or included in profile backups. Wallpaper storage is isolated from player data. The Windows preview must be updated using the same browser profile and loopback origin; follow [the local preview guide](docs/LOCAL_PREVIEW.md).

### Phase 7.1 — quick capture
Dashboard and Resource/Inventory Manager have a fast manual batch editor for recurring resource updates. Existing items accept absolute totals (blank skips, zero is known); new items accept a name/category, optional initial total, and optional favorite. Confirm a review list before saving. Up to 100 changes are validated together and committed atomically to the existing profile ledger; cross-profile, duplicate and stale-input writes are rejected. No database/backup schema change, no automated game reads, no new runtime dependency.

### Phase 7.2 — resource categories
Currencies, materials, and items/other entries are visually separated on Dashboard (up to four per category, favorites first), Resource Manager and Quick Capture. Category deep links filter both resource list and transaction history; Inventory remains material/item only. Manual category correction preserves the existing entity ID and ledger, as well as planner/farming references. Catalog-linked categories, shop-referenced currencies, duplicate names within a category and stale edits are protected. Existing stored types, schema and balances are not automatically changed. No new external data or dependency.

### Phase 7.3 — integrated workflow and recovery
Resource Manager offers an explicitly selected list of example resource names and a bulk resource setup from the imported local catalog, preserving unknown balances and linking existing unambiguous manual resources without duplicate rows. Upgrade Planner links to the relevant farming resource; Farming Planner can create missing queue-linked goals in one confirmed transaction. Settings now exports all profiles and the optional active catalog as a single separate workspace backup; restores atomically as new profiles and never automatically replaces an existing catalog. Single-profile JSON v4 remains compatible; no database migration. Catalog-only export is available. An update check and waiting-worker banner avoid forced reload and tell users to preserve unsaved work. Cacheable validation/storage runtime chunks reduce the main JS chunk without adding dependencies. No cloud or public deployment; full visual/device, real offline, actual in-game catalog and sync gates remain.

### Phase 7.4 — action-first Hunt Brief
The Dashboard places hunt focus above supplies. It lists the next three pending checklist tasks with direct one-way completion (same revision and reset-period checks; undo in Daily & Weekly), and prioritizes farming goals by missing, uncertain, then covered stock. Goal counts never sum unlike units. Queue-linked estimates remain uncertain when costs are incomplete; no automatic status change or stock spend. Users can open the exact resource editor or expand all 18 module links. No schema migration, dependencies, or game data collection.

### Phase 7.5 — MHO Companion
The public-facing name is now **MHO Companion** with an original MHO wordmark, browser/PWA metadata, Windows launcher, export filenames and documentation. It is an unofficial companion; no affiliation with the game publisher is implied. Player nicknames remain personal. Existing IndexedDB database names, service-worker cache namespace, backup JSON app identifiers, PWA manifest ID and loopback URL remain unchanged for compatibility; the existing private GitHub repository and historical plans retain their paths. No new dependencies or schema migration.

### Phase 8 — separate MHO Database Studio (alpha)
See [source and architecture audit](docs/adr/PHASE8_1_REPORT.md) and [Studio guide](docs/STUDIO_GUIDE.md). A standalone internal UI with bulk CSV/TSV/JSON import, stable IDs, conflict detection, persistent isolated draft, source/entry editing, and local/public-candidate export shares the existing catalog schema with Companion. No new runtime dependencies. Studio runs on a separate loopback port (8766); the Companion remains 8765. Existing player data and schema are unchanged. No live scraping, automatically collected game dataset, user account data, assets from the game, or auto-publishing. Public redistribution is a separate permission/review gate.

### Phase 8.3 — shared Event Center and structured Studio
Catalog v3 adds region-aware event schedules, source links, reward references and independent currency expiry. It remains backward-compatible with v1/v2 imports. Companion shows candidate/verified schedules, local time and UTC, downloadable calendar reminders, and a catalog update diff; individual player records remain separate. Studio supports direct relationship, staged upgrade cost and schedule editing, plus structured CSV/TSV imports. No automated source retrieval, bundled real game dataset, external notifications, or new runtime dependencies. See [report](docs/adr/PHASE8_3_REPORT.md).

### Web-only distribution and catalog release workflow
The project now focuses exclusively on browser web/PWA. Local preview remains supported; native EXE/APK work is discontinued by owner decision. Public portal and private-data player application must use distinct origins. The portal has original HTML guides, calculators, a checklist, production canonical/sitemap configuration, and privacy/about pages; ads are deliberately disabled until account, rights, consent and site approval. The Studio remains local. Catalog release envelopes include SHA-256 integrity verification, not digital signatures. Companion retains up to three previous local catalog versions for confirmed restore; private profiles remain unaffected. Studio review queue identifies incomplete claims and supports typed-name batch import with opt-in unverified entity creation. See [web plan](docs/WEB_MONETIZATION.md).

### Collection-to-database workflow
Hunter collection modules now support explicit multi-selection of catalog entries, and catalog details link back to the relevant collection picker. Unique existing active manual instances can be linked without changing their stats or loadout references; new instances have unknown stats. Ambiguous matches, conflicting/deprecated source records, stale catalog and profile changes block the batch. Duplicate instances remain intentional and separate. This does not bundle private candidate catalog data or change the portal.

### Additive catalog updates
When a local catalog already exists, importing another valid JSON defaults to an additive preview. Identical rows are skipped, new rows are added, and changed IDs or semantic duplicates block the merge. A deterministic local merge version distinguishes the combined data. A separately selected replacement preview remains available for full reviewed dataset releases; original checksum applies only to the incoming file. No network upload or automatic update; profiles and balances are retained.

### Global search
The top bar now provides a local search dialog (Ctrl/Cmd+K on desktop). Results cover all modules, active-profile resources and owned instances, imported catalog names and aliases, and upgrade templates. No cloud search or telemetry. Direct links open resource editors, focused collection entries, catalog details or accessible template stages. Search result groups show up to eight matches; refine the query for further matches.

### UI/UX refinement (web)
The existing 18-module route set now has contextual desktop and mobile navigation, a compact dashboard with direct quick capture, a progress-first account screen, consistent illustrated module headers, clearer guest states, expandable category browsing and compact catalog results. Keyboard skip/focus navigation, stable catalog detail return anchors, and sticky modal headers are included. No new game facts, data schema, database publication, portal changes, or paid dependencies. Automated rendering and release checks cover the implementation; visual and interaction verification on real Android/tablet browsers remains a release gate.

### Field journal visual system
`src/visual.css` is the presentation refinement layer over the existing local-first UI. Dark/light palettes share semantic tokens; navigation, module families and resource categories have distinct tonal accents (never in-game rarity labels). The desktop dashboard puts the illustrated greeting and rank summary side by side, while tablets and phones stack them with readable touch targets. The module mastheads retain the existing original category artwork, and resource and collection cards retain all recorded values and status labels. `npm run test:visual` checks contrast on 120 solid-surface color pairs across both themes, without claiming accessibility compliance or real-browser/device rendering. No extra image downloads, font libraries, data-schema changes, game facts, or changes to the calculator portal.

## Wiki & Calculators (review)
Database → Wiki contains the in-app guide, upgrade calculators and material sources. Calculations can be sent to Upgrade Planner as a local draft.
See [Wiki & calculator implementation](docs/WIKI_CALCULATORS.md) and [Visage data-entry guide](docs/WIKI_VISAGE_DATA_ENTRY.md).
