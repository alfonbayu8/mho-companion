# Phase 6.1 — Expedition journal UI

Date: 20 December 2026. Development branch; no deployment or merge.

## Decisions
- A distinct editorial fantasy mood: new original expedition artwork, warm gold accent, serif hero title, existing category illustrations, asymmetrical gallery and subtle pointer feedback. Reuse category images rather than import unofficial game artwork. All images are decorative, optimized local assets with no third-party runtime requests.
- Dashboard is a practical overview: real account ranks/EXP, favorites-first stock with deep links, first priority target from the existing allocation queue, count of distinct resource types covered (not a sum of incompatible units), configured checklist periods, earliest active unclaimed event, active farming count. Unknown values remain unknown, and uncertain upgrade coverage is not shown as a definitive percentage.
- Search across all 18 registered module routes, including ID/EN names and descriptions; six quick links before entering a search. Hunter and Planner hubs use featured + compact tiles. Existing screen headers receive themed artwork through the module registry. Tablet portrait (840–1023 CSS px) uses bottom navigation; larger desktop/landscape uses sidebar. Mobile remains single-column focus, two-column supplies/gallery where space permits; light/dark and reduced-motion support retained.
- New dashboard is lazy-loaded. Storage, schemas, profile boundaries, catalog and export format unchanged. Personal data remains manual/local.

## Verification
- 38 tests in 9 files passed, including 4 new model/server-render smoke tests (query, null vs zero & focus, explicit resets/event sorting, guest CTA).
- TypeScript and Vite production build passed; generated SW VM smoke passed; loopback artifact HTTP smoke passed (20 files; 19 precached, private catalog excluded).
- New WebP is 1200×800, 124,374 bytes. Main JS chunk about 499 kB minified (~153 kB gzip), dashboard lazy chunk about 10 kB (~3.5 kB gzip).
- Real browser/visual QA NOT performed: Chromium wrapper present but executable missing. Actual HP/Pad 6 layout, installation and offline interaction remain pending; manual QA criteria in `docs/QA_CHECKLIST.md`. No public host or deployment created. Remain draft alpha.
