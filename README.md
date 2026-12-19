# AVENOR — MHO Companion

> Built for myself. Designed for everyone.

An all-in-one, personal-first Monster Hunter Outlanders companion, designed to help track progress, plan upgrades, manage resources and builds, and organize farming, events, and daily activities. This is an unofficial companion project, independent of the game publisher.

- **Current phase:** Phase 1 — Planning & Foundation
- **Target:** Personal Alpha by 18 January 2027 (not a public-release commitment)
- **Distribution:** Personal use first; future sharing requires review of security, privacy, permissions, and game-data rights.
- **Runtime goal:** No paid AI subscription or AI API dependency.
- **Repository:** Private; `main` is the stable branch.

## Documentation

The five v1.0 planning documents are preserved as the original planning snapshot. Their original "repository not yet created" statements describe the state when authored; the repository is now created and Phase 1 work is tracked here.

| Document | Purpose |
| --- | --- |
| [MASTER_PLAN.md](docs/MASTER_PLAN.md) | Product vision, scope, constraints, success criteria |
| [FEATURES.md](docs/FEATURES.md) | All 18 modules and acceptance criteria |
| [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Logical schema and separation of shared catalog / player data |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Proposed local-first architecture, PWA, sync, security |
| [ROADMAP.md](docs/ROADMAP.md) | Schedule, dependencies, testing and handover |
| [TECH_STACK.md](docs/adr/TECH_STACK.md) | Selected core stack and ADRs 01–06; provider/privacy gates |
| [SPIKE_REPORT.md](docs/adr/SPIKE_REPORT.md) | Measured cloud build, unit test and dependency audit; browser test limitations |

## Development principles

- Mobile-first, ID/EN, with offline-capable core features after successful installation/cache.
- MHO facts must be sourced, versioned, and validated. Unknown data is not an assumed value.
- Shared game catalog and private player data are separate.
- Do not commit account data, screenshots, backups, tokens, credentials or unlicensed game assets.
- Do not use bots, cheats, automatic MHO account access, or unauthorized data extraction.
- All 18 modules remain in scope. Data coverage and optional cloud sync must be reported honestly.
- Use short feature branches and review changes before merging into `main` when implementation begins.

## Status and next actions

- [x] Product concept: personal-first, public-ready
- [x] GitHub private repository established
- [x] Master Plan v1.0 planning documents added
- [x] Select core architecture and run a disposable cloud build/storage unit-test spike
- [ ] Review ADRs with owner and verify actual browser/device offline storage, install and service worker lifecycle
- [ ] Define data provenance and catalog conventions
- [ ] Review mobile-first UX before implementation
- [ ] Start implementation, test, and deploy only after relevant gates are met

No application code, database instance, cloud sync service or public deployment exists yet. Core technology is selected in TECH_STACK.md and its cloud build/unit test passed; browser/device tests and provider setup remain open. Cloudflare Pages and optional Supabase are conditional on verified privacy, cost, and owner approval. Track planning work in [GitHub Issues](https://github.com/alfonbayu8/avenor-mho-companion/issues).

## License and sharing

No distribution license has been selected. The repository is private. Future public release and redistribution of game-related data/assets are separate owner decisions.
