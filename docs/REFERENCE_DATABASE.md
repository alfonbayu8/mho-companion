# Public reference catalogue — initial curated batch
Review date: 2026-12-21. Dataset: `public-reference-2026-12-21.1`.

## Contents and scope
231 named entries: 119 materials, 7 currencies, 2 items/tickets, 25 monsters,
5 adventurers, 11 buddies, 11 locations, 32 farming activities, 6 shops,
7 skills/set-skill entries, 1 weapon family and 5 armor pieces.
243 relationships and 47 source records. Six recipe families (24 craft/upgrade
stages) feed the existing calculators, with incomplete/unknown Zenny explicitly
recorded as null. All public catalogue records remain unverified candidates; none
is labelled as independently tested in game. These counts are not a completion percentage.

- Official game information: https://monsterhunteroutlanders.com/en/index.html
- Gatherable materials: https://gamewith.ai/monster-hunter-outlanders/en/articles/how-to-farm-ore-and-bones
- Growth: https://gamewith.ai/monster-hunter-outlanders/en/articles/level-up-guide
- Weapon ingredient references: https://gamewith.ai/monster-hunter-outlanders/en/weapons/radiant-shattercryst
- Armor ingredient and skill references: https://gamewith.ai/monster-hunter-outlanders/en/armor/radiant-legiana
- Separate comparison for initial armor forging materials: https://thehunterpedia.com/monster-hunter-outlanders/armor/set/radiant-legiana-set

Individual materials, skills and farming relationships point to their own
source pages where available. Review-date timestamps use UTC midnight solely
as a day-level provenance marker; they are not a claimed time of an in-game observation.
No raw source tables, third-party descriptions or screenshots are bundled. Images
remain original category illustrations. Region and patch are null where unknown;
availability and drop quantities are not promised. Tastycorn remains the
existing user-facing name with Tasty Acorn as a searchable alias pending region
label confirmation.

## Local-first behaviour
- Public reference catalogue is browsable without login, import or writes.
  Installed catalogue remains the default when present. Switch explicitly.
- Optional reference import runs the existing preview/conflict/acknowledgement
  flow, never auto-merges or overwrites the local catalogue.
- Global search prioritises installed rows; exact duplicate names do not appear
  twice. The route records the reference origin.
- Calculator combines local Wiki entries with the curated gear recipes by
  normalized name and type, with imported Wiki rows winning. It does not change
  the stored Wiki package, images or backup/export. Reference skill numbers are
  candidates; set bonus is displayed separately from the base total.
- The actual user-created Visage spreadsheet and photos have not been received;
  the existing local Wiki import workflow remains unchanged.

## Remaining evidence work
Confirm every cost in game, including Zenny; fill weapon and armor families
beyond the Radiant Legiana example; resolve names and patch differences; add
rank-specific monster acquisition data; extend all character, buddy and skill
records; import reviewed Visage data and photos when supplied. Do not infer a
drop rate, farming-run count, formula, availability window or unknown cost.

## Batch 2 — gear progression (2026-12-21)
Dataset `public-reference-2026-12-21.2`: **321 entries, 472 relationships,
77 sources; 24 recipes / 101 exact rarity stages**. 14 weapon families across
all eight classes and ten armor pieces spanning two sets. Existing batch 1
rows, IDs and source records remain unchanged; 90 entries, 229 links and 30
source records are additive. This is coverage of the curated subset, not the
percentage of all MHO content.

- Six additional Radiant Legiana Ice weapon families (individual recipe
  references), Radiant Dual Threat (Water), three direct-craft R14 Dragon
  families, Shattercryst (R8 → Shattercryst+ R10–14), Radiant Blazing Hammer
  (R5 → Radiant Anja Striker R8–14), Guild Crimson Crest Heavy Bowgun (Water),
  and five Radiant Rath Heart armor pieces (R12–14).
- Predecessor/evolution recipes are represented as a continuous family.
  Sources for both names are retained; no second craft is charged at transition.
- The ingredient stage data is factual and independently structured; Zenny
  remains null wherever not reported. All are candidates, not in-game verified.
- Expanded drop leads for Radiant Diablos, Radiant Black Diablos, Radiant Pink
  Rathian, Radiant Anjanath, and Hunter's Jade I–IV. Drop counts remain unknown.
- Rath Heart's two-piece set bonus is shown separately. Raw Unshaken Resolve
  can sum to 4 but effective level caps at 3. Radiant Diablos armor is deferred:
  the external reference lists a three-piece effect whereas the current planner
  assumes two; reconcile against in-game evidence before adding.
- Weapon type and attribute filters, plus armor set filter, reuse existing
  Wiki components. Existing selected recipes remain available when filtering.

Selected references (full provenance attached to each catalogue record):
- https://gamewith.ai/monster-hunter-outlanders/en/weapons/shattercryst
- https://gamewith.ai/monster-hunter-outlanders/en/weapons/shattercryst-plus
- https://gamewith.ai/monster-hunter-outlanders/en/weapons/radiant-blazing-hammer
- https://gamewith.ai/monster-hunter-outlanders/en/weapons/radiant-anja-striker
- https://gamewith.ai/monster-hunter-outlanders/en/weapons/radiant-griffon-blazooka
- https://gamewith.ai/monster-hunter-outlanders/en/armor/radiant-pink-rathian
- https://gamewith.ai/monster-hunter-outlanders/en/skills/unshaken-resolve
- https://gamewith.ai/monster-hunter-outlanders/en/armor/radiant-diablos

No user-created Visage workbook or photos imported in this batch. No changes to
personal data, installed catalogue, production deployment, or application theme.

## Batch 3 — armor directory and weapon families (2026-12-21)

Dataset `public-reference-2026-12-21.3`: **1,391 entries, 4,915 relationships,
207 source records; 332 gear entries, 3,108 recipe stages and 2,205 armor
skill-by-rarity rows**. Adds 235 armor pieces (47 sets) and 73 weapon
families to the previous batch. The total is 245 armor pieces in 49 sets and
87 weapon families across eight weapon classes. The 49 sets match the
December 4 GameWith armor index; this is index coverage, not verified live-game
completion or a percentage of all equipment.

The compact factual tables are split by set and normalized using name/source
dictionaries in `src/referenceGearNames.json`. Each row stores only gear
identifiers, rarity, ingredient quantities and skill levels/caps. Source URLs
are recorded with each family and predecessor stage. No source descriptions,
art, price assumptions or third-party UI copied.

- Armor includes documented 2- and 3-piece set thresholds. Set bonuses remain
  separate from base skill levels; mismatched thresholds do not activate.
  Example: Radiant Diablos reports 3 pieces, not 2; verify against the game.
- Rarity-specific skill rows are preserved (e.g. Hunter's Headgear R2 vs R14).
  Guild skills above the referenced cap conflict and are omitted until reviewed;
  the Planner explicitly marks missing rows incomplete.
- Five incomplete armor families: Kadachi, Radiant Kulu-Ya-Ku, Radiant Great
  Girros, Radiant Tzitzi-Ya-Ku (each one missing recipe/skill rarity), plus
  Adventurers' Guild (only craft materials stated; progression costs unknown).
  Radiant Jagras Cannon is missing R10. No stage quantities are interpolated.
- Adds individually sourced Guild Crimson Crest weapon variants across all eight
  classes, plus monster and other weapon families. Eight documented predecessor
  chains are represented continuously; craft is counted once.
- All candidate rows need in-game verification; Zenny remains unknown wherever
  not published. Apex stays in the separate Apex calculator. Monster drop
  source/rank data will come from the separately reviewed workbook; no random
  Free Hunt yield, expected quantity or guaranteed runs are inferred.
- Calculator filters now include name/alias search and explicit five-piece set
  selection; users may still set current and target rarity independently.
- Earlier catalogue records and local-first data remain unchanged. No private
  workbook or photographs are included.

References:
- https://gamewith.ai/monster-hunter-outlanders/en/armor
- https://gamewith.ai/monster-hunter-outlanders/en/skills
- https://gamewith.ai/monster-hunter-outlanders/en/weapons/type/heavy-bowgun
- Individual recipe URLs in the normalized source dictionary.
