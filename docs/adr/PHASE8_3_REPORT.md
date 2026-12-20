# Phase 8.3 — Event Center and structured data Studio

Catalog v3 extends v2 with shared event schedules, nullable UTC start/end and region, rewards and independent currency deadlines, source and verification status. Legacy catalogs remain importable without rewriting player storage. Companion previews catalog additions, edits and removals and rejects a stale revision or kind change. Calendar and personal progress are deliberately independent; downloadable ICS reminders are not a notification delivery guarantee.

Studio now includes editors for relations, costs and schedules and CSV/TSV batch ingestion, with stable IDs, explicit unknown values, and atomic validation. Public candidate exports remain blocked until source rights and factual verification are reviewed. No automatic collection or public release of new game data. A separate local candidate file is not part of this repository or packaged builds.

Verification: automated model/schema, storage, SSR, build, service worker and HTTP/package smoke tests. Native Windows/browser/tablet and calendar application integration still require manual QA. No player profile migration, new runtime dependency or public deployment.
