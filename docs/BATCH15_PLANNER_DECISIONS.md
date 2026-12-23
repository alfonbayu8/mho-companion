# Batch 15 — Planner decisions

## 15.1 Inventory Manager — approved 2026-12-24
- Combine manual catalog entry and target-driven entry; no mandatory full inventory setup. All Items, Owned (positive stock), Target Items views; search and category filters.
- Shared inventory across characters within one account profile; isolate profiles. Unknown/unrecorded quantity is null, distinct from confirmed zero. Do not report exact deficits from unknown stock without qualification.
- Set Quantity, Add Quantity, Remove Quantity; quick mobile controls, explicit save, nonnegative integer quantities, transaction history and reversible corrections. Refresh target deficits after committed stock changes.
- Categories: Monster Materials, Character, Buddy, Equipment, Apex, Engraving, Visage, Gathering, Others; use verified item identities and avoid duplicate stock records across categories. Currency managed by linked Resource Manager. Use item imagery only where available and appropriate rights permit.

Next review: 15.2 Resource Manager. Implementation pending after Batch 14.

## 15.2 Resource Manager — approved 2026-12-24 (revisions may follow during implementation)
- Central aggregate of all active Target remaining material and currency needs, linked to shared Inventory and actual currency balances. Show gross remaining requirements, stock, virtual allocation, optional verified Replenish and residual deficits; unknowns explicit. No mandatory budget-tracking workflow.
- Active targets included; Paused, Done, Cancelled excluded. Done retained in history; restore allowed with explicit reconciliation. Complete & Update Inventory records confirmed actual consumption once; Mark as Done Only leaves stock unchanged. Never assume all planned materials were spent.
- Priority High > Normal > Low, manual ordering within equal priority. Virtual allocations across materials and Zenny; recompute on priority, stock or status changes. No stock deduction from planning. Priority shared with Target, Replenish, Farming and Dashboard; detailed allocation in 15.4.

Next review: 15.3 Target & Upgrade Planner.

## 15.3 Target & Upgrade Planner — approved 2026-12-24
- Target list with priority filters, expandable details, stages, allocation, farming sources, edit and completion. Separate actual Upgrade Progress (completed stages) from Material Readiness (remaining requirements covered by allocation, including Zenny). Unknown data explicitly flagged; no false 100% readiness. Exact readiness aggregation method to be validated during implementation.
- Update actual progression incrementally, including exact level/rarity and ascension state; recompute remaining requirements and aggregate resource needs. Optional confirmed actual consumption ledger update or progress-only update; prevent double deduction. Fully completed stages become Ready to Complete until user explicitly marks Done. Preserve prior approved priority/status/history and season reconciliation rules.

Next review: 15.4 Material Allocation & Priority.

## 15.4 Material Allocation & Priority — approved 2026-12-24
- Automatic allocation default: High > Normal > Low, manual ordering within same priority. Optional Manual Allocation assigns quantities per target, bounded by known stock and remaining needs. Apply to materials and Zenny; never double count or deduct actual stock through virtual allocation.
- Release allocations for Done, Paused, Cancelled. Recompute on stock/progression/status/priority changes; warn if allocations become insufficient. Protect direct allocations before suggesting verified Replenish from free stock; actual conversion requires confirmation. Unknown stock or requirements remain explicit.

Next review: 15.5 Farming Planner.

## 15.5 Farming Planner — approved 2026-12-24
- Material, Monster, Target views; use remaining deficits, priorities, verified sources and optional Replenish. Recommend overlapping material sources without promising random yields or run counts. Quick loot entry with explicit inventory commit.
- Daily Energy Planner: Smart Allocation, Priority Focus, Zenny Focus, Custom. Owner confirms one energy-consuming run costs 20 Energy; use this player-confirmed baseline, verify exceptions and season changes. Plan integer runs, show remaining energy, prevent overbudget. Unknown reward rates, cap, regeneration, resets and bonuses remain unknown/manual until verified. Daily/weekly limited reward checklist linked to tracker; Visage guarantee separate from energy unless evidence supports linkage. No automatic game actions.

Next review: 15.6 Build Planner.

## 15.6 Build Planner — approved 2026-12-24
- Current Build and multiple Planned Builds per character; weapon, five armor slots, five Visage slots (one core, total cost <=12), Buddy. Validate actual equipment compatibility and distinct armor/Visage mechanics. Show verified armor skills/caps, armor and Visage set effects, core effects, weapon stats, Buddy effects and supported attributes; unknowns explicit.
- Compare current/owned gear with planned build; generate optional confirmed targets for missing upgrades via shared calculators, avoid duplicate overlapping requirements. Recommended builds with trustworthy provenance and Custom Build; no unsupported best-build claims. Integrate Resource and Farming Planner.

Next review: 15.7 Investigation Notes Tracker.

## 15.7 Investigation Notes Tracker — approved 2026-12-24
- Per-monster objective progress, search, completed/incomplete filters, incremental counts and explicit bulk completion. Integrate relevant unfinished objectives with Farming Planner and daily/weekly tasks; never infer completion from loot alone.
- Owner specifically requests revalidation of actual total Investigation Notes. Audit unique objective identities, monster/variant coverage, season, duplicate definitions and missing lists before claiming totals or completeness. Batch 13 recorded 821 objective records, not a verified game-wide total. Distinguish known-record progress from verified full completion; bulk completion applies to known objectives only unless full coverage verified. Unknown rewards/difficulty remain explicit. No additional owner screenshot collection required.

Next review: 15.8 End-to-end integration.

## 15.8 End-to-end integration — approved 2026-12-24
- Single profile-scoped local-first source of truth across Build, Calculators, Target, Inventory, Resource, Farming, Investigation and Daily/Weekly Tracker. Committed stock/progress changes refresh dependent plans; no duplicate counting or automatic actual deductions. Preserve unknowns, season snapshots, migration integrity and offline operation.
- Mandatory end-to-end acceptance tests: build comparison -> confirmed targets -> priority allocation -> verified replenish/farming/energy plan -> confirmed loot -> incremental progress -> completion with or without actual consumption -> release allocations/history. Include overlapping targets, unknown stock, insufficient stock, profile isolation, offline persistence, season changes and double deduction prevention.

All eight Batch 15 concepts approved; implementation/testing pending after Batch 14. Earlier Next review lines historical. Next concept review Batch 16 UI/UX.
