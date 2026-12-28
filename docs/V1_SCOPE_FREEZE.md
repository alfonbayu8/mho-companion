# Version 1 — pre-SEO feature freeze (2026-12-28)

> **2026-12-29 current decision:** [V1 finalization and owner handoff](V1_FINALIZATION.md) supersedes historical open implementation queues below. V1 features are bounded and implemented; automated QA is checkpoint-specific, data maintenance continues, online Admin login is deferred, public release remains gated. Do not restart completed batches.

Base: feat/pre-seo-data-reconciliation-batch27, 2693b1c019574902b5e9c5ea32066a86dab5d162.
Owner direction: finish the current development phase so the project can move on; stop extending it through indefinite new batches. This checkpoint fixes the first-version scope as a local-first web companion, not a complete or live representation of the game. No SEO, ads, domain, merge or deployment performed. The freeze is a development milestone, not release acceptance.

## Acceptance boundary
| Original batch | V1 feature scope | Remaining non-feature acceptance |
|---|---|---|
| 14 Calculators | All nine previously recorded calculator areas implemented to available data, explicit unknowns, target creation and review. Deterministic review plus manual review for other saved Wiki drafts. | Missing seasonal recipes, exact Apex Zenny/Tempering, Visage/Engraving/partial costs, skill effects and conflicting evidence. |
| 15 Planner | Local inventory, resources, targets, reservations, build-to-target, farming, energy/AP, daily/weekly observations, exchange/reward reference, notes and history available. | No live account/game integration or guarantee of current rewards. Missing database rows stay unknown. |
| 16 UI | All 18 module routes, Royal Hunter palette, themes, ID/EN, dashboard arrangement and visual modes implemented. | Native phone/tablet/desktop, keyboard and responsive visual acceptance and owner review before publication. |
| 17 Local-first PWA | Core cache, optional wallpaper pack, backups, clone restore and local recovery, storage warnings, original placeholder art. | Native install/cache/offline update and performance metrics; release source/asset audit. |
| 18 QA | All specified automated gates passed. | Full native and real-device acceptance not tested; no release approval. |

### Scope decisions / explicitly deferred
- Incremental missing game facts, including future seasons, are a data maintenance backlog, not an endless feature-phase loop. Unknown is not zero and candidate is not verified. Do not claim game-wide completion or silently reuse historical season costs.
- Automatic sync/account/cloud backup, automatic game data/claims, destructive replace/merge restore, more optional packs, and automatic recomputation for saved drafts without complete deterministic inputs are outside V1. Clone-only restoration and manual review remain supported.
- Standard production builds exclude existing in-game character and Visage portrait payloads with no recorded redistribution clearance. Generic original illustrations/placeholder and local Visage imports remain. The original source files and Git history are not deleted or claimed cleared. Full data/source permission and provenance review is still required before public distribution of the repository or application.
- Device QA, accessibility, performance, rights and owner release acceptance are **publication blockers**, not features to invent. Native binary unavailable; cloud browser attempt at local build returned Site Unavailable (403), no deployed preview used.
- Preserve approved existing functionality. Only fix reproducible critical defects or blockers for publication; no new feature batches by default. Next phase can prepare SEO/privacy/monetization in a separate no-publish workflow when expressly requested. Public launch remains gated.

## Implemented at freeze
- Build-time exclusion and byte-signature regression for private portrait payloads. The source reference counts and local data are unchanged. No official asset was added. Production output no longer has the ~470 kB embedded photo chunk.
- Settings displays bilingual V1 limits (local-only, sources/unknowns, portrait exclusion, ZIP backup).
- Saved Wiki draft review displays manual review when deterministic input metadata is unavailable; ordinary manually entered targets are not falsely classified as Wiki recipes. No budget, target or stock mutations.
- Local check: 273/273 tests across 57 files, 18-module route registry, TypeScript + production build (62 core precached assets; c45d44dc2821db88eeec), SW VM, 64-file artifact/loopback HTTP + private portrait byte checks, 120 palette contrast pairs passed. These do not prove native/device acceptance or measured performance.

## Owner clarification — UI/UX
This freeze is superseded for B16 UI/UX by V1_UI_UX_REFINEMENT.md. The owner explicitly requested continuing design work; data scope and release restrictions remain unchanged. Do not consider UI/UX accepted just because routes exist.
