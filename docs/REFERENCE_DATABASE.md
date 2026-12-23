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

## Batch 4 — cross-index coverage audit (2026-12-21)

Compared GameWith's 363 named weapon forms (not 363 distinct final weapons)
against a separate community index of 291 final weapon entries (243 standard
paths and 48 Apex variants; independent snapshot dated November 1). Re-fetched
the 87 previously included paths and found no differences in their recorded
ingredient quantities against the same primary reference. The update preserves
the prior 87 and adds 156 standard paths, of which 130 have every rarity
ingredient row represented, 17 have partial rows and 9 have no ingredient
rows. The resulting 243 standard paths include 216 with all rarity ingredient
rows and 27 with gaps (including 3 previously/otherwise incomplete paths).
This is coverage of the compared index, **not a claim that the live game is
100% documented**.

- 245 grouped armor pieces / 49 named armor sets retained. A separate wiki
  lists 297 armor records including entries not tied to those grouped sets;
  these 52 additional candidates are not confirmed to be distinct craftable
  equipment. The 245-piece count must not be presented as a live-game total.
- 4,499 documented recipe rows across standard weapons and armor.
- 2,225 armor skill-by-rarity rows. MHO Builds supplies missing R11 skills
  for all five slots in Kadachi, Radiant Kulu-Ya-Ku, Radiant Great Girros
  and Radiant Tzitzi-Ya-Ku. Existing skill caps retained; per-row source
  recorded. Their R11 ingredient rows remain unknown.
- Guild armor (five pieces) still lacks all 13 upgrade ingredient rows
  beyond craft, plus R9–R14 skill rows. Conflicting skill caps are not
  resolved by guessing.
- Apex index includes 8 weapon classes × 6 attributes, independently
  selectable in the Apex calculator. Apex paths start at R9, with a shared
  R9–R14 recipe model. Apex identities are not counted as standard paths.
- Weapon rarity gaps are surfaced beside the selector and through
  incomplete planner steps. Zenny is unknown wherever not published;
  "all rarity rows" does not mean the recipe is verified or full-cost.
- No estimated Free Hunt drop counts, no inferred upgrade ingredients,
  and no private workbook contents or source artwork bundled.
- Rarity-level source URLs recorded in the normalized audit files; R11
  armor skill sources recorded on the specific rows. New paths with
  ambiguities use only individually documented ingredient rows.

Sources:
- https://gamewith.ai/monster-hunter-outlanders/en/weapons
- https://gamewith.ai/monster-hunter-outlanders/en/armor
- https://monsterhunteroutlanders.cc/weapons/
- https://wiki.eso-ui.com/index.php/Monster_Hunter_Outlanders:Blood-drinker_Chainblade
- https://mhobuilds.com/armor/kadachi/
- https://mhobuilds.com/armor/radiant-kulu-ya-ku/
- https://mhobuilds.com/armor/radiant-great-girros/
- https://mhobuilds.com/armor/radiant-tzitzi-ya-ku/
- Individual stage sources in `src/referenceWeaponAuditNames.json`.

Outstanding standard path ingredient gaps:
- Alloy Bow VI: R7, R8, R9, R10, R11, R12, R13, R14
- Blood-drinker Chainblade VI: R8, R9, R10, R11, R12, R13, R14
- Cera Coilbender VI: R13
- Chrome Razor VI: R12
- Dazzling Flash VI: R8
- Diablos Clubs VI: R13, R14
- Diablos Shatterer VI: R13, R14
- Diablos Tyrannis VI: R13
- Garon Dhara VI: R7
- Griffon Blazooka VI: R13
- Huracan Hammer VI: R6, R7, R8, R9, R10, R11, R12, R13
- Jagras Hacker VI: R7, R8
- Kulu Hasta VI: R7, R8
- Radiant Blood-drinker Chainblade VI: R10
- Radiant Buon Fiore VI: R4, R5, R6, R7, R8, R9, R10, R11, R12, R13
- Radiant Diablos Clubs VI: R14
- Radiant Diablos Shatterer VI: R14
- Radiant Huracan Hammer VI: R11, R12, R13, R14
- Radiant Jagras Cannon VI: R10
- Radiant Rosen Arrow VI: R12, R13, R14
- Radiant Twin Flames VI: R11, R12, R13, R14
- Radiant Water Shot VI: R8, R9, R10, R11, R12, R13, R14
- Radiant Wyvern Blade "Holly" VI: R12, R13, R14
- Twin Flames VI: R6, R7, R8, R9, R10, R11, R12, R13
- Wyvern Blade "Blood" VI: R11, R12
- Wyvern Blade "Holly" VI: R9, R10, R11, R12, R13, R14
- Wyvern Blade "Verde" VI: R8

## Batch 5 — player-confirmed standard equipment cost (2026-12-21)

User confirmed directly that standard Weapon and Armor craft **and** every
rarity upgrade cost zero Zenny; Apex Weapon requires Zenny. The bundled
standard gear rows now explicitly store Zenny = 0 and mark their documented
material rows complete. This is a player-observed rule, not independent
verification of the candidate ingredient quantities. The engine excludes
zero-cost items from requirements and planner drafts; a missing material
rarity row remains incomplete, including identity-only weapons. The calculator
shows Zenny 0 even when material stages are missing. Apex keeps its separate
cost model, including the still-unknown initial craft Zenny amount.
Installed local catalogs, user-edited imports and existing personal targets
are not silently rewritten.

The Batch 4 gap register remains applicable: 27 standard weapon paths and
25 armor pieces still have missing material rows. Armor skill/set thresholds
remain candidate data, including the Radiant Diablos threshold discrepancy.

## Event Center / Notice redesign (2026-12-21)

- Two tabs, Event and Notice, with searchable compact list and one selected
  detail panel. Desktop/tablet layouts use a left index and right details;
  narrow screens switch between list and detail. Personal events and claims
  remain in a collapsible local journal.
- Event grouping is derived from absolute UTC instants (ongoing, upcoming,
  uncertain, ended/archive); missing schedules are not guessed.
- Notice is a curated editorial snapshot of the official MHO website.
  Initial entries: Season 1 update notice and update intel, Stylia guide,
  creator winners, Fair Play notice and the November update notice. Each
  entry links to the original official page. No official article images or
  full article body are copied.
- The official Version Update Notice title/publication date were indexed;
  its body was unavailable in the live scrape. The schedule from the
  official-account post mirror reports maintenance 2026-12-22 19:00 UTC
  through 2026-12-23 02:00 UTC for all servers, with 300 Rutacoin compensation
  and an estimated end. The Notice explicitly labels this as reported and
  links the corroborating source. Season 1 reported start:
  2026-12-24 20:00 UTC. Calendar countdowns use exact reported instants;
  no claim that every server schedule is verified. Dashboard shows an
  upcoming/active maintenance alert and hides it at the reported end.
- Not an automated live feed: manual editorial updates until an approved,
  reliable official feed can be identified; stale data is labeled with a
  review date. No background scraping or paid service introduced.
- Roadmap: reserve optional, responsive ad components after database and
  public-release QA; no ad scripts or advertising enabled yet.

Official notice index: https://monsterhunteroutlanders.com/en/news.html
Official update notice:
https://monsterhunteroutlanders.com/detail.html?content_id=7dce1eeca9910a4b10a8487a05fa7b71b488&father_content_id=7dce1eeca9910a4b10a8487a05fa7b71b488
Corroborating official-account post mirror: https://www.teapawt.net/mho_english

## Batch 6 — focused Weapon & Armor recipe audit (2026-12-21)

Preserves Batch 5 design, local-first data, and zero Zenny for all standard
gear. No personal data or installed local catalog is overwritten.

- **107 additional numerical recipes**, 4,606 total: 37 weapon rows and
  70 armor rows. 231/243 standard weapon paths now have every documented
  rarity stage (95.1% of the compared index). All 245 grouped armor pieces
  across 49 sets have material stages for their recorded rarity range
  (2,240 armor and 2,366 weapon recipe rows). Guild armor remains R1–R11,
  not R14. Coverage is not live-game verification.
- Armor R11: all 20 Kadachi, Radiant Kulu-Ya-Ku, Radiant Great Girros and
  Radiant Tzitzi-Ya-Ku pieces. Per-piece cumulative R10 and R11 totals
  were subtracted, with independent R12 deltas checked against existing
  R12 recipes. Guild pieces: each piece's R1 through R11 totals opened
  individually; each R2–R11 difference added. Full Guild set to R11:
  Jade I 20, II 10, III 20, IV 20, V 20, Iron Ore 120, Zenny 0.
- Weapon repair method: selected each displayed rarity in the cumulative
  recipe card. The difference between successive totals identifies
  a single stage, including first rarity forge where explicitly shown.
  Repaired the 15 paths in referenceGearRepairs.ts; existing rows were
  preserved. Source links on calculator steps expose the specific evidence.
- 15 Guild combat skill rows at R9–R11 added as **partial**. Guild Might
  is omitted by MHO Builds and the older GameWith cap is 8, while Gacha.gg
  lists levels through 11. Do not fabricate the missing Guild Might
  levels/cap. Total 2,240 skill-by-rarity rows including those partial rows.
- 49 set effect names, bonus skills, and 2/3-piece thresholds cross-checked
  against the MHO Builds armor index; all match the current candidate
  data. Two legacy sets now explicitly store their 2-piece threshold.
  Radiant Diablos' 3-piece threshold remains a candidate rather than
  universal user-observed two-piece behavior.
- Hunterpedia 297 armor list: 26 repeated base-name records after stripping
  rank suffixes; 271 distinct base names. The 26 names outside the 245
  grouped names are 21 BH-prefixed entries and 5 Kushala names (Glare,
  Cista, Grip, Cocoon, Crus). They are not in its 49 grouped series;
  current craft availability, progression, and requirements have not
  been confirmed. Exclude them from production calculators rather than
  count them as forgeable pieces. Beta-era sources are not live recipes.
- Apex Season 0 forge R9: 1 Radiant Gem + 12 Radiant Crystal, **0 Zenny**.
  Both the published cost guide and a gameplay observation agree.
  Upgrade R9→R14: 65 Crystal and 650,000 Zenny; 5 Awakening: 90 Lucent
  Crystallite and 450,000 Zenny; forge to full Awakening total 1 Gem,
  77 Crystal, 90 Crystallite, 1,100,000 Zenny, before optional Tempering.
  All 48 variants use the season-specific shared model; future seasons
  must be checked independently.
- Material acquisition leads on repaired rows linked only to named source
  monsters; no guaranteed quantity or drop probability inferred.

Remaining weapon stage gaps (12 paths / 52 stages):
- Radiant Wyvern Blade "Holly" VI: R12–14
- Wyvern Blade "Holly" VI: R9–14
- Diablos Clubs VI: R13–14
- Radiant Diablos Clubs VI: R14
- Radiant Twin Flames VI: R11–14
- Twin Flames VI: R6–13
- Diablos Shatterer VI: R13–14
- Huracan Hammer VI: R6–13
- Radiant Buon Fiore VI: R4–13
- Radiant Diablos Shatterer VI: R14
- Radiant Huracan Hammer VI: R11–14
- Radiant Rosen Arrow VI: R12–14

MHO Builds lacks the exact named paths above, while other public references
show identity or incomplete totals, or use obsolete beta names. Do not
conflate Diablos Clubs with Hatchets or Shatterer with Sledge. Missing
steps remain incomplete and are not counted as free.

Sources:
- https://mhobuilds.com/weapons/
- https://mhobuilds.com/armor/
- https://mhobuilds.com/armor/adventurers-guild/
- https://mhobuilds.com/apex-weapons/
- https://mhoutlandersbuild.com/news/monster-hunter-outlanders-apex-challenge-guide
- https://thehunterpedia.com/monster-hunter-outlanders/armor
- https://www.gacha.gg/monster-hunter-outlanders/skills
- Individual recipe sources in src/referenceGearRepairs.ts.

## Batch 7 — Guild skill reconciliation and Visage Atlas (2026-12-22)

- Remaining 12 weapon identities / 52 missing stages from Batch 6 rechecked
  against MHO Hub weapon listings, MHO Field Guide, Gacha.gg and indexed
  GameWith/Hunterpedia pages. No new exact per-rarity recipe evidence found.
  Lower-grade/alternate names must not be substituted without identity
  matching. Coverage remains 231/243 complete standard weapon paths and
  245/245 grouped armor recipe paths. Standard Zenny remains zero.
- Guild Might cap 11 is corroborated by the Field Guide's 1.0.9.3 patch
  comparison (10 Nov 2026) and Gacha.gg current skill levels. Updated the
  five named Guild armor skill tracks R1–11, completed the 15 partial
  R9–11 skill records, and retained the independently observed combat
  skills. This supersedes the Batch 6 max-8 conflict. Candidate only;
  no assertion of live in-game validation. The MHO Hub skill listing
  still includes an older level 12, not used as the current cap.
- Player-provided MHO(1).xlsx, sheet Visage: 91 Superior set membership
  rows, 56 distinct names, 12 sets and 24 set effects. 56 unique reference
  portraits from embedded Excel cell images; resolved with OOXML rich-value
  metadata instead of treating #VALUE! as a missing image. Core-effect
  screenshot cells transcribed from visible game text. Workbook merged
  cost and potential-effect cells expanded. Row 84 corrected to Radiant
  Kulu-Ya-Ku (cost 4) per player, using matching screenshot/effect from
  row 22. No fabricated Rare/Epic effects or character recommendations.
  Original workbook, EXIF, and any unrelated player records not committed.
  The portraits are user-supplied in-game reference screenshots; game IP
  belongs to its owners; no official affiliation.
- Visage data is a bundled read-only reference, not an automatic import.
  Local exact name/quality/set identities, effects and photos take
  precedence. Set memberships count separately for loadouts, but Album
  EXP uses the name/quality identity, not set. Artifact is Season 0;
  seasonal effects remain expressly labeled.
- Album tab includes community-reference cumulative thresholds (25 levels,
  max 40,200 EXP), incremental thresholds, reported rank gates and weekly
  guarantee caps. Rarity odds conditional on successful draw and monster
  star band; 20% base chance is separate. Player-supplied 100/300/600
  quality EXP and higher-quality catch-up logic retained; duplicates grant
  zero Album EXP. No assumed fixed hunt drops or simulated farming time.
- Level and Sketch costs corroborated against MHO Hub: 8k/32k/80k EXP,
  19,200/76,800/192,000 leveling Zenny; Sketch 2 brushes each and
  4k/8k/16k Zenny. Reshuffle remains player-observed 10 brushes plus
  20k/40k/80k Zenny. No change to previous design or production.
- Remaining: missing exact weapon recipes above; uncertain external armor
  identities; character-role recommendations, Rare/Epic stat/core values,
  specific acquisition eligibility, and in-game verification of Album
  thresholds and rank gates. No assumed global catalog completion.

Sources:
- https://www.mhfg.quest/updates/
- https://www.gacha.gg/monster-hunter-outlanders/skills
- https://www.gacha.gg/monster-hunter-outlanders/weapons
- https://mhohub.com/weapons/
- https://www.mhfg.quest/weapons/
- https://mhohub.com/guides/visages/
- Player workbook MHO(1).xlsx, sheet Visage (not redistributed).

## Batch 8 — grouped Visage identities (2026-12-22)

- Normalized the bundled workbook data to 56 name/quality identities with 91
  set membership records. All original membership IDs, source rows and set
  effects are retained; identical core/quality/cost/sketch data is stored
  once rather than repeated. Expanding the normalized data preserves the
  existing local Wiki schema, exports and compatibility.
- Gallery and upgrade calculator use name + quality (not set) for identity.
  The gallery filters individual memberships before grouping results and
  displays all eligible sets on one card; detail view can switch sets
  without losing source information. If local data differs between sets,
  the card shows the differing costs/effects instead of hiding conflicts.
- Set Planner selects Visage identity first and then exact set membership;
  the five-slot / cost-12 calculation and set thresholds are unchanged.
  The same membership ID cannot occupy multiple slots. Different set
  memberships remain independently selectable as in previous batches.
- Album EXP and portraits retain name/quality identity; no change to game
  data, formulas, installed local datasets, or the production deployment.

## Batch 9 — Visage acquisition (2026-12-22)

- Player-confirmed acquisition rules: ordinary Cost 3/4 Visages come from
  Field Hunt of their corresponding monster; Cost 1 Visages are random
  drops after defeating a field monster, not targeted small-monster hunts.
  Quality and successful-drop eligibility still apply; no fixed yield.
- Selection Boxes are an alternative, conditional on quality and box
  contents. Special/seasonal Ruger Aidal, Nergigante and Kushala Daora
  are conservatively excluded from the generic hunt rule until their
  specific acquisition channels are verified. No guessed map locations
  or event availability.
- Shared acquisition entries are stored once per identity and inherited
  by all set memberships. Local user edits retain precedence.

## Batch 10 — Character Atlas and Weapon availability audit (2026-12-22)

- Player workbook Character: 16 identities (11 SSR, 5 SR), one Fated
  identity with three class choices and 15 non-Fated characters. Each has
  Squadmate Skill, Ultimate, Exclusive Trait and Survival Trait; 68
  distinct named entries across those branches, including Fated variants.
  All 120 inline images located via OOXML rich-value mappings. Effects
  paraphrased from the detail screenshots; no numerical skill values
  from leveled/engraved characters are represented as base stats. Source
  cell references retained. No assumptions about recruitment, stat curves
  or skill multipliers. No leveling, Ascension or Engraving cost changes.
- Character Atlas adds search, rarity, element and class filters, modal
  skill details and calculator prefill. The public reference catalog
  contains all 16 identities with the same source. 15 cropped character
  portraits use the submitted in-game reference screenshots (game IP
  belongs to owners); removed level/rarity overlays, brightened dark
  portraits, and used neutral collection art for the customizable Fated
  avatar. No workbook, full screenshots, ownership state or account
  progress included. Public redistribution review still required.
- Player checked Forge: all 12 incomplete weapon pathways absent,
  including the two Radiant Black Diablos candidates; three other
  Radiant Black Diablos weapon pathways observed. Existing 243 reference
  paths retained; 12 given availability-pending descriptions and hidden
  from default calculator selection, optional filter for research. No
  failure to find proves unpublished status; 52 recipe stages remain
  missing. No Season 1 cost assumption; revalidate after the update.
- Investigation Notes tracker backlog: player reports 39 monsters with
  25 notes each (975 total); model reusable requirement templates where
  confirmed and per-monster exceptions. Personal completion remains
  profile-scoped. No note requirements fabricated.

## Batch 11 — Visage planner and Album refinement (2026-12-22)

- Reference remains 56 Superior identities, 91 memberships and 24
  observed set effects. Rare/Epic entries, their individual costs, core
  effects, photos and Sketch ranges are not fabricated.
- Mixed-quality planning: use an Atlas entry or a manual slot with
  player-selected quality, set and game-observed cost (1/3/4).
  Manual slots do not create Wiki records or infer core effects or Sketch
  stats. A blank manual cost prevents valid-set output. All five slots
  contribute to the cost-12 constraint and normal/special thresholds;
  cumulative set progress is displayed even before a threshold.
- Album simulator calculates catch-up EXP from the highest previously
  owned quality and the new quality; duplicates give zero. Shows
  conditional quality odds and per-eligible-hunt odds after the
  guarantee is exhausted (20% base drop chance). No expected hunt
  count or inventory tracking added.
- No new facts inferred for seasonal acquisition, character Main/Sub
  recommendations, or unverified upgrade/Sketch costs.

## Visage upgrade validation — 2026-12-22

Audit of the existing Batch 11 calculator (no formula or UI changes).

- Compared all 27 level/quality pairs with the explicit per-level table at
  https://mhohub.com/guides/visages/ . All EXP and full-step Zenny values
  match the current base EXP array, quality multipliers 1/4/10 and
  Zenny-to-EXP ratio 2.4. Full Lv.1–10 totals: Rare 8,000 XP /
  19,200 Zenny; Epic 32,000 / 76,800; Superior 80,000 / 192,000.
  Superior total independently matches
  https://www.gacha.gg/monster-hunter-outlanders/planner and
  https://eso-ui.com/news/monster-hunter-outlanders-visages/ .
- All four pigment EXP values match the MHO Hub table and the player's
  observations. Sketch costs match MHO Hub (2 matching brushes and
  4,000/8,000/16,000 Zenny per slot). Player-confirmed full Reshuffle
  costs are 10 matching brushes and 20,000/40,000/80,000 Zenny.
  All five slots must be filled before full reroll; also supported by
  https://gamewith.ai/monster-hunter-outlanders/en/articles/visage-guide .
- Full leveling plus five initial Sketches, excluding rerolls: Rare
  39,200 Zenny, Epic 116,800 Zenny, Superior 272,000 Zenny; each
  requires 10 matching brushes plus its leveling EXP.
- Player confirmed: excess Visage upgrade EXP is converted to Rough
  Pigment (100 EXP each). Do not treat all overflow as lost. Remaining
  uncertainty: handling of any excess below 100 EXP, Zenny charge when
  selected pigment exceeds the remaining EXP, and whether the refund occurs
  at any target or only at the level cap. Existing calculator still budgets
  gross pigment inputs and does not calculate refunds. Partial-EXP charges
  remain estimates until verified. Other community values are not direct
  in-game measurements.

## Batch 12 — Buddy Atlas (2026-12-23)

- Player workbook `MHO - Buddy.xlsx`: 42 listed identities, 14 per class
  (Assault, Disruptor, Support); 10 SSR, 15 SR, 17 R. Rich-value cell
  mappings located all 42 effect panels and 42 portraits. The Atlas
  stores independently paraphrased Core Passive and Ultimate summaries,
  with source sheet and row. No personal level, character icon,
  recommendation thumb, ownership or equipment state is imported.
- Tier mechanics independently confirmed by the player: new Buddy
  starts at Tier 0; duplicates raise it to Tier 1/2 (max 2). The tier
  upgrade improves Core Passive, not Ultimate. Duplicate requirements
  and whether multiple duplicates are needed at a step are unknown.
- Core Passive coverage: 26 Tier 0, 1 Tier 1, 15 Tier 2 observations;
  one recorded tier per identity (42 of 126 possible Buddy/tier pairs).
  All other 84 core values remain unknown; do not infer rarity-wide
  multipliers or extrapolate from other Buddies. Ultimate summaries
  do not imply exact damage, duration, or level scaling.
- Searchable Buddy Atlas with rarity/class filters, three separate
  tier states in the detail dialog, Ultimate summary, and named
  prefill in the existing Level/Ascension calculator. No changes to
  the existing cost tables or EXP assumptions. Public catalog adds
  all 42 workbook identities. Text-only cards for now: the supplied
  portraits/screenshots are not republished while overlay removal
  and redistribution review are pending.

## Batch 13 — monster/material atlas, Buddy tiers and progression evidence (2026-12-23)

- 43 Buddy identities, 129 Core Passive tier entries. All 42 player
  observations are preserved verbatim; a validation guard rejects mismatches.
  Other tiers use https://mhobuilds.com/buddies/ as candidate evidence;
  Furencio is a community-only candidate, with Ultimate unavailable.
  Tier upgrade token requirement is a community lead, not a confirmed
  duplicate count. R tokens are class-specific; SR/SSR tokens Buddy-specific.
- 69 monster identities from public references, including Season 1 candidates.
  851 rank/material rows across 64 monsters (773 distinct material names).
  128 workbook-observed material/rank pairs, retaining sheet/cell provenance.
  Non-numeric source method categories and breakable parts are stored; rank or
  method gaps remain null. Five monsters have no documented drop rows. Past-event no-carve for
  Kushala Daora and Nergigante, and no drops for Warrior Atecoli, are reported
  by separate community guides; two Radiant small-monster drop lists remain
  unknown. These past-event facts do not predict future availability.
  Sources: https://gamewith.ai/monster-hunter-outlanders/en/monsters and
  https://mhobuilds.com/monsters/ (specific detail URLs retained per monster).
- 821 investigation records: 150 exact (30 each from five player workbook
  sheets), 671 community objective definitions. Community definitions do
  not establish exact difficulty, slot count, reward or full notes coverage.
  Research roster of 50 candidates retains unavailable records separately;
  roster presence is not confirmation of live availability. 
- Rank-specific drops linked into public material catalogue, Wiki Atlas and
  acquisition panel; recipe sourcing and Farming Wiki use the new relations.
  No ownership, screenshots, drop quantities, guessed probabilities or raw
  workbook files are bundled.
- Visage material EXP levels 1–10 from https://mhohub.com/guides/visages/
  (candidate; not Album EXP); no auto-consumption of owned Visages. Source
  corroborates existing leveling and sketch table. Core Attribute gem
  mapping for 16 characters from https://mhobuilds.com/guides/engraving/;
  calculator separates that gem from other branches. Other engraving
  costs still carry candidate evidence. Conflicting Character Lv60–70 Dew
  value remains unresolved rather than overriding player evidence.
- Remaining evidence gaps: exact Investigation Notes for other monsters,
  two unresolved monster drop lists (plus three reported no-drop/no-carve cases), some Season 1 ranks and availability,
  remaining missing forge and skills stages, per-character/patch-specific
  cost verification, and quest/shops/events beyond documented sources.
  Database coverage is not equivalent to live-game completeness.
