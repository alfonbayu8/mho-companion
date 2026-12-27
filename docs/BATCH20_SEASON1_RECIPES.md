# Batch 20 — Season 1 recipe audit (2026-12-27)

Base: feat/season1-priority-data-batch19, 55a8d63942ccbfc57af330e9f8dd41bdfc2ca148.

## Changes
- Reviewed interactive cumulative rarity-cost tabs for all 29 standard S1 weapon pages, 35 individual armor piece drawers across seven sets, and eight Accursed Apex series pages (default displayed elemental variant). Derived **per-stage** quantities by subtracting the preceding cumulative total. The community site's source-data banner dates its game data to Dec 22; this is not a player-client verification or a claim that R17 or event monsters are currently available.
- Standard weapons: R15/16/17 require respectively Wild Edge 12/15/20, 4 of each corresponding Wyvern Gem, and the individually checked two species ingredients (4 each per stage). Craft R14 retains its three materials. All 29 paths now have four material stages.
- Armor: individual forge recipe for every piece; 4 Hunter's Jade VI at R14; per-stage Wild Radiance 4/5/6 and 4 of the relevant gem per slot (head, chest/arms, waist/legs). Each individual repeated species-material quantity validated against its three deltas. Mad King's Dominion uses one Ruger Aidal Radiant Gem at craft only. The seven R14 five-piece aggregates reconcile with prior sources. All 35 paths now have four material stages.
- Accursed Apex: each of eight series shows 12/15/20/30 Radiant Blaze Crystal at R14/15/16/17 respectively, craft needs one Incandescent Gem. 77 Blaze Crystal total from craft through R17. Other elemental variants remain shared-series candidates, not individually verified; Awakening, Tempering, Zenny and availability remain incomplete. No historical S0 costs are applied to S1.
- All 64 standard paths exposed in existing S1 calculator/build-to-target flow and catalogue, without replacing historical S0 recipes. Zenny remains null because not displayed, so full plans remain incomplete. Older R14 paths outside these new entries are not extrapolated.
- Added separate community-reported S1 Umbral Apex Normal first-clear / ticket rewards and Hunting Power, Veteran R14 and Apex R16 unlocks. Awakening reward amount shown as 12 with its name unknown; Veteran/Apex reward amounts remain null. Opening date has conflicting sources and no schedule is asserted.

## Source anchors
- https://mhobuilds.com/armor/dodogama/ (individual-piece details and R14–17 cost controls), analogous existing set URLs in src/season1Reference.ts.
- https://mhobuilds.com/weapons/gama-cannon-vi/ and individual weapon URLs in src/season1Reference.ts (R14–17 cumulative controls).
- https://mhobuilds.com/weapons/irascible-termagant-accursed/ and seven other Accursed series pages.
- https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-challenge
- https://mhobuilds.com/unlocks/

## Remaining
Exact Zenny, older S0 gear upgraded in S1, unreleased radiant gear/material availability, Apex awakening/tempering, higher-difficulty rewards, monster drop methods, season activities and shops, exact Keepsake/Buddy progression, investigation/core and native device QA. Do not gather the same 64 paths again; only revisit if patch changes. No deploy.
