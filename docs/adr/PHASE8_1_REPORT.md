# Phase 8.1–8.2 — database architecture, source audit, separate Studio alpha
Date: 2026-12-20 (WIB).

## Baseline
- Companion has 15 generic catalog kinds, source provenance/redistribution and verification flags, stable IDs, relations and v2 upgrade templates. IndexedDB isolates a global catalog from player profiles. Existing backups and player schema are untouched.
- Historical reference candidate: 41 entities, 16 relations, 5 sources (rights unknown), 1 unverified upgrade template. Not embedded in the app; not approved for public redistribution. Repository has become public; owner should review visibility and history, not assume removing files revokes prior copies.
- Main currently contains planning documents; feature branch is active. No change to repository visibility, default branch, licensing or published releases. Current tracked historical candidate is not edited or expanded.

## Source discovery (links only, access/redistribution not established)
| Source | Use | Policy |
|---|---|---|
| https://monsterhunteroutlanders.com/en/news.html | Official event/patch notices | reference-only; no confirmed reusable API, check regional deadlines |
| https://monsterhunteroutlanders.com/en/news.html?id=1651 | Official S1 notice index | release timing; verify actual notice/region |
| https://www.garena.sg/news/XFR3UH | Official SEA announcement | primary regional reference |
| https://gamewith.ai/monster-hunter-outlanders/en/items | Large item/material and drop index | secondary data, no confirmed bulk permission |
| https://mhotier.wiki/patch-notes/ | Community patch/event index | secondary |
| https://mhotier.wiki/terms/ | Community terms | no confirmed data license |
| https://mhoutlanders.net/copyright/ | Community copyright notice | original articles and game art explicitly protected |
| https://mh-api.com/en/about | Candidate community API | Outlanders coverage/license not confirmed; don't assume |
Game8 MHO direct source/API not confirmed; game8.jp returned a robots restriction during discovery. Do not circumvent it or assume unrelated Game8 domains' terms apply. No access to private game endpoints, accounts, decrypted assets, proprietary images, or live scraping implemented. Factual names/amounts require source and independent review; protected prose/art not copied. No new game dataset is distributed.

## Architecture
One repo, separate UI builds. Studio entrypoint in studio/, compiled to dist-studio; source shares src/catalog.ts with Companion. Own loopback 8766 + own Dexie database, no access to player origin 8765; no API key. Studio's local draft has optimistic revision, atomic validation, CSV/TSV and v1/v2 JSON import. Same-ID exact matches skip, conflicting IDs or semantic duplicate category/name block; preserves previous draft. Source and entity editor preserve IDs, unlock no game content. The output is current v2 JSON via explicit export. Claims of rights/verification are manual, public candidate gate rejects missing permission/unverified assertions/incomplete upgrade costs. Feature branch only; no auto-publish.

## Phase 8 next
1. Source acquisition permission and structured data/feed discovery. Prefer documented/licensed API, permitted exports, original factual observations. If not available, source-index and targeted local recording rather than bulk copying. Explicitly confirm region, version, licensing and evidence.
2. Add relation and stage-cost editors, field evidence/patch scopes, change review and rollback, per-entry permission tracking. v3 only after migration tests.
3. Event Center: typed UTC start/end, region, announcement URL, event type, reward and currency expiry. Separate shared schedule from personal checklist/claims; unknown time remains null. Deadline preview in WIB/local time. No assumption about start time from date.
4. Separate dataset update manifest/version/hash, approval and rollback; HTTPS public artifact only with permission. Offline fallback, no automatic private data sync. Keep app/Studio independent across web/Android/Windows.
5. Test actual local video/OCR workflow only when coverage gaps known; ask user for targeted recording, not hundreds of screenshots. Prioritize Season 1 event/upgrade/stock data for next update over rushing APK/EXE.

## Verification
81 automated tests across 18 files; existing Companion build and release/worker smoke passed; Studio build/typecheck passed. Studio ZIP will be tested via loopback server; native Chromium executable unavailable in test environment, so device/browser visuals and actual Windows launcher remain QA gates.
