# Phase 7.2 — resource categories
20 December 2026

User requested distinct currencies and materials. The existing three stored resource kinds are retained: currency (payment/exchange), material (crafting/upgrades), item (consumables, use tickets, other nonmonetary/nonmaterial resources such as energy). This is an application taxonomy; users choose according to observed in-game function. No fabricated balances or inferred conversion of existing data, no new game dataset.

- Dashboard has independent labeled illustrated currency/material/item groups with up to four favorites-first previews per group and category-specific links. Currency cannot crowd out other groups; no total across unlike quantities.
- Resource Manager has category cards and sections with counts of recorded resource types, not added stock. URL category filter scopes list and history, with shared ledger. Inventory remains materials/items only, with no currency. Quick Capture has same category navigation, group headers, category-aware defaults on new rows, and grouped review; input across categories is retained for atomic save.
- Manual category correction uses explicit save and checks profile ownership, expected current category, duplicate normalized name within destination kind, catalog reference and all shop offer references. ID, balances, transactions, target and farming references remain intact; no database schema or profile backup changes. Existing entries are not recategorized automatically; catalog-linked entities and shop-linked currencies cannot be recategorized in this slice.
- Illustrations reuse original Phase 6 assets; wallpaper, local-only design and launcher retained.

Validation: 66/66 tests across 15 files; strict typecheck, production build, SW VM and HTTP release smoke (37 web files). Native browser visual, keyboard, mobile and Windows upgrade tests remain unverified; keep PR draft and local preview.
