# Known limitations / evidence boundaries

## Fresh runtime audit — public-reference-2026-12-26.15
- 1,739 catalog entries; 8,088 relationships; 558 source records. All 1,739 entries currently labelled unverified in the public catalog schema. Player-observed values and community-source leads are distinguishable in domain records, not equivalent to independent current-game verification.
- 839 material entries; 291 weapon catalog entries (includes Apex candidates); 243 standard calculator paths and 231 complete paths across the recorded historical rarity range; 245 armor pieces; 4,606 recorded stages with non-null costs. These metrics count the assembled dataset, not the complete live game. The 12 unfilled weapon paths and 26 armor candidates remain unresolved. Apex candidates: 48 (S0).
- 69 monster identities (including historical/candidate or variant scope), 851 drop rows, 773 distinct drop material names. Scope differs from active Season 0 encounter roster; not a game-wide active monster count.
- Investigation Notes: 50 source lists, 38 nonempty, 821 unique objective IDs, 150 workbook-exact, 671 community, zero duplicated IDs. No verified total across all monsters; no percentage of game-wide completion. Missing notes are not “zero”.
- 16 Keepsakes; 43 Buddies, Tier 0–2 rules, some unobserved core effects; 56 distinct Superior Visage names, 91 set memberships, 24 effect rows across 12 sets.
- 35 Hunt Request reward rows, 15 Marathon chests, 13 AP tasks and 17 Radiant exchange rows directly retained from owner data. Unknown difficulty gates, repeat Radiant coins, full weekly shop/ticket history and dynamic seasonal roster remain unresolved.
- S1 five names drawn from Investigative Journey per owner report; five paired variants are hypotheses. S1 rarity R17 is a candidate, not a verified cap. No invented stage costs or material drops.
- Progression exact partial-level prices, character Dew discrepancy, ultimate/element/core effects, Visage duplicate EXP, Album rare/epic and resource recovery values remain open.

## Implementation and testing
- See MODULE_AUDIT, REQUIREMENTS_MATRIX, BUG_TRACKER and TEST_REPORT.
- UI/UX theme updated; no browser rendered-device test because executable not present. Physical HP, Xiaomi Pad 6, laptop and install/update/offline behavior not verified.
- ZIP is not encrypted; restore only creates a new profile. Legacy JSON accepted; ZIP imports intentionally limited to this application's fixed store-only schema. Download initiation is not proof of a saved file. Browser deletion can remove local data.
- No optional cloud sync/auth, no paid services, no external user data transfer, no public deployment. Asset rights and provenance (including existing screenshots/portraits and third-party candidate data) must be reviewed before distribution.

## Batch 18 continuation (2026-12-26)
See [checkpoint scope and remaining work](BATCH18_MEDIUM_CONTINUATION.md). Weekly challenge snapshots, local Quick Equip preview, standard gear build-to-target bridge and separate Season 1 reported baseline are implemented. Current catalogue count: 1,758 unverified reference entities; historical counts and tables above remain scoped to their original checkpoint. S1 replacement costs/rewards are incomplete, no live game synchronization, no automatic rewards, and native browser/device qualification remains pending. No deployment.

## Batch 22 delta
Five Dashboard widgets are customizable; modes reduce decorative rendering (not initial precache download). Three manual recovery snapshots per device, restore only as new profile; not a replacement for external ZIP, not exported in workspace ZIP, no encryption. New widget fields in v5 backup may be rejected by earlier strict clients. Data source and native device limitations continue; no release-ready claim. See BATCH22_PRE_SEO.md.

Batch 23: manually saved energy is a dated snapshot, not a live balance or regeneration estimate; manual AP claim flags rely on player confirmation and do not update ledger, AP totals or game state. Previous strict backup clients may reject new activity fields; this build accepts older backups with fields omitted.

Batch 24: gear-specific recipe differences/season warnings available for new linked targets; legacy and non-gear target recipe changes still require manual review. Visage feed helper is a candidate completed-level estimate, not confirmed feed charges/rounding/overflow. New gear metadata is optional in current backup parser; strict previous clients may reject it. No exact S1 data fabricated.

Batch 25: progression drafts rely on entered actual endpoints and existing candidate costs; no active game connection, no inferred ascension/Visage XP/Awakening, no Buddy tiers or automatic Tempering plan. Legacy/manual targets without build-origin references are not deduplicated automatically and non-gear recipe drift still needs manual review. Optional Wilderness wallpaper pack uses separate content-addressed cache; other artwork stays in core; HTTP and old release caches may retain copies. No native PWA, browser cache or physical-device validation; no sync service.

Batch 26 run logs record the time of entry, not verified in-game chronology; manually enter Monster Challenge roster/biweekly labels. No auto reconciliation with summary ticket/grade/claim snapshots, no derived rewards or inventory credit. 1,000 run cap; new field optional for current backup reader, earlier strict clients may reject new backups. Current-season rules remain incomplete.

Batch 27: historical community ecological gates cannot confirm live availability; ER9 Buddy cap and Visage D3 reports conflict, D1 and most Marathon difficulty gates unknown. Weekly patch evidence is community-reported and cannot establish a user's current tickets or reward eligibility. Stored non-gear review is deterministic only; no automatic allocation rewrite or spending. New optional backup metadata may be rejected by earlier strict clients. S1 exact gear stage costs, Apex Zenny/Tempering and missing monster drops still unresolved; native QA and rights review outstanding.

## V1 freeze
See V1_SCOPE_FREEZE.md for deferred non-core features and evidence limitations. Production excludes uncleared embedded portraits; source/history are not scrubbed, and full source/asset licensing remains unresolved. Native/device, performance and owner publication acceptance remain release gates. Unknown costs and mechanics remain unknown.
