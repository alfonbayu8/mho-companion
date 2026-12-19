# AVENOR Phase 1 — Technology feasibility spike report

Date: 19 December 2026. Disposable cloud workspace experiment, not the app and not a deployed website. No user device software installation, personal data, real MHO dataset, GitHub Actions run, Codespace, external hosting project, or cloud account was used. The test source was scratch-only; the actual app scaffold must commit its own equivalent tests and lockfile.

## Tested compatible versions in spike (actual npm install with exact versions)

| Package/runtime | Version |
| --- | --- |
| Node | 24.24.0 |
| npm | 11.21.3 |
| React / React DOM | 19.3.1 |
| TypeScript | 7.1.2 |
| Vite | 8.4.4 |
| @vitejs/plugin-react | 6.3.1 |
| react-router-dom | 7.18.8 |
| Dexie | 4.4.7 |
| dexie-react-hooks | 4.4.0 |
| Zod | 4.6.7 |
| Vitest | 5.1.2 |
| fake-indexeddb | 6.2.9 |
| @types/react / @types/react-dom | 19.3.4 / 19.3.0 |

These are observed compatible versions in the isolated test, not a permanent promise of security/latest versions. Pin a reviewed compatible lockfile during the production scaffold, rerun npm audit, unit/browser tests and build. Avoid forced upgrades.

## Experiment A — Vite PWA plugin

- vite-plugin-pwa 2.0.0; TypeScript strict check and Vite build passed after correcting test code typing and HTML structure.
- Generated manifest, sw.js and Workbox precache (8 entries); JS application chunk 446.54 kB (138.22 kB gzip).
- Vitest 1 test passed (multiple assertions).
- Runtime npm audit reported zero findings. Full dependency audit reported 4 moderate findings through dev dependencies: glob, minimatch, workbox-build, vite-plugin-pwa. No high/critical recorded. Initial build emitted deprecated glob warning. Do not use this plugin baseline unless dependency issue is resolved and reviewed.
- Browser launch failed: existing Chromium wrapper could not find actual executable; Playwright Chromium headless shell download returned HTTP 403. No browser test executed. This is an environment limitation, not a proven app defect or a passed browser test.

## Experiment B — Native Service Worker (selected)

Removed vite-plugin-pwa / Workbox build dependency; generated simple versioned native service worker from a Node script after Vite build. React HashRouter, fake IndexedDB and Zod test retained. Manifest + two synthetic placeholder icons; root scope. No production route, branding, real data or production update UX.

Observed final commands/outcomes:
- `npm run build` (tsc --noEmit, vite build, node scripts/generate-sw.mjs): exit 0. Manifest, icons, shell and JS generated; cache keyed by content hash; 6 precache paths (including root/index).
- `npm test` (Vitest): 1 file, 1 test passed. Single combined test asserted 200 synthetic gem credit; rejected overdraw and duplicate transaction; one ledger entry, profile B empty; invalid schema and inconsistent balance backup rejected; valid backup restored as second profile with 200 and one entry.
- `node --check dist/sw.js`: exit 0.
- `npm audit --json`: 0 info, low, moderate, high, critical findings at check time. Not proof of no security bugs.
- JS chunk 443.97 kB (137.18 kB gzip). Prototype only; not the size of 18 modules or full catalog.

## Explicitly not verified

- Real IndexedDB behavior, service worker registration/control, installed PWA across Android/desktop/iOS, offline close/reopen, cache migration, device storage eviction, cross-tab update, performance on Apon devices.
- Full application, rollback across all tables, real data, cloud sync, hosting, two-user server isolation; no code merged into actual application.
- Real browser test suite blocked before browser launch; attempted download failed. Test fixture cannot substitute for real PWA tests.
- Hosting and free quotas based on provider documentation, not account billing/remaining allowances, provider terms may change.

## Re-test after UI/core scaffold

1. Commit package.json + lockfile, versioned manifest and build/test scripts; pin Node 24 LTS, run npm ci / typecheck / unit tests / npm run build / npm audit in cloud; save successful logs.
2. Test actual Chromium/Firefox/WebKit as available (Playwright) and Apon Android Chrome, Mi Pad 6 and work laptop browser. Use synthetic profiles. No need install development tools on Apon devices.
3. First visit online, check manifest and service worker; write record; close/reopen offline and reload; add offline record and validate ledger; route navigation offline; restore valid export into empty profile, reject malformed data without mutation; re-open after version migration; check bad network/quota and cache update prompt.
4. Verify deploy URL and unauthenticated access policy before personal/public release; app cannot claim offline or cloud sync complete until appropriate gates pass.

See [TECH_STACK.md](TECH_STACK.md) for decisions and source references.
