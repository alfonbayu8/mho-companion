# Batch 15 — Planner integration checkpoint

Implemented on the Batch 14 branch, without deployment.
- Daily AP checklist (player task definitions, 120/day and 500/week caps), using configured server-day boundaries; checklist is a completion estimate, not game-side reward claiming.
- Owner-recorded Hunt Request, Marathon Hunt, Apex, Radiant Hunt exchange, Monster Challenge, Bounty Contest and Arena reward references. Unknown encounter/reward details remain unknown. Energy planner simulates 1:1 stored conversion, 20 energy per Hunt Request, selected available difficulty and planned rewards; inputs are not persisted.
- Target actual stages/status and explicit transactional resource deduction with stale-stock checks, remaining costs, paused/cancelled targets, and conversion of queue surplus via confirmed Replenish transactions. No automatic material spending. Generic completion does not debit inventory.
- Catalog source links and player spellings for food/materials; profile-specific Investigation Notes completion tracking confined to known objectives. The roster marks five Season 1 leads supplied by the player and five hypotheses as separate categories.
- Investigation coverage is not claimed complete: 50 lists, 38 nonempty, 821 distinct objective IDs (150 exact and 671 community). Community labels still need verification.
- Validation: typecheck passed; 225 tests across 42 files; production build and service-worker VM smoke passed. Wiki bundle size warning remains. Native device/browser testing has not been done.

Still pending: manual stock allocation and Quick Equip/build-to-target workflows; fuller farming views; persistent weekly ticket/first-clear/exchange claim history; full monster/material and investigation data verification. No guessed rewards/costs added.
