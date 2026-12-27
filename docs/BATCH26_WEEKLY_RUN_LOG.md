# Batch 26 — Weekly challenge run observations (2026-12-28)

Base: Batch 25 ef9d624c1296a1b98f65f74932e322fa45b28e1f. No SEO/monetization/deployment.

- Original B15: added per-profile manual run log for Apex, Radiant, Bounty, Arena Solo/Squad, Monster Challenge Normal/Master. Each entry captures mode, stage/difficulty, season, monster, result, observed ticket status for ticket modes, applicable grade, optional observed reward names/quantity (null remains unknown), notes, recording timestamp and reset period. Normal/Master roster/biweekly labels entered manually; other periods use recording-time existing reset baseline and reject rollover inconsistencies.
- Existing weekly ticket/first-clear/grade/exchange snapshots and AP claims remain independent. Runs do not automatically spend tickets, credit rewards, progress existing summaries or modify inventory. Historic recording times are not inferred. Empty rewards mean unrecorded, not zero. No additional game data or prices assumed.
- B16 bilingual run history, filter by mode, progressive list (20 at a time), explicit correction/removal; bounded 1,000 entries and 20 reward rows per run. Existing optional journal field remains readable for old backups; earlier strict clients may reject backups containing new run fields. Clone restore preserves run log, isolates profile.
- B17 no cache/auth changes beyond Batch 25; existing core and optional offline pack retained.
- B18: tests cover duplicate run ID, reset mismatches, invalid mode/stage, duplicate reward names, nullable amounts, backup roundtrip, profile isolation, stale revisions, correction and absence of ledger mutations. Chromium wrapper checked again; binary missing. Physical/device and real-game validation not performed. All original B14–18 full gates remain partial due to outstanding evidence/native QA and optional sync. No release.

Validation: full 268/268 in 55 files, final focused 6/6 across 2 files, TypeScript, production build c613b4825e930e6d9df3 (63 core assets), SW VM, release artifact/loopback 65 files and 120 contrast pairs passed.
