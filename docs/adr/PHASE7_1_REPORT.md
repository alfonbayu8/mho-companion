# Phase 7.1 — Quick Capture / Catat Cepat
20 December 2026

Goal: reduce repetitive manual input in the laptop companion, preserving the original all-in-one scope and local-first architecture. The user may play on tablet while updating totals on laptop.

- Dashboard supply section and Resource/Inventory header open a lazy-loaded batch editor. Existing resources filter by name, pinned and edited. Blank entries do not change any balance; entering an explicit 0 initializes an unknown balance as zero. New rows accept a user-entered label, category, optional initial total and favorite. Currency rows are excluded in Inventory.
- Preview displays old and new totals before manual confirmation, including resource IDs for existing duplicate labels and names of newly created resources. Changing tabs/profiles can discard unsaved drafts; closing the editor prompts before discarding.
- One Dexie read/write transaction validates ownership, quantity bounds, normalized same-name/same-category duplicates, profile limits and stale expected quantity/timestamp before writing. Each changed known total or newly initialized value is a normal set ledger entry with contiguous sequence. No-op totals do not produce transactions. New unknown resources have no balance or transaction. No changes to IndexedDB schema or version 4 backup format. No account connections or fabricated balances.
- Existing upgrade allocation reads the same ledger/balances; the batch does not automatically mark targets, tasks, purchases or equipment as completed.
- Reused original supply illustration and opaque card surfaces; retained Phase 6.4 wallpaper. No new packages, data sources or artwork.

Validation: 61/61 tests in 14 files, including six new batch/model/SSR tests; strict typecheck, production build, service worker VM smoke and HTTP release smoke (36 files). Native browser modal, keyboard, responsive and Windows update behavior remain manual gates. Keep PR draft and local preview; no public deployment. Follow the same-origin update procedures and back up profile first.
