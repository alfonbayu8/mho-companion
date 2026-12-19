# AVENOR | Phase 1 Technology Decisions (ADR-01–06)

Tanggal: 19 Desember 2026. Berdasarkan Master Plan v1.0.  
Status: **stack inti dipilih, build spike dan unit test lulus; browser/device gate, provider setup, dan sinkronisasi belum lulus/dijalankan.** Pilihan ini tidak mengubah scope 18 modul atau menjanjikan kelengkapan data pada 18 Januari 2027. Dokumen v1.0 asli tetap dipertahankan sebagai baseline historis.

## ADR-01 — Stack inti

| Area | Selected | Rationale / boundary |
| --- | --- | --- |
| UI | React + TypeScript strict | Komponen dapat digunakan ulang untuk 18 modul; type safety. Tidak perlu SSR/Next.js. |
| Build | Vite, npm, Node.js 24 LTS | Static output; build cloud, tidak perlu Node pada HP/laptop pengguna. Pin versi package dan lockfile saat scaffold sebenarnya. |
| Routing | React Router HashRouter | Route hash tidak dikirim ke server; cocok static host, reload/offline; tidak mengandalkan rewrite server. |
| Styling | CSS variables/design tokens, responsive CSS, dark/light dan locale ID/EN lokal | Hindari UI framework besar dan dependency lintas network; ikon asli/berizin. Gunakan React component state, context untuk konfigurasi, Dexie live query untuk data; tidak perlu Redux. |
| Local data | IndexedDB + Dexie + dexie-react-hooks | Transaksi beberapa store, query lokal, migration version. Semua query personal profile-scoped. |
| Validation | Zod | Validate runtime payload (unknown, null, finite/integer, range, referential integrity). TypeScript saja tidak cukup. |
| PWA | Web App Manifest + native Service Worker; Node build script generates versioned precache manifest from dist | Vite PWA plugin spike menghasilkan SW tetapi full npm audit menemukan transitive moderate advisories. Native SW alternative build/unit/audit lulus; browser lifecycle masih wajib diuji. Tidak ada plugin PWA dalam baseline sekarang. |
| Tests | Vitest + fake-indexeddb untuk unit/integration; Playwright untuk browser E2E | Test actual browsers/platforms separately; fake IndexedDB bukan bukti native browser. |
| i18n | Local message dictionaries ID/EN; Intl APIs; timezone IANA | Istilah game original tetap tersedia; tidak memanggil API terjemahan. Reset game bukan timezone pengguna. |
| Analytics/map | CSS/SVG original lightweight graphs and schematic map/markers + list view | No map API key or paid mapping service; coordinate facts/asset permissions required. |
| Game data | Versioned JSON catalog + source registry | No external runtime scraper/AI. |
| AI | Build assistance only | No API key, token, or subscription in runtime. |

Rationale: Vanilla JS lebih kecil untuk satu kalkulator tetapi React lebih mudah dikelola untuk 18 modul. Native Android/Flutter menambah toolchain dan distribusi lintas platform; SSR/managed backend tidak diperlukan untuk local-first. LocalStorage bukan ledger; cloud database bukan source of truth untuk local-only mode.

## ADR-02 — Development and CI, tanpa instalasi berat

- Primary: ChatGPT/Codex cloud workspace + existing private GitHub repo. Actual cloud workspace verified Node v24.24.0/npm 11.21.3; see [SPIKE_REPORT.md](SPIKE_REPORT.md). Tidak ada dependency dipasang di laptop Apon.
- Fallback: GitHub Codespaces browser editor on 2-core instance only after owner confirms account allowance/budget. At time checked GitHub Free personal has 120 core-hours per month (about 60 running hours on 2 cores) and 15 GB-month storage. Stop/delete unused codespaces; no paid upgrades.
- GitHub Actions on private repo is metered: current published GitHub Free inclusion is USD 12 compute credit/month and 500 MB artifact storage (not a promise of fixed minutes; actual remaining allowance/account plan unverified). Set stop-usage budget before hosted CI, use manual or narrowly triggered workflow, short timeout, no long-lived artifacts. No Actions workflow/job triggered in this phase. Do not authorize new billing.
- `main` stable; small feature branch + PR when building app; lock package dependencies and Node runtime, `npm ci`, typecheck, test and build, catalog validation, dependency audit before merging/deploy. Use branch previews only with permission. Apon may review or use editor through browser; no laptop toolchain needed.
- Primary development continues even if Codespaces allowance is unavailable; documentation and source stored in GitHub, no ChatGPT API required at runtime.

## ADR-03 — Storage, backup, and local-first

Source of truth for personal mode: IndexedDB only. Public/shared catalog is separate read-only versioned dataset in app build or validated import. Use ports PlayerRepository, CatalogRepository, BackupService and feature use cases. All personal reads/updates constrained by profile_id; unique composite balance key; append-only ledger + cached balance in same transaction; reject negative/unsafe balance and duplicate transaction IDs; atomically validate/commit grouped costs, with compensating correction. Never treat unknown as 0.

Use explicit schema version and migrations; test blocked upgrade, old tabs, restore and data rollback. Backup selected profile JSON (version, created_at, catalog version, provenance references, personal records); validate/preview import, backup existing state, atomic restore/import-new profile. No credential/token/screenshots. Browser data and Cache Storage can be evicted or cleared; request persistent storage if supported but don't promise it; detect quota errors, provide manual exports. Local profile isolation is not encryption/security against someone using the same browser profile.

PWA: install on supported HTTPS origin after first successful download, cache only built app shell and permitted catalog (versioned paths), never cache auth responses/player data; same-origin GET only; do not force an update while editing. New release uses a separate versioned cache, validate precache before activation and do not remove prior cache until safe; test stale tabs/rollback and catalog schema compatibility. Browser/device test is release gate. Scope/cache/name must be safe for base URLs; production default dedicated origin and root scope. Changing origin makes existing browser data inaccessible at new origin: export before migration and import after.

## ADR-04 — Sync deferred, optional Supabase

Do not create cloud database or account, turn on sync, or require login now. Personal Alpha runs local-only; transfer a versioned JSON backup manually between devices. This is not automatic sync and is not multi-device merge.

If owner approves later, use Supabase Postgres + Auth as optional candidate; public plan at check: 500 MB database, up to 2 active free projects, 5 GB egress plus 5 GB cached egress, pause after low activity over a week. Provider availability, account quota, and current terms must be rechecked before activation. No paid upgrade. Use server-enforced RLS and minimal grants on exposed tables, auth.uid ownership plus profile membership, no admin/service-role secret in browser; actual two-user isolation tests, retry/idempotency, conflicts, transactional ledger validation and backup restore before enabling. Local-first fallback remains functional when provider pauses or fails. Review owner consent and privacy notice. No MHO credentials.

## ADR-05 — Static host and privacy gate

Cloudflare Pages Free is chosen for future deployment of static dist with HTTPS and GitHub integration; no backend functions for initial app. Published Free build allowance checked: 500 builds/month, 1 concurrent build, 20 min build timeout. No purchased domain required for pages.dev. Use dedicated repo authorization only if approved. Prefer manual deployment or controlled builds, production `main` only after tests, use stable origin and known rollback. GitHub Pages on GitHub Free requires public repository for Pages; current repository must stay private, so not preferred.

**No deployment yet.** Private GitHub != private web URL. Cloudflare preview URLs are public by default; enabling preview Access protects preview URLs but not production pages.dev/custom domains. Do not treat obscurity or local-only profiles as access control. For genuinely personal/private URL, verify protected access including every reachable preview and production hostname with unauthenticated test and verify PWA offline/cache behavior after auth. If this cannot be achieved at no cost, use private dev preview (temporary) or ask Apon whether an explicitly public static app shell with no personal data, no restricted catalog/assets, no telemetry is acceptable; no public publishing without separate consent. Zero Trust free lists 50 users but this is not proof access configuration is working or available to this account. No Cloudflare signup/integration/billing yet. Allow only game facts and permitted assets in a deployed catalog.

## ADR-06 — Catalog provenance and maintainability

Retain schema conceptual design in [DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md). Stable namespaced IDs, source/version/region/status on facts, verification separate from redistribution permissions. Use schema/version checks and separate checksum/integrity checks; import staging + report + atomic switch; keep prior catalog for rollback. Incomplete prices/stages, conflicting or old data clearly indicated. Apon can manually enter custom/unknown values for own profile; never silently publish that as universal. Add JSON templates/fixtures and validators at Core phase; fixture data must be explicitly synthetic. Start with priorities from Master Plan; no game data gathered/validated today.

## Cost target

Base personal mode: Rp0/month if staying within verified free quotas; static app and IndexedDB need no metered runtime, no domain, no AI or server subscription. Cloud hosting/CI/Codespaces are subject to terms and usage. Optional sync is deferred, not a line item. Never turn on billing without separate permission. Remaining account allowance has not been checked.

## Official references (checked during Phase 1; recheck before setup)

- Node LTS: https://nodejs.org/en/about/previous-releases
- Vite guide: https://vite.dev/guide/
- HashRouter: https://reactrouter.com/api/declarative-routers/HashRouter
- Dexie transactions and migration: https://dexie.org/docs/Transaction/Transaction ; https://dexie.org/docs/Version/Version.upgrade%28%29
- Zod strict requirements: https://zod.dev/
- Web offline, browser storage: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation ; https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- Vitest guide: https://vitest.dev/guide/
- GitHub included usage / budgets: https://docs.github.com/en/billing/reference/product-usage-included ; https://docs.github.com/en/billing/concepts/product-billing/github-codespaces
- GitHub Pages plans: https://docs.github.com/en/pages/getting-started-with-github-pages
- Cloudflare limits / GitHub / preview access: https://developers.cloudflare.com/pages/platform/limits/ ; https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/ ; https://developers.cloudflare.com/pages/configuration/preview-deployments/ ; https://www.cloudflare.com/plans/zero-trust-services/
- Supabase pricing, pausing and RLS: https://supabase.com/pricing ; https://supabase.com/docs/guides/platform/free-project-pausing ; https://supabase.com/docs/guides/database/postgres/row-level-security

## Gate for Phase 2

Stack selection and initial cloud build feasible. No production implementation, hosted preview, live sync, or actual PWA offline claim. Next: owner review of draft UX, then scaffold actual app with synthetic data and reproducible committed tests + lockfile. Browser/device gate (actual Chrome/Safari/Android where applicable, storage, manifest/install, offline, update, migrations, backups) remains open. If a technology fails a gate, document revision; do not hide failure or expand cost.
