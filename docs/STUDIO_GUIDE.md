# MHO Database Studio — Phase 8.3 Alpha

A separate, local-only developer tool. It starts with an empty catalog and does not communicate with the game or the player's MHO Companion profile. No scraped dataset, player data or proprietary game assets are bundled.

## Open on Windows
1. Extract the Studio ZIP to a folder on your external HDD.
2. Run START_STUDIO.cmd. It uses Python 3.8+ already installed; no pip, Node or other install is required. Do not install anything on a work PC without authorization.
3. Open http://127.0.0.1:8766/ in the same browser profile every time. Companion stays at 127.0.0.1:8765. The Studio server only serves built static assets on loopback.
4. Keep the launcher open. Ctrl+C to stop. Export the draft regularly: browser storage is not a guaranteed backup.

## Workflow
- Sources: record source ID, title, HTTPS link, observation date, patch and server/region when known. Default rights and verification are unknown/unverified. Do not claim permission or verification without evidence.
- Bulk import: pick a source, load a CSV/TSV or paste a table. Header: kind,name (optional id,aliases). Kind must be a catalog category. Aliases separated by |. New rows start unverified; ID is stable; identical repeated rows are skipped. Different content at same ID or same normalized category/name blocks the whole batch. Explicit review before committing. No source auto-collection yet; use permitted exports only.
- Structured batches: select Relations, Costs or Events; copy the provided synthetic CSV/TSV example. Use existing entity IDs and one source per batch. Costs aggregate by template/stage; quantities may be blank (unknown), not zero. Events use UTC ISO-8601; rewards/expiry can be added in the schedule editor. Batches are atomic and conflict-aware.
- JSON: import a schema 1, 2 or 3 (older drafts migrate in memory) catalog. Merge preserves existing records and blocks conflicting IDs; replace is explicitly confirmed. Unknown references and wrong resource kinds for templates are rejected. Import/private drafts stay on this device; keep originals separately.
- Entries: correct names and aliases, add original descriptions or change reviewed assertions. Existing IDs/kinds are locked to preserve relationships. Relations, upgrade templates and event schedules have dedicated editors. Existing subjects/endpoints are locked; unknown values remain blank. Schedule timestamps must be UTC ISO-8601; region and end time may be unknown. Reward and currency expiry references must be the correct catalog kind.
- Export: choose dataset version. Local export is compatible with current MHO Companion: Game Database → Import dataset JSON → preview/confirm. An existing Companion catalog is replaced, so export the old catalog first. Player records and balances are not rewritten; stable IDs are important.
- Public candidate export is blocked for unknown/restricted source rights, unverified/conflicting/deprecated assertions, incomplete costs, empty datasets and duplicate names. This is only a structural gate, not a legal or factual certification. Review evidence before publishing. Nothing is uploaded or published automatically.

## Source acquisition
The source directory contains links only, not copied content. Official announcements for event schedules and regional news are the first choice. Third-party sources are discovery/verification candidates; no automated fetching without permission/API/license confirmation. No Game8 scraping. Next work: authorized structured feed adapters, richer evidence/review workflow, separate dataset releases, OCR/video feasibility. No screenshots or manual entry requested from Pon now.

## Dev
npm run build:studio (no new dependency)
python3 scripts/package-studio.py --output <path.zip> --source-commit <verified-SHA>
python3 scripts/test-studio-release.py <path.zip>

Regression tests use synthetic data only. Windows launcher and actual browser UI remain manual QA gates.

## Review and release
- Review data: filter the issue queue by category and priority; open the source or editor and export a CSV checklist. A cleared queue is not proof of accuracy or licensing. Status changes still require evidence.
- Structured batch references may be an existing stable ID, `name:kind:Exact name or alias` (resolve existing only), or `new:kind:Exact name` (explicitly create an unverified candidate if missing). Ambiguity, wrong kinds and existing conflicts block the full batch. New rows use the selected source and do not alter existing assertions. Use the correct category; no guessing.
- Export release lokal (SHA-256) wraps a validated v3 catalog in an integrity envelope. Import plain catalog or release JSON back into Studio/Companion. An intact hash does not verify source rights or authenticity and is not a digital signature.
