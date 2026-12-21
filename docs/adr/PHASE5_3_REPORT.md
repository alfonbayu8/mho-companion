# Phase 5.3 — Daily-use integration and readiness

20 December 2026 | development branch.

- M03/M04: per-profile optional resource favorite; pinned resources sorted first, favorite filter, Dashboard favorites (up to four) and direct resource editor deep link. Profile and backup ownership preserved. In-editor concurrent balance updates now invalidate the original adjustment preview instead of using a newer prop as stale-write guard.
- M10/M11: queue-linked farming goals created or edited directly from minimum-deficit rows. Live target follows total active queue requirements, uses current shared balance without a second reservation, propagates incomplete-cost uncertainty. Manual fixed-stock goals remain independent; one active queue goal per resource. Farming record link opens correct resource editor. Old v4 backup without optional favorite/goal_mode fields still accepted.
- M18: origin storage usage estimate, persistence permission status and explicit request, standalone mode/service worker control indicators; no false offline-ready claim. Stale file selection results ignored during backup preview.
- New release artifact + loopback HTTP smoke script (no external listener or dependency) checks emitted assets byte-for-byte, manifest icon dimensions and exclusion of private dataset. QA checklist prepared for actual browser/device.
- 34/34 tests, production build, SW VM smoke and artifact/HTTP smoke passed; native Chromium executable still absent so actual browser/device and installation tests pending. Initial JS about 502 kB minified (~154 kB gzip), Vite chunk-size warning noted; optimization remains possible.
- No deploy, merge, paid tooling, user account data or game client interaction. Game catalog and unverified candidate costs unchanged.
