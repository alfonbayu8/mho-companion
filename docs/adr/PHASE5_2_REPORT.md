# Phase 5.2 — Source-linked draft upgrade templates and farming references

20 Dec 2026 | private development branch.

- Catalog schema v2 adds bounded typed templates with subject, source, verification status, contiguous destination stages, per-step completeness and resource costs; validates source/subject/resource existence, resource kind, duplicate IDs and stage order. V1 still imports. Private v2 dataset adds one candidate Fated Adventurer Core Attribute path using community-reported amounts, not player account observations. No production bundling.
- Upgrade Planner can fill a draft from selected stages, mapping stable catalog resource IDs to already explicitly linked profile resources, not matching inferred names. Missing links or invalid ranges block draft. User can amend the draft; no write until Save. Costs are always incomplete initially, even if dataset claims verified and complete, and cannot show ready until reviewed. Template provenance ID/version/source retained as optional target data in backup v4, backward compatible with prior v4 files in current reader.
- Farming Planner displays source-linked possible acquisition activities for linked resources, explicitly no verified rate or availability.
- 32/32 tests pass including malformed templates, unlinked resource guard, selected stages, uncertain status even with enough known stock, and backup provenance; build and service-worker VM smoke pass (16 assets). Private data excluded from dist.
- No merge, public release, game client login, or permission claim. Local Chromium wrapper is present but executable missing; actual browser/device test pending. User game screenshot or observation needed before marking candidate values complete. Next: in-game verification and release QA.
