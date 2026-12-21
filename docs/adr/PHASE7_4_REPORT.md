# Phase 7.4 — Hunt Brief

Dashboard now prioritizes actions above the grouped resource balances. Compact daily/weekly checklist uses the user-entered reset rules and displays three pending tasks; completion is one-way and validates the displayed reset period before saving with optimistic activity revision. Undo remains in the full task module. No implicit resource gain or task completion is triggered.

Farming summary uses live active goals, grouped by missing, uncertain and covered requirements. Queue uncertainty suppresses the progress bar; covered targets remain active until the player chooses to mark them done. Each row leads to the existing resource editor. No unlike quantities are summed. A disclosure identifies counts of goals, not resource quantity totals. All 18 module links can be expanded without search.

No schema migration, new dependency, data import, cloud sync or public deployment. All 75 tests across 17 files, typecheck, Vite build, service-worker VM and release HTTP smoke pass. Remaining gates: real browser/Windows launcher, layout on laptop/Pad/phone, in-game database validation and real offline/update lifecycle. This is a personal alpha.
