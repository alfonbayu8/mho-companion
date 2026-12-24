# Database scope decisions — 2026-12-24
Owner accepts current Weapon, Armor and Apex baseline; do not claim missing evidence resolved. Character/Buddy costs: recover prior research before repeating. Visage focus Superior; owner confirms recommended set combinations apply across Rare/Epic/Superior, without inferring identical stats. Focus Season 0 roster of 39 monsters, their materials and Investigation Notes; reconcile broader candidate catalog without destructive deletion. Event/Notice prioritize official sources. Shop next discussion. Regular Energy max 120, +1/12 min; Stored Energy max 1200, +1/36 min only when regular full; run cost 20 previously confirmed. Remaining mechanics to discuss sequentially. Season 1 expansion deferred from immediate database focus, not removed from roadmap.

## Shop roster — owner confirmed
Shop: Research Points Shop, Season Shop. Exchange Shop: Insight Exchange, Recruitment Exchange, Bounty Exchange, Co-op Exchange, Tailor Exchange, Item Exchange. Other shops requiring real-money premium currency excluded from immediate scope. Currency, stock, price, limits and reset details pending; do not infer.

### Research Points Shop — owner confirmed
Three sections: Treasure, Items, Growth. All reset weekly on Monday; weekly purchase limits apply. Exact reset time/timezone, item-specific limits, prices and quantities pending.

### Season Shop — owner confirmed
Each item has a purchase limit; reset is seasonal. Season 0 had First Half and Second Half. Whether limits reset at the half transition and Season 1 structure remain unconfirmed. Model configurable season/phase periods; no assumed dates or limits. Categories, currency and item details pending.

### Insight Exchange — owner confirmed
Daily activity 120 points awards 10 Universal Insight Tickets. Exchange 10 tickets for 1 character-specific Insight Score, only for already obtained characters. No periodic reset; purchase limit 185 per character. Tickets have 30-day storage/validity limit; exact expiration accounting pending. Character duplicate grants 30 character-specific Insight Score; duplicates of maxed characters convert to Recruitment Exchange currency, exact amount/name pending. Do not infer maximum character insight requirement from shop cap or assume overflow handling. Integrate daily activity, currency inventory, expiry tracking and character progression.

### Recruitment Exchange — owner confirmed
Standard Exchange uses Standard Supply Voucher: character and Buddy leveling/ascension materials, Primal Engraved Gem, Zenny, recruitment Contract; monthly reset reported. Advanced Exchange uses Special Supply Voucher: unlimited recruitment Contract exchange, selected Buddy roster with one exchange per listed Buddy per month, Resonance Crystal and Primal Gem (confirm exact label). Not all Buddies eligible. Exact prices, quantities, item limits, reset timestamp, eligible Buddy roster and voucher acquisition amounts pending. Owner offers quantities if needed; research independently first.

### Bounty Exchange — owner confirmed
Currency: Cookie. Weekly reset. Offers Zenny in both limited and unlimited exchange listings, recruitment Contract, Visage Box, Lucent Crystallite. Keep limited/unlimited Zenny offers distinct. Cookie acquisition, exact reset day/time, prices, quantities, other item limits and box quality pending.

Bounty acquisition clarification: Cookie obtained from Bounty, owner confirmed.
### Co-op Exchange — owner confirmed
Gesture and Sticker offers have one lifetime exchange each. Weekly-reset offers include Ruger Aidal Style Crate, Verdant Dew, Clear Amber (normalized spelling), Dewberry, Rough Pigment; Zenny also available, exact Zenny limit/reset details not separately specified. Currency name/acquisition, prices, quantities, exact reset day/time and item limits pending. Do not reset lifetime purchases.

Co-op currency clarification: Co-op Points earned by completing activities with other players, owner confirmed. Exact earnings and eligible activities pending.

### Tailor Exchange — owner confirmed
Currency Style Coin, obtained from duplicate armor/weapon Styles (skins). Offers monster-specific Style Crates, Aesoland Weapon Style Crate, Bone Style Crate, Blacksteel Style Crate, Dragonbone Style Crate, unlimited exchanges; Crimson Crest Banner and Guild Crimson Crest Charged Blade each limit 1 lifetime. No reset. Exact item labels, crate roster, prices, quantities and duplicate coin conversion amounts pending; do not infer weapon stats or whether Charged Blade offer is equipment vs style.

### Item Exchange — owner confirmed
Include this exception to initial premium-shop exclusion. Rutacoin (RC) and Crimson Crest Coin (CCC) can be purchased with real money; RC also obtainable through gameplay. No purchase limit or reset. Per one item: Featured Contract 150 RC; Standard Contract 150 RC; Featured Wish Bell 10 CCC; Standard Wish Bell 10 CCC; Rename Card 150 RC; Character Edit Voucher 150 RC. One-way conversion 1 CCC to 1 RC; reverse unavailable. Track currencies separately; never auto-convert or recommend real-money purchases as required progression. Eight shop baseline discussions complete; remaining prices/limits/acquisition evidence as noted. Next topic Energy Farming.

## Energy Farming — Hunt Request
Owner confirms seven Hunt Request modes: Keepsake Upgrade Materials, Keepsake Ascension Materials, Buddy Upgrade Materials, Buddy Ascension Materials, Zenny, Visage Upgrade Materials, Visage Resketch Materials. Each has five difficulties, unlocked by Ecological Rank; independently research unlock requirements. Rewards pending owner table submission. Keepsake is official in-game terminology for character; align user-facing terminology across database, wiki and calculators while preserving existing internal identifiers and migration compatibility.

### Hunt Request rewards — owner confirmed
All 35 mode/difficulty reward rows recorded in `docs/data/hunt-request-rewards.json`, 20 Energy and 200 Adventure Rank EXP per run. Ecological Rank unlocks remain unknown. Preserve exact difficulty 5 omissions and submitted Buddy Ascension Food labels; reconcile earlier Acorn labels and Radian/Radiant Brush spelling before catalog integration. Structured reference data saved now; runtime integration and tests remain Batch 14–15 work.

Stored Energy — owner confirmed: cannot be spent directly on Hunt Request; manually convert Stored Energy to Regular Energy at 1:1 before spending. Planner must distinguish balances and show required conversion, never auto-mutate. Conversion batch limits and whether conversion can exceed regular cap remain unverified. Next discussion: Daily Activities.

## Daily and Weekly Activity — owner confirmed
Structured data: `docs/data/activity-rewards.json` (13 daily tasks, 5 daily and 5 weekly milestones). Official label Activity, owner shorthand AP. Daily cap 120; no further AP claims after cap. Weekly cap 500, attainable on fifth day with sufficient activity (not login alone). Tracker must cap progress, track reward claims separately, avoid duplicate reward ledger entries, and distinguish weekly AP milestones from other weekly activities. Exact reset timestamps and cap-crossing claim behavior pending. Runtime integration and tests pending.

## Marathon Hunt — owner confirmed
All 15 chest reward groups across five difficulties recorded in `docs/data/marathon-hunt-rewards.json`. Thresholds 2000, 6000, 12000 points. Shard ranges at 12000: D3 0–1, D4 1–2, D5 1–3. Preserve exact Zenny values. Unlock requirements, cumulative versus highest-only chest awards, daily claim mechanics and shard probabilities require verification. Runtime integration pending. Next topic Weekly Activities.

## Weekly Challenges — initial owner-confirmed mechanics
- Apex Challenges: 3 reward tickets each Monday; Normal, Veteran, Apex; first clear and ticket rewards separate.
- Radiant Hunt: Friday through Sunday, one ticket per day (3 total); rotating monster-specific Hunting Coin expires on new period; weekly exchange assortment repeats. Ten difficulties; clearing D10 accumulates first-clear D1–9, total 5500 coins. D10 three advanced challenges add 300 each (900 total); recommended main Keepsake adds 50%, Fated additionally requires specified weapon. Three recommended Keepsakes per period. Owner example upcoming Radiant Great Jagras and Radiant Great Jagras Hunting Coin. Quick Hunt after clearing difficulty; failed hunt consumes neither ticket nor first-clear entitlement. Clarify repeat ticket reward, bonus scope, exchange prices/limits, exact reset and quick hunt conditions. Owner-stated combined example (5500+900)*1.5=9600, not assumed weekly total.
- Monster Challenge: Normal 9 tiers, lifetime reward once, no reset; Master 4 tiers, resets every two weeks.
- Bounty Contest: maximum 3 tickets weekly, rotating monster, one character only, no sub character.
- Arena Tournament: Solo and Squad categories.
Further details to be discussed sequentially, starting Apex Challenges. No runtime implementation yet.

### Apex Challenges detailed S0
See `docs/data/apex-challenge-rewards.json`. Owner reward quantities match GameWith. Veteran R9 and Apex R13 Ruger Aidal Apex Weapon unlocks corroborated by community sources. Normal available once mode opens. Mode unlock requirements conflict; Monday ticket refill owner report conflicts with secondary Friday report, verify rather than overwrite. First-clear seasonal reset tentative. No quick hunt; failure preserves ticket. S1 changes separate from S0 baseline. Next Radiant Hunt.

### Radiant Hunt follow-up — owner confirmed
Quick Hunt retains the 50% bonus if the first clear earned it. Advanced challenges award additional coins on every D10 hunt when enabled; whether quick hunt preserves advanced challenge rewards remains unconfirmed. Friday tickets accumulate through Sunday. Repeat base coin reward unknown. Exchange assortment has 17 item listings; prices and weekly limits pending owner entry. Do not infer repeat reward from first-clear totals.

### Radiant Hunt Exchange — owner confirmed
All 17 listings in `docs/data/radiant-hunt-exchange.json`: 11 limited, 6 unlimited. All limited listings cost 11500 coins total. Preserve separate price tiers and period-specific expiring currency. Normalize Gelam Amber and Priml Engraved Gem typos; assumed quantity 1 for Luminous Pigment and Radiant Brush pending confirmation. Runtime integration pending. Next Monster Challenge.

### Monster Challenge S0 — owner mechanics
Normal tiers 1–6 two separately timed/rewarded fights each; Normal 7–9 and Master 1–4 two consecutive fights with combined time/reward. Grades S/A/B/C cumulative, claim each grade once per applicable period. No tickets or attempt limit; sequential tier unlock. Normal no reset, Master biweekly. Owner reports common timing for Normal 7–9 and Master 1–4, differing rewards; exact thresholds pending. Community sources confirm two distinct squads from Normal 7, Master unlock after all Normal, Chapter 3 mode unlock, Master leaderboard titles and rotating lineup (https://gamewith.ai/monster-hunter-outlanders/en/articles/monster-challenge ; https://mhobuilds.com/glossary/ ; https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update). Keep S1 expansion separate. 
Correction: total cost of all 11 limited Radiant Hunt exchange listings is 12200 coins (not 11500); JSON listing values unchanged.

### Monster Challenge time grades — owner confirmed
`docs/data/monster-challenge-time-grades.json`: Normal 1–6 share per-monster S/A/B/C thresholds 210/240/300/360 seconds; Normal 7–9 and Master 1–4 share combined thresholds 420/480/600/720 seconds. Reward quantities pending. Runtime integration pending.

### Monster Challenge grade rewards — owner confirmed
`docs/data/monster-challenge-grade-rewards.json` records all 12 grade/group reward entries. Cumulative all-S Normal lifetime totals 2400 Radiant Coin and 1800 Rutacoin; Master per biweekly period 1600 Radiant Coin and 1200 Rutacoin. Track individual grade claims per reward unit, no double claims. Exact reset timestamp and rotating lineup pending; runtime integration pending. Next Bounty Contest.

### Bounty Contest — owner confirmed mechanics
3 Entry Tickets granted at weekly reset; rotating five-monster lineup, stars 11/12/13/14/15, no separate difficulty. Five-minute timer resets per monster. One main Keepsake, no sub; no leaderboard. Cookie rewards per monster pending. Failed run consumes one Bounty Contest Entry Ticket; example clearing two monsters before failure awards two Fortify Tickets. Exchange 5 Fortify Tickets for 1 Bounty Contest Entry Ticket. Verify compensation for other clear counts, successful full clear, carryover/expiry, exchange limits and exact reset timestamp. Do not treat 3 granted tickets as hard cap on runs including exchanged tickets. Runtime integration pending.

### Bounty Contest Cookie rewards — owner confirmed
`docs/data/bounty-contest-rewards.json`: stages 1–5 award 40/80/120/400/800 Cookie respectively; 1440 per full clear, 4320 for three full clears. Fortify compensation outside the reported two-clear failure example and ticket carryover remain pending. Runtime integration pending.

### Bounty Contest final owner clarification
Failed run awards one Fortify Ticket per monster defeated; full clear awards zero Fortify Tickets and increments S0 Fated One title count by one. Entry Ticket storage cap 3; Fortify Ticket persists across weekly reset with unlimited storage. Exact entry refill/carryover semantics and exchange behavior at cap not explicitly confirmed. Basic Bounty Contest mechanics complete; next Arena Tournament. Runtime integration pending.

### Arena Tournament — owner confirmed mechanics
Solo and Squad categories; weekly Monday reset; unlimited attempts without tickets; supplied Keepsakes and equipment. Time rewards and end-of-period ranking rewards (title only). Owner reports no reward difference between Solo and Squad; whether claims are independent or shared remains unknown. Monster and supplied Keepsake lineup rotate weekly. Exact time thresholds, reward amounts, cumulative claim rules, ranking title bands and reset timestamp pending. Tracker personal best, claims, ranking and period countdown; no equipment upgrade requirement. Runtime integration pending.

### Arena Tournament follow-up
Time grades S/A/B/C cumulative, same timing as Monster Challenge per owner; clarify which timing group (single or combined). Solo and Squad have independent reward claims, same reward assortment per prior owner statement. Ranking title bands 1, 2, 3, 4–50, 51–500, distinct title names for Solo and Squad. Exact title names and grade reward quantities pending. Runtime integration pending.

### Arena Tournament time rewards — owner confirmed
`docs/data/arena-tournament-rewards.json`: S/A/B/C 210/240/300/360 seconds. S category-specific Solo Arena Novice or Squad Arena Novice title (capitalization normalized); A 20000, B 30000, C 50000 Zenny. Independent cumulative claims, 100000 Zenny per category and 200000 combined weekly. Repeat title acquisition behavior and ranking title names unverified. Weekly Challenges basic mechanics and reward baseline recorded for all five; remaining evidence gaps retained. Next Reset Schedule. Runtime integration pending.

## Reset Schedule — researched baseline
See `docs/data/reset-schedule.json`. Garena FAQ confirms daily 05:00 and Monday weekly 05:00 server time; Asia Pacific UTC+8 from secondary source, equivalent 04:00 WIB. Official Dec 11 Radiant Hunt announcement confirms Friday 05:00 to Monday 04:59 hunt and exchange until following Friday 04:59, separate deadlines; period overrides required. Apex older Friday schedule changed in November per ESO-UI, Monday owner baseline supported by newer GameWith tracker. Monthly date and Master biweekly anchor unknown. Use server-aware timestamps and never reset persistent or lifetime progress. Next Keepsake cost recovery. Runtime integration pending.

## Keepsake — recovered historical research, candidate only
Prior Dec 21 discussion recovered Arkaya reference total Zenny 3517000; Verdant Dew quantities 29/40/80; Aqua Dew 40/80/160 plus disputed stage 11 quantity 160; Mystic Dew 100; Clear Amber 3/6; Gleam Amber 6/9; Shimmer Amber 6/12. Historical sources named Gacha.gg and community planner, exact URLs and per-level costs not recovered. Candidate totals Verdant149, Aqua440, Mystic100, Clear9, Gleam15, Shimmer18; stage11 owner Mystic vs community Aqua conflict unresolved. Do not activate as verified calculator data or generalize Arkaya to all Keepsakes. Owner confirmed level60–70 640000 Zenny/64000 EXP and 70–80 1600000 Zenny/160000 EXP. Recover exact stage and per-level evidence during Batch14, no repeat owner collection. Buddy historical costs next recovery. Runtime integration pending.

## Keepsake and Buddy recovery deferred
Owner requests historical cost recovery later during implementation; do not repeat collection now.
## Engraving — owner final mechanics clarification
Shared progression structure and costs across Keepsakes including SSR and SR. Names vary with skill/ultimate, elemental specialization follows Keepsake element, Core Attribute varies (e.g. elemental damage or crit rate). Core Attribute unlocks only at level 80, maximum rank IV; owner's wording 'terbagi 2, Tahap 1, dan Tahap 2, 3 dan max di 4' leaves exact grouping/dependencies ambiguous; verify node structure independently, do not invent. Engraving cannot be reset. Shared cost template with Keepsake-specific labels/effects/material mapping; retain prior verified mapping and evidence status. Recover exact costs during Batch14. Next Visage recommendations. Runtime integration pending.

## Visage recommendations — owner clarification
Owner confirms Main combat/damage and Sub support recommendation roles, two configurations per Keepsake, five specific Visages with designated Core, and in-game Quick Equip exists. Use Quick Equip as preferred evidence where exact role-specific configurations can be verified; do not assume it is globally optimal or independent of ownership. Superior reference, mixed qualities allowed per existing rules, cost <=12, validate core and set effects. Initial 16 Keepsakes imply 32 role configurations as target, not verified coverage. Companion Quick Equip proposal applies a verified configuration to planned build only, no in-game automation or inventory deduction; retain custom builds and distinguish unavailable/unverified recommendations. Research independently during implementation. Next S0 monster roster. Runtime integration pending.

## Monster roster — season expansion
Owner reports 10 additional monsters at S1 launch, alongside S0 baseline 39 (expected cumulative 49 if all distinct and retained; verify identities, variants and availability). Preserve S0 priority and separate S1 expansion; do not equate existing broader candidate catalog with confirmed roster. Independently verify official roster and associated drops, notes, gear and Visage links during implementation. Runtime integration pending.

## Material Database — owner clarification
Monster materials differ by monster star/rank, with six tiers currently. Common gathering materials are generally shared across regions, higher quality materials may differ by region. All current monster materials support Replenish per owner; independently verify exact eligible recipes, ratios, direction and season restrictions, never assume 3:1. Model rank and regional acquisition separately, no fabricated random drop quantities. Link Inventory, Target, Map and Farming Planner. Runtime integration pending. Next Investigation Notes.

## Investigation Notes — owner clarification
Objective counts vary by monster; some monsters reach 100% simply by defeating them. Progress is permanent with no seasonal reset; rewards are one-time. Owner expects new S1 monsters to receive their own notes; verify individual availability. Do not assume 25 or 30 objectives per monster or use 821 known records as global denominator. Verify actual completion rules and objective counts per identity; track completion and reward claims separately, preserve across seasons, mark incomplete reference coverage explicitly. Runtime integration pending. Next Interactive Map.

## Interactive Map — owner clarification
Six maps currently: one Guild Gathering Hub, one Village, four Field maps. Monster spawn locations and gathering points are fixed. No time/condition-exclusive gathering materials reported; quality from certain gathering points is random. Verify map names, images, rights, coordinates and possible quality pools independently; no invented markers or guaranteed quality. Support future map expansion and links to material/target/farming. Runtime integration pending. Next Event & Notice.

## Event & Notice — approved baseline
Owner accepts official MHO source, automated ingestion if feasible and permitted, curated timestamped fallback, ongoing/upcoming/archive, separate event and notice views, official timestamps and local countdowns, maintenance/patch/issues, source links, offline last-known snapshot and freshness indication. All 14 database scope discussion topics concluded; Keepsake/Buddy historical cost recovery and other evidence gaps deferred to implementation, not marked verified. S0 39 plus expected S1 10 subject to roster verification. No further owner data collection required. Runtime implementation pending.
