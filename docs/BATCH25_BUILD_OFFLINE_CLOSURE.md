# Batch 25 — B15–18 pre-SEO closure checkpoint (2026-12-28)

Base: feat/batch14-finalization-batch24, commit 4856fc4e2da2ac62bc494521368442bd0d6ace5e. No SEO, monetization, deployment or main merge.

## Original Batch 15
- Build-to-target now supports Keepsake, Buddy, Visage and exactly named S0/S1 Apex candidates in addition to existing standard gear. Each progression draft requires an explicit range; an owned item's recorded actual level/rarity is read-only and conflicting input is rejected. At ascension caps, before/after state is explicit. Visage requires quality, current EXP and Sketch counts. Apex requires actual and desired Awakening counts; named S1 material costs and unknown Zenny use the shared calculator. Tempering remains in Apex calculator; Buddy tiers excluded.
- Buddy and Visage use explicit lowest-tier EXP material budgets (Dewberry/Rough Pigment) rather than repeatedly allocating the same stock. No auto consumption, ownership change, or real-game action. These are candidate drafts; incomplete stages stay incomplete.
- Existing target origin format retained; progression-specific keys, stale build revision, active owned status, slot kind and repeated owned-ID checks prevent accidental duplication within the supported bridge. Active/paused originating target blocks further drafts. Standard gear requires a matching gear recipe ID/type at commit. Clone backup remaps origin references. Manual standalone targets without build-origin metadata are still not automatically reconciled.
- Existing weekly journal, energy/AP, resource allocation and farming flows retained. Current/Planned build semantics, compatibility/attribute completeness, full weekly history and source coverage remain partial.

## Original Batch 16
- Bilingual expandable progression forms with disabled invalid drafts, long-label wrapping, responsive grid constraints, explicit actual/target labels and accessible controls; no broad visual redesign claim. Actual mobile/tablet/desktop rendering still needs browser/device QA.

## Original Batch 17
- Offline core remains atomic. Only decorative built-in Wilderness wallpaper is separated into optional pack (174,238 raw bytes, 171 KiB displayed). Content-addressed cache, generated manifest, strict path/size/type/digest validation, explicit download/removal; never removes core/rollback caches or IndexedDB. Missing offline wallpaper falls back to background without blocking core. Other art/reference chunks remain required. Existing installed core/HTTP caches might still contain wallpaper; no total-download, bandwidth or freed-space claim.
- No account/cloud backup/sync, rights clearance, device-native installation or performance metrics provided. Old-version cache pruning deliberately remains deferred. Existing local ZIP/recovery untouched.

## Original Batch 18 and Batch 14
- All existing B14 calculators and season data preserved. No invented facts, no new sources/data quantities. Non-gear recipe drift still manual; exact partial level costs, S1 Apex Zenny/Tempering, unknown gear and Visage values need evidence.
- TypeScript, Vitest 266/266 across 54 files, production build (63 core assets plus optional wallpaper, build 8f2d18fea82ebc0821f2), SW VM, 65-file release artifact/loopback HTTP smoke and 120 palette contrast token pairs passed. Unit tests cover new shared calculator handoff, invalid/archived owned reference, origin guards, duplicates, unknown cost and clone restore; pack tests cover manifest, integrity and exact cache isolation. VM checks optional cache effects and existing core fallback. Native browser and physical device, actual game data, measured performance and full release acceptance remain blocked/unperformed. No production release.
