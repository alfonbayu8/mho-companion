# Release gate — not ready for public deployment

> **2026-12-29 current decision:** [V1 finalization and owner handoff](V1_FINALIZATION.md) supersedes historical open implementation queues below. V1 features are bounded and implemented; automated QA is checkpoint-specific, data maintenance continues, online Admin login is deferred, public release remains gated. Do not restart completed batches.
- [x] Incremental GitHub development checkpoints saved; maintained source history.
- [x] TypeScript, production artifact, automated regression, SW VM, ZIP interoperability, opaque palette contrast.
- [x] Audit runtime dataset counts, catalog status, objective identities and unknowns.
- [ ] Complete/finalize B14–17 remaining requirements or explicitly defer with owner approval.
- [ ] Verify data accuracy/season boundaries, source licensing and private material exclusion.
- [ ] Native browser E2E with local synthetic profiles on phone/tablet/desktop, ID/EN, keyboard/accessibility, overflow, offline, update and restore.
- [ ] Real-device HP and Xiaomi Pad 6 tests; actual device vs emulation distinguished.
- [ ] Measure performance and verify optional sync security/privacy before enabling.
- [ ] Owner review of logo, final UI and release scope.
- [ ] Batch 19 monetization/privacy/SEO review, no ad activation yet.
- [ ] Batch 20 approval, main integration, preview, deployment, rollback and documentation.
Recommendation: continue development only. No public deployment, main merge, domain purchase, advertisement or paid service authorized by this checkpoint.

Batch 22: widget configuration, quality modes and manual local snapshot recovery have implementation evidence. Remaining gate unchanged: full B14–18 closure/defer review, native/device QA, source permissions and performance. Do not start Batch19 SEO or deploy based on automated checks alone. See BATCH22_PRE_SEO.md.

## V1 feature freeze — 2026-12-28 (current)
- [x] Freeze first-version local-first functional scope; defer optional features and unresolved game facts as documented in V1_SCOPE_FREEZE.md.
- [x] Production payload excludes embedded uncleared in-game portraits; release test checks original byte signatures.
- [x] Automated regression, TypeScript, build, SW VM, artifact/loopback and contrast passed.
- [ ] Native responsive, accessibility, profile workflow, PWA lifecycle and physical device QA; native binary unavailable and local preview inaccessible via cloud browser.
- [ ] Complete the broader rights/source audit, including existing repository history and dataset provenance before public distribution.
- [ ] Measure native performance, inspect owner-facing UI and obtain owner public-release acceptance.
- [ ] SEO/privacy/monetization preparation only when requested; separate publishing approval.
The old full-feature completion requirement above is superseded by the bounded V1 feature scope; remaining publication blockers are not waived. No public deploy/merge performed.

## Final V1 technical audit closure — 2026-12-28 (supersedes stale native-blocker entries)
- [x] Specified Chromium responsive workflows (104/104) and native release scenarios (11/11), including offline, clone backup, preference persistence and SW update.
- [x] Native CI performance budgets, installability diagnostic, runtime dependency audit and upstream notices.
- [x] Production visual-asset inventory and initial rights review; unlicensed portraits excluded.
- [ ] Physical-device/OS installation and screen-reader acceptance; actual hosting headers/HTTPS/update verification.
- [ ] Full rights/provenance clearance for public distribution (including source/history) and owner publication approval.
- [ ] Separate SEO/privacy/monetization preparation when directed.
No deploy/main merge. Bounded technical V1 gate complete, not public launch clearance. See V1_FINAL_RELEASE_AUDIT.md.

## V1 SEO prepublication
- [x] Portal static URLs, unique titles/descriptions/H1, canonical/social/sitemap, staged noindex and isolated noindex app; eight original guides.
- [x] Explicit approval/index flags and no ads guard tested.
- [ ] Verify final owned HTTPS origins, rights, actual hosted responses and live crawl/index via Search Console after authorized publication.
- [ ] Monetization and consent/provider gates separate.

## Audience-first launch
- [x] Bilingual ID/EN portal, locale-specific tools and reciprocal SEO alternates.
- [x] Search Console verification metadata preparation; no live property or indexing changes.
- [x] Ad-free launch; monetization and tracking frozen.
- [ ] Rights owner/rightsholder clarification and physical device/assistive technology, then authorized hosted acceptance.
- [ ] Verify real search data only after public launch; no traffic or revenue forecast.
