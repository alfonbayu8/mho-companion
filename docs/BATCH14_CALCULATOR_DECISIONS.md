# Batch 14 — Calculator decisions

## 14.1 Weapon Calculator — approved 2026-12-24
- Select weapon type and exact weapon identity, ownership, current rarity and target rarity.
- Include initial crafting only if not owned; otherwise sum remaining upgrade stages. Standard weapon Zenny is explicitly zero.
- Display material acquisition sources and allow saving the calculation as a Target.
- Provide two switchable result views: Total Material (aggregate requirements) and Per Tahapan (individual craft/upgrade stage requirements). Both derive from the same calculation and preserve selection state.
- Missing stage costs remain unknown/incomplete, never silently zero. Do not present illustrative material quantities as game facts.

## Next review
14.2 Armor Calculator. Subsequent decisions must be appended after owner approval.

## 14.2 Armor Calculator — approved 2026-12-24
- One to five distinct slots, mixed sets, independent ownership/current/target rarity; skip craft if owned; standard Zenny zero.
- Three views: Total Material, Per Armor (expand rarity stages), Skill & Set Effect (current versus target skills, caps and activation). Preserve inputs; save as Target.
- Owner correction: ordinary Armor set effects use 2 pieces, not 4. Visage retains separate 2/4 rules. Radiant Diablos 3-piece community candidate remains unresolved. A 2+2+1 combination may activate two distinct 2-piece effects.

Next review: 14.3 Apex Calculator.

## 14.3 Apex Calculator — approved 2026-12-24
- Separate crafting, rarity upgrade, Awakening and optional Tempering; independent current/target selections subject to actual prerequisites. Total Material and Per Tahapan views; save as Target.
- Season 0 R9–14 historical costs preserved. Owner flagged increased Season 1 cap; community patch summaries corroborate R17 for standard weapon, armor and Apex, with R15–17 temporary and reset to R14 at season end. Exact S1 recipes, eligibility, refunds and costs require validation. Season-aware configuration proposed; do not hardcode R14 or extrapolate costs. Apply season review to 14.1 and 14.2 too.
- Sources: https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update ; https://tooltip.gg/monster-hunter-outlanders/season/ . Secondary evidence, not direct official verification.

Next review: 14.4 Character Calculator.

## 14.4 Character Calculator — approved 2026-12-24
- Inputs: character, exact current level and exact target level (1–80 under current rules), not stage ranges. At ascension boundaries 20/30/40/50/60/70, expose before/after Ascension independently for current and target. Infer completed earlier ascensions from level. Allow same-level before-to-after Ascension-only calculations; reject backwards progression.
- Internally derive ordered leveling and ascension stages. Partial-level costs require verified per-level data; do not prorate range totals without evidence. Unknown costs remain explicit.
- Results: Total Material, Per Tahapan, Replenish (3:1 with inventory), Save as Target. Engraving separate. Target boundary Ascension is included only if target is after Ascension.

Next review: 14.5 Buddy Calculator.

## 14.5 Buddy Calculator — approved 2026-12-24
- Exact current and target level and before/after Ascension at applicable boundaries, consistent with Character Calculator. Derive stages internally; validate actual Buddy rules and costs independently.
- Results: Total Material (Zenny, Berry, Corn/Acorn), Per Tahapan, Replenish, Save as Target. Unknown costs explicit.
- Owner explicitly excludes current/target Tier, duplicate requirements, Tier-only targets and Core Effect comparison from the calculator because duplicates are difficult to obtain, particularly SSR. Preserve existing Tier 0–2 Core Effect reference data in Buddy Wiki/catalog, not as calculator inputs.

Next review: 14.6 Engraving Calculator.

## 14.6 Engraving Calculator — approved 2026-12-24
- Select character and current character level. Five branches: Skill Boost, Ultimate, Elemental Specialization, Core Passive, Core Attribute.
- Use exact named in-game engraving ranks for current and target, never manual percentages. Owner example: Fated Core Attribute Crit Rate I–IV (IV max). Support independent subpaths including multiple level-80 Skill Boost paths; do not flatten into a single linear track.
- Full mode targets max across all paths; Custom mode selects paths and exact targets. Completed nodes excluded; show level locks and allow future planning. Respect actual dependencies. Optional progress percentage derived from completed nodes.
- Total and per-branch/stage costs (Zenny, appropriate Engraved Gem, Resonance Crystal), unknown costs explicit, Save as Target.

Next review: 14.7 Visage Calculator.

## 14.7 Visage Calculator — approved 2026-12-24
- Three calculator modes only: Leveling (exact current/target levels, EXP, Pigments, duplicate EXP and Zenny), Sketch (individual completed/target sketch nodes), Reshuffle (number of attempts, quality-specific Brush and Zenny; no guaranteed stats). Multi-Visage supported for Leveling and Sketch; aggregate and per-item/stage results; Save as Target. Respect unlocks and verified costs/refund rules; unknowns explicit.
- Album is separate from the three calculators, a reference based on current Album level (1–25) showing quality probabilities. Album EXP only from newly acquired name+quality; duplicates zero. Do not treat Album as a material upgrade calculator or promise farming counts. Preserve existing album reference data.

Next review: 14.8 Replenish Calculator.

## 14.8 Integrated Replenish System — approved 2026-12-24
- Replace standalone Replenish calculator with shared conversion engine embedded in relevant calculators and Target/Farming. Show gross requirements, stock, optional conversion recommendations and residual deficits. Support manual stock input or Inventory.
- Character Dew/Amber and Buddy Berry/Ascension chains 3:1; Engraving Primal Engraved Gem to Blazing/Torrent/Thunderclap/Frostbound/Dragoncursed 1:1; Resonance Shard to Resonance Crystal 10:1. Owner approved these rules; retain source provenance and validate direction/eligibility against game data. Season 1 monster conversion ratios pending verification. No assumed reverse conversions.
- Protect direct material requirements and other target allocations; no double counting shared inputs, no automatic stock mutation. Explicit confirmation of actual in-game conversion required before inventory ledger changes. Unknown rules not offered as actionable conversions.

Next review: 14.9 Calculator–Target integration.

## 14.9 Calculator–Target Integration — approved 2026-12-24
- All calculators may save optional named targets with Low/Normal/High priority, identity, initial/desired progression, material and Zenny requirements, stage breakdown, recipe version and season. Multiple editable targets; local persistence and profile isolation. No automatic inventory deduction on save.
- Refresh deficits when inventory changes; actual upgrade progress changes only on user update/confirmation. Flag recipe/season changes and require explicit reconciliation rather than silently changing saved target costs.
- Detailed priority allocation, completion and farming workflows deferred to Batch 15.

## Approval gate
All nine Batch 14 concepts approved by owner on 2026-12-24. Implementation and tests pending; do not mark code complete. Read this file before Batch 14 implementation. Earlier Next review lines are historical.
