# V1 maintenance — Season 1 equipment reset (2026-12-28)
Base: feat/v1-adfree-launch-prep @ 30d2e697f470cdbd8a83a5c29e1c104464d432ed. Owner requested continuing priority maintenance; no new feature batch, deployment, ad integration, or publication.

## Evidence and rule
- Owner reports R15–17 applies only to Season 1 and returns to R14 at the season transition. [Community season overview](https://gamewith.ai/monster-hunter-outlanders/en/articles/season-1) corroborates applicability to standard weapons, armor and Apex weapons; Zenny compensation depends on rarity and number of items.
- [Official version notice](https://monsterhunteroutlanders.com/detail.html?content_id=7dce1eeca9910a4b10a8487a05fa7b71b488&father_content_id=7dce1eeca9910a4b10a8487a05fa7b71b488) exists, but retrieved text does not expose the complete compensation schedule. No independent client verification. R15/R16/R17 rates remain null. No claim about the precise end time, season 2 progression, material refunds, or treatment of every particular skill.
- Distinguish earlier S0→S1 reconciliation: [community report](https://tooltip.gg/gacha-games/monster-hunter-outlanders/season-1-zenny-refunds/) corroborates 20,000 Zenny per Radiant Crystal spent on eligible standard weapons in S0, no cap; [patch summary](https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update) reports reimbursement of S0 Apex upgrade/Awakening/Tempering Zenny. Neither is evidence of S1→S2 refund amounts. Do not extrapolate.
- [Season-end overview](https://www.gacha.gg/monster-hunter-outlanders/events) reports Apex seasonal effects cease; distinguish spending on seasonal Awakening/Tempering from R14 craft. Do not automatically alter stored skill levels or assume the season-end handling of particular effects. JSON baseline and runtime rule explicitly retain unknown compensation.

## Implemented
- Pure read-only S1 reset preview, only valid R15–17. Split each standard gear or Apex plan into selected stages up to R14 and selected seasonal stages (including Apex Awakening/Tempering). No cost estimates invented; aggregate gross costs stay unchanged and no compensation deduction applied.
- Localized Wiki guide and calculator result details; historical zero-Zenny rule explicitly scoped to Season 0. Build Planner standard and named Apex draft previews use the same split.
- Equipment Manager/collection and Build cards show conditional S1 warning for locally recorded R15–17 weapon/equipment, since owned records do not carry season provenance. Saved Upgrade Planner draft warning uses S1 recipe reference rarity, not generic stage index; manually entered targets without provenance are not inferred.
- No storage migration, no automatic reset of inventory, target, skill, history or balance; no new material reward or income transaction. Future seasons are not inferred.

## Acceptance
- Five focused regression tests: bounded S1 rarity, null rates, weapon/armor partitions and unchanged totals, Apex awakening/tempering, historical exclusions, saved reference checks and bilingual rendering.
- Remaining data maintenance: exact compensation by rarity and eligibility, material refunds if any, S1 Zenny/Tempering quantities and missing recipes/monster material drops. No further user screenshots needed.
- Existing release gates remain: rights, physical-device/accessibility check, hosted verification and owner publication approval. SEO prepared but not activated; ads frozen.

Local verification (final code): 286/286 Vitest tests in 60 files; TypeScript and production build pass; service worker VM and 67-file release/loopback checks pass. Bilingual portal build/tests passed (unchanged portal). No native browser or physical-device test for this change yet. Existing branch CI is QA-only.
