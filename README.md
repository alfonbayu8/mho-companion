# MHO Companion

> Built for myself. Designed for everyone.

An unofficial, personal-first companion for Monster Hunter Outlanders. Track hunter progress, manage resources, plan equipment upgrades and builds, and organize farming, events and daily activities.

## Project status

**Active development — Hunter Expedition Atlas / Batch 11 (22 December 2026).** Personal alpha target: 18 January 2027, not a public-release commitment.

| Environment | Link |
| --- | --- |
| Current production | [MHO Companion](https://mho-companion-app.pages.dev/) |
| Latest development preview | [Batch 11](https://e6315c90.mho-companion-app.pages.dev/) |
| Project portal | [MHO Companion Portal](https://mho-companion-portal.pages.dev/) |
| Latest development source | [Batch 11 branch](https://github.com/alfonbayu8/mho-companion/tree/feat/atlas-visage-refinement-batch11) |

The default branch, `main`, preserves the planning baseline; the latest implementation is on feature branches. Preview changes have not been promoted to production. Browser storage is origin-specific: preview and production data are separate.

## Features in development

- Hunter dashboard and profile-scoped progress tracking.
- Resource inventory, currency tracking, upgrade and farming planners.
- Reference Wiki and calculators for weapons, armor, Apex gear, characters, buddies, engraving and Visages.
- Visage collection, set effects, five-slot Set Planner and Album reference.
- Event Center and Notice directory with manually curated schedules and official source links.
- Responsive Hunter Expedition Atlas interface for desktop, tablet and mobile.

## Reference database progress

| Area | Latest development coverage |
| --- | --- |
| Standard weapons | 231/243 indexed paths with complete recipe stages (95.1%); 12 paths / 52 stages missing; these 12 paths were not found in the player’s Season 0 Forge; optional unverified filter |
| Standard armor | 245/245 grouped pieces across 49 sets with recorded recipe stages |
| Apex | 48 indexed variants with Season 0 shared cost model |
| Recipes | 4,606 documented standard gear stages |
| Armor skills | 2,240 skill-by-rarity rows |
| Visage | 56 Superior identities, 91 set memberships, 12 sets, 24 set effects |
| Character | 16 identities (11 SSR, 5 SR), 18 class configurations, 68 named skill/trait summaries |
| Visage Album | 25-level community reference, conditional and post-guarantee odds, interactive catch-up EXP |

Coverage describes the current reference index, not guaranteed live-game completeness. Standard gear crafting and rarity upgrades cost zero Zenny according to player observations; Apex uses a separate cost model. Unknown ingredients and conflicting data remain explicitly marked.

Batch 8 grouped duplicate Visage cards by name and quality while retaining set memberships. Batch 9 records player-confirmed Field Hunt acquisition: ordinary Cost 3/4 Visages come from their corresponding monster; Cost 1 drops are random after defeating field monsters. Selection Boxes are conditional on their contents and quality. Specific seasonal/exclusive sources remain pending verification.

Batch 11 adds manual Rare/Epic/Superior set slots, explicit cost validation and threshold progress; no invented quality-specific data. Interactive Album EXP simulation includes lower-quality catch-up and duplicate handling.

Latest recorded validation: **193 unit tests passed**; build, visual tokens, offline smoke and release checks passed. Batch 11 preview deployed successfully. Direct device testing remains pending.

## Technology and privacy

React, TypeScript, Vite, IndexedDB and PWA architecture; Cloudflare Pages hosting. Local-first, manual player input, Indonesian/English interface and offline-capable core features after caching. No cloud sync, paid AI API dependency, automatic game account access or advertising currently enabled.

## Roadmap

- [x] Product planning and core architecture
- [x] Initial application and preview deployment
- [x] Hunter Expedition Atlas interface
- [x] Standard gear reference expansion and Visage grouping/acquisition rules
- [ ] Remaining weapon recipes and Visage recommendations / quality details
- [x] Character identity and qualitative skill/trait Atlas (Season 0)
- [ ] Validate numeric Character skills, acquisition and base stats; expand Monster, Material, Buddy and Shop reference data
- [ ] Investigation Notes completion tracker (39 monsters × 25 notes reported; requirements pending)
- [ ] Integrate and validate build, upgrade and farming workflows
- [ ] Automatic Event & Notice Sync (official-source discovery, scheduled updates, deduplication, verified countdowns and manual fallback)
- [ ] Final device, offline, privacy and release-readiness QA
- [ ] Personal Alpha, then optional public-release preparation and maintenance

## Documentation

Original planning documents remain preserved as historical snapshots.

| Document | Purpose |
| --- | --- |
| [MASTER_PLAN.md](docs/MASTER_PLAN.md) | Product vision, scope and constraints |
| [FEATURES.md](docs/FEATURES.md) | 18 planned modules and acceptance criteria |
| [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Shared catalog and player data schema |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Local-first architecture and security |
| [ROADMAP.md](docs/ROADMAP.md) | Development roadmap |
| [TECH_STACK.md](docs/adr/TECH_STACK.md) | Architecture decisions |
| [SPIKE_REPORT.md](docs/adr/SPIKE_REPORT.md) | Initial build and storage experiments |
| [Reference database audit (Batch 11)](https://github.com/alfonbayu8/mho-companion/blob/feat/atlas-visage-refinement-batch11/docs/REFERENCE_DATABASE.md) | Detailed coverage, provenance and unresolved gaps |

## Development principles

- Keep shared reference data separate from private player records.
- Source and version game facts; never fabricate missing values.
- Do not commit private account data, credentials, backups or unlicensed assets.
- No bots, cheats or unauthorized extraction.
- Review feature branches before promotion; preserve local user data.

Track work in [GitHub Issues](https://github.com/alfonbayu8/mho-companion/issues).

## Disclaimer and licensing

This is an independent fan project, not affiliated with or endorsed by the game publisher. Monster Hunter Outlanders and related game assets belong to their respective rights holders. No distribution license has been selected. Public repository visibility does not grant permission to redistribute third-party game assets; public-release and asset-rights review remains pending.
