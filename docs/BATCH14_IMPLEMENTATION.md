# Batch 14 — implementation checkpoint (2026-12-26)

Base: 2986e3f5cf95d1af0495370fe7de2a48fa0f4e1e. Branch: feat/calculator-integration-batch14.
This is a working development checkpoint, not a production release or a claim of complete verification.

Implemented:
- Exact Keepsake/Buddy levels and cap before/after Ascension, including same-level ascension. Full-range data retained; partial ranges cannot be prorated and show unknown costs.
- Buddy food labels follow the owner's Hunt Request submission, with legacy names resolving to the same inventory identity; existing records are not renamed or merged automatically. Tier/duplicates remain reference-only.
- Result tabs, gross stock/deficit, optional manual free stock, non-mutating Replenish 3:1/1:1/10:1 and residual simulation. Direct needs and queued requirements protected; unknown stock blocks unsafe conversions.
- Gear season selector: S0 historical recipes, S1 candidate R17 with missing R15–17 and all historical S0 stages marked incomplete for S1. Armor current vs target skill/set comparison. Apex historical awakening/tempering max retained, S1 prerequisites unverified.
- Independent named engraving paths, full/custom targets, per-role ultimate names, element/core gem selection, level locks. Core Attribute stops at IV per owner; community V explicitly noted. Exact extent/dependencies of the two level-80 skill paths not fully established.
- Separate Visage Leveling/Sketch/Reshuffle, known manual duplicate EXP budget, target Sketch count, existing Album separate; no assumed stat outcomes. Candidate leveling/Sketch charges remain.
- Optional named draft, tier priority, versioned stage snapshot, season field, profile checks, no automatic stock spending. Existing targets without metadata remain readable.

Evidence:
- https://www.gacha.gg/monster-hunter-outlanders/planner and https://monsterhunteroutlanders.cc/tools/planner/ independently publish whole-range Keepsake totals, corroborating the old candidate table but not per-level prices. Both report Aqua Dew at 60–70, which conflicts with owner's Mystic Dew report; unresolved. Distinguish actual EXP (owner) and material units.
- https://gamewith.ai/monster-hunter-outlanders/en/articles/buddy-level-up-guide and https://mhohub.com/buddies/ support Berry EXP and Ascension materials per stage; final Buddy ascension quantity appears in client-reference table, Zenny remains candidate. Owner names override regional guide labels.
- https://mhobuilds.com/guides/engraving/ lists Core Attribute V, while owner reports IV cap; do not assume V. https://mhobuilds.com/hunters/fated-adventurer-long-sword/kit/ lists IV and V–VII Skill Boost costs; https://gamewith.ai/monster-hunter-outlanders/en/articles/engravings-guide identifies two distinct Lv.80 upgrades. Additional separate ranks beyond recorded values remain unknown.
- https://gamewith.ai/monster-hunter-outlanders/en/articles/ecological-rank-guide corroborates Marathon Hunt V at ER10 and Hunt Request gates; all other gates need separate verification. Data not silently changed.

Validation: 218/218 tests, 41 files; TypeScript, Vite build, precache (53 assets), service worker VM smoke passed. This was not a physical-device/native-browser QA. Vite warns about Wiki chunk >500 kB; optimization queued B17. No deploy/ads/sync changes.

Remaining: confirmed per-level data, exact seasoning recipes and unlocks, additional engraving rank costs/tree, duplicate feeding charges/overflow, and source rights. Target reconciliation warning is manual, not yet automatic season-diff. Replenish actual ledger commit and full planner integration belong to B15. Further acceptance B18. Do not mark data 100%.

## Closure audit (2026-12-28)
See [BATCH24_B14_FINALIZATION.md](BATCH24_B14_FINALIZATION.md) for the current nine-area acceptance matrix. The original Batch 14 implementation has advanced through the subsequent checkpoints: standard gear source-backed candidates, S1 Apex Awakening and material recipes, automatic standard gear target recipe/season review, S1 rarity gates, Visage feed XP budgeting and Yumia attribute mapping. Data verification and native acceptance remain incomplete. The prior notes are historical.
