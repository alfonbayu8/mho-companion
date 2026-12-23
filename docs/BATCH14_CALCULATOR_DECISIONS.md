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
