# MHO Wiki & calculation workflow — review draft
The Wiki is a sub-route inside the existing MHO Companion PWA, rather than a separate calculator portal. The 18 main module IDs are unchanged. Browse without a profile; save calculations only to the active local profile.

## What's implemented
- **Weapon:** regular craft and rarity upgrade from selected current state (including skip craft), Apex R9 through R14, optional Awakening/Tempering budgets. Regular gear recipes require reviewed costs; the Radiant Shattercryst+ VI starting rarity R11 is a player-reported lead, with costs still unknown. Apex craft Zenny is unresolved, not zero.
- **Armor:** up to five distinct slots, separate craft/current/target rarity, aggregate materials; exact-rarity armor skill and two-piece set counter.
- **Character / Buddy:** seven leveling intervals and six Ascension transitions (13 total). Select the exact boundary before or after Ascension. Intermediate per-level costs are not yet supported. Character 60–70 Dew tier is disputed; current plan preserves the user's Mystic Dew lead with unknown quantity and displays the competing Aqua Dew candidate in the guide. Buddy 60–70 and 70–80 Zenny and EXP are player-reported; earlier rows and berry EXP need validation. Candidate total Buddy EXP sums to 287,800, not the previously discussed 287,000.
- **Engraving:** 5 branches, 28 nodes, unlock levels, completed node count, elemental gem selection, remaining 100% target. Cost candidate based on the previously discussed Fated HBG / Luka references, not universal across characters.
- **Visage:** quality-specific EXP and Zenny candidate table, four pigment types, partial current-level EXP, up to five upgrade goals, Sketch with two matching brushes every two levels, optional Reshuffle budget (10 matching brushes and 20k/40k/80k Zenny). Reshuffle results are random, with no locks. This implementation conservatively budgets Reshuffle only when five Sketches are complete; confirm actual unlock rules. Zenny proportional to remaining EXP is a review candidate; game rounding and EXP overflow are not verified.
- **Visage Set Planner:** core plus four supports, maximum total cost 12, cost 1/3/4, mixed quality allowed; core counts toward 2/4 thresholds, and Kushala Daora's Tempest uses 1/2 thresholds. All reached thresholds display; no effect invented. **Build Library** filters weapon and attribute, sums only recorded armor skills capped at the recorded maximum; no theoretical damage output.
- **Farming:** sources and minimum deficits from known stock and active target queue; unknown stock remains unknown. No random drop rates, guaranteed number of hunts, or completion ETA. Existing Farming Planner manual rates remain user-entered estimates, not game predictions.
- **Replenish:** 3:1 upward conversion in four supported material families, only surplus from known stocks after direct demand. Invalid/unknown family and incomplete existing queue block conversion recommendations. No automatic conversion, purchases or stock deductions. Pigment/berry budget uses known stock first, then smallest unit; not a proven optimal or game-accurate rounding algorithm.
- Save as local draft target(s) atomically using existing Upgrade Planner. Duplicate same-name/same-kind resource matches are rejected rather than merged silently. New resources have unknown balance. No new server, paid dependency or telemetry.

## Verification
Player-observed mechanics and costs, candidate figures from prior discussion and unresolved conflicts are labeled separately. **This is an engineering draft, not a verified game database.** Source hints need in-game confirmation. No exact recipe, drop quantity, skill effect, recommendation or patch claim is inferred from missing data. For each new entry record source, patch/region where known and verification status; distinguish unknown (null) from explicitly observed zero/no effect.

## Supplemental Wiki dataset
Open Database → Wiki → Manage local Wiki data. Import a JSON file with format `mho-wiki`, schema_version 1. Review entry counts before replacing the independent supplement; no profile data or the Game Database catalog gets replaced. Export current data or an empty template there. File size limit 5 MiB. IndexedDB persists offline. **The existing profile and workspace backup formats do not contain the Wiki supplement; export the Wiki JSON separately.**

See [Visage data-entry guide](WIKI_VISAGE_DATA_ENTRY.md) for the collection format and JSON structure. Keep personal account data out of the public repo. Data gathered in notes/spreadsheets can be converted later; use original descriptions, factual numbers and permitted/public sources rather than bulk copying third-party text or screenshots.

## Next data priorities
1. Visage item identities and cost/core/set effects, sources, main/sub recommendations.
2. Regular Weapon and Armor recipes for every rarity step, exact skill caps and set effects.
3. Character/Buddy EXP/Ascension costs and conversion tiers; reconcile disputed data, confirm current patch.
4. Engraving costs per character and Apex material sources/season restrictions.
5. Visage per-level XP, per-step Zenny Sketch, reroll rules, and stat ranges.
6. Populate curated builds; continue to omit damage calculations until formulas are available.

## Atlas UI improvements
The Wiki home now focuses on Visage Atlas (collection and set planner), with separate Build Library and Farming links, illustrated guide covers and calculator entry from Upgrade Planner. Visage has Collection, Guide, Upgrade Calculator, Set Effects and Set Planner views. Other calculators have separate Guide and Calculator views, preserving inputs while switching. A photo-based collection gallery offers search across names, sets, core effects and acquisition sources, quality/cost/set filters, detail dialogs, and an explicit new-calculator action. The five-slot Visage board features a cost meter and independent core/set effect summaries. No placeholder photo is used as a real Visage image.
The supplemental illustrated bundle, stored in IndexedDB separately from player data, can be exported with photos. See the Visage data-entry guide for review and conversion. A saved calculation remains latched until the user explicitly prepares another draft; queue updates cannot silently re-enable the Save targets button.
