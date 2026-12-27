# Batch 21 — Season 1 Apex Awakening audit (2026-12-28)

Base: feat/season1-recipe-audit-batch20, 63303c2f63cd0d1a96acb3b0e8af76b0de013c9c.

## Implemented
- Corrected the S1 calculator's earlier inferred eight-slot limit. The unlock index reports R14 = 0, R15 = 2, R16 = 4, R17 = 5 unlocked Awakening slots. Apex rarity gates are AR45/50/55 and Season Tempering stages 2/4/6 respectively; these are distinct from regular gear gates. Calculator and UI share the same function; current/target awakening ranges follow rarity, with S0 unchanged. Custom S1 names use the S1 range but remain partial.
- Scorching Crystallite is the reported Season 1 material. Named Accursed series Awakening costs 18 each (90 for all 5); no inferred Zenny cost. Tempering/refining uses the same material but numeric costs, lock-specific rules, roll probabilities and exact prerequisites are unverified. UI uses a conservative planning assumption (5 slots / 0–4 locks), marks unconfirmed quantity null, and never applies historical S0 values to S1.
- A community guide explicitly reports no Zenny to forge S1 Apex. Upgrade/Awakening/Tempering Zenny remain unknown. Existing R14–17 ingredient data from Batch 20 retained.
- Added candidate names/descriptions for 8 weapon-type masteries and 16 weapon-specific Awakening effects; 17 Keepsake-specific effect identity leads, including future/unverified Vitrana. Shown for the selected weapon type; not damage-engine modifiers, roll pool completeness, or availability guarantees. Fated Adventurer has no separately reported exclusive trait. No assets copied.
- Normal Apex reward 12 previously unnamed Awakening material now identified by cross-reference as Scorching Crystallite. Veteran/Apex rewards still unknown. Added Season Tempering stage 6 individual star rewards; total 1,500 Cerulean Light Coins, 200 Scorching Crystallite and 300 Wild Radiance; cosmetic labels remain generic. No simulated repeated farming or automatic grants.

## Evidence
- https://mhobuilds.com/unlocks/ (S1 slot gates and material cost)
- https://mhobuilds.com/season-1/apex-weapons/ (weapon and hunter-specific awakening identities/effects)
- https://mhobuilds.com/apex-weapons/ (explicit S1 no-Zenny forge note; other listed costs are S0)
- https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-challenge (material purpose, S1 Normal reward)
- https://gamewith.ai/monster-hunter-outlanders/en/articles/season-tempering (Stage 6 rewards)
- https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-weapons (S0 only; conflicting 16 vs 18 Lucent Crystallite Awakening cost is not resolved nor applied to S1)

All are community-reported, not client verified. Opening dates disagree; no claim of current live S1 Apex availability. Unknown != zero. No deploy.

## Remaining highest priorities
Exact S1 Tempering costs per lock, probability and prerequisite/lock rules; Zenny for upgrade/awakening/tempering; older equipment R15–17; monster drop sources and current weekly rewards. No screenshots requested from player. Native device testing pending.
