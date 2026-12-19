# AVENOR — Phase 2 UI/UX Design v0.1 (owner review)

**Status:** v0.1 visual draft requires revision; v0.2 design direction confirmed, final approval pending. **Date:** 2026-12-19 (user timezone). **No app implementation or deployment.**  
Baseline: [Master Plan v1.0](../MASTER_PLAN.md), [Features](../FEATURES.md), [Database schema](../DATABASE_SCHEMA.md), [Architecture](../ARCHITECTURE.md), [Technology ADRs](../adr/TECH_STACK.md), [Roadmap](../ROADMAP.md).

## 2026-12-20 — Owner feedback and revision brief (v0.2 direction)

Apon's first impression: the initial v0.1 is too monotonous, lacks images; wants a richer, more interactive and informative experience, with more visual content. Apon confirmed the proposed visual direction. **Direction approved; detailed design still pending review.** The v0.1 Figma file remains a navigation/layout baseline, not the final visual design. Do not treat the initial screens as approved for implementation. No production coding until visual revision is reviewed.

### Proposed direction: Hunter's Guild Journal

Retain the original utility-first data layer, local-first PWA architecture, 18 modules, five menu groups, and original design tokens. Evolve the visual language into a living field journal with an original illustrated world: cinematic environment banners, character/equipment thumbnails, item/element iconography, monster reference illustrations, attractive progress visualizations, highlighted event cards. Use imagery as an information cue, not decoration that crowds the screen. Keep data entry rapid and labels readable; artwork supports data and must never imply a verified depiction of an official game item/monster unless provenance is documented.

| Module group | Visual and interactive design |
| --- | --- |
| Dashboard / Account / Analytics | Hunter profile hero, today/next goal card, linked resource metrics with icons, clear progress meters, history charts with accessible tap-to-inspect values; collapse hero when editing |
| Resource / Inventory | Recognizable material/currency thumbnails or semantic original category icons; element accents, quick +/−/set, sort/filter chips, item details, expandable transaction history |
| Character / Weapon / Visage / Equipment | Visual collection cards with consistent thumbnails, owned/target markers and optional verified artwork, detail view with stats + source, filters for type/element/role, link to build/upgrade |
| Build / Upgrade / Farming | Visual slots and loadout summary, stage timeline, cost breakdown, deficit highlighting, priority/queue controls, checklists, links to source/map and ledger; no auto-spend |
| Daily/Weekly / Event / Shop | Progress rings/bars plus textual values, tappable checklist and event banner if permitted, countdown only with verified dates, shop tiles and purchase plan preview |
| Database / Map | Illustrated category cards, detail/source view, filters, location detail and selectable verified markers with equivalent text list; no fabricated map coordinates |
| Settings | Quiet, functional control surface; theme/locale, profile switching, backup preview and local/offline status; no unnecessary artwork |

### Interactivity and artwork constraints

- Persistent navigation: original icons plus labels; bottom navigation on phones, icon-labeled sidebar on landscape Pad 6. Primary controls 48 CSS px minimum, keyboard focus/ARIA, no hover-only actions. Keep reduced-motion support. State-changing actions remain explicit, validated and reversible where possible. Use charts/progress indicators with exact values and meaningful empty/unknown states.
- Color: retain charcoal/moss/amber foundations, use semantic element accents (Fire, Water, Ice, Thunder, Dragon) with labels/icons so color is not the only cue. Preserve dark-mode contrast/light mode, distinguish rarity, status and ownership; colors not finalized until visual review.
- Imagery: use original commissioned/generated fantasy visuals for generic environment, category symbols and placeholders; never present them as official MHO screenshots, exact items, or verified characters. For official MHO character, monster, weapon, logo, icon, map, or screenshot artwork, record provenance, permitted usage, credits/license, and public redistribution rights first; if unknown, use neutral original placeholder/category symbol. No scraping or hotlink dependency. Keep original companion UI visually distinct from the game.
- Use responsive optimized local WebP/AVIF where supported (small thumbnail and wider banner variants, explicit dimensions, lazy loading below fold; fallback). Avoid heavy animations/video and runtime image-generation API. Cache optional visual assets selectively; offline core should still work if an asset is missing. Establish a measurable image budget and perform on-device network/storage tests during implementation. No paid tools or runtime service required for this design direction.
- Prioritize a small visual revision sample (Dashboard phone/tablet, Resource, collection/detail, Upgrade, Database) before scaling the refreshed design system across all 18 modules. Retain the underlying UX flows from v0.1. Figma Starter call cap is a constraint; if still unavailable, use original visual review concepts without buying a plan, then update editable designs when permitted. User can review when ready; no need to inspect now.
- Acceptance: game companion feels visually engaging, readable and personal, image/icon content clarifies entities, key actions remain faster than before, navigation/feedback are interactive, assets legally reusable, both Redmi and Pad 6 layout comfortable, no change to architecture or paid service. Detailed design and actual device tests not yet done.

## Phase 2.1 visual refinement — v0.2 review prototype (2026-12-20)

**Review artifact:** [AVENOR-visual-prototype.html](AVENOR-visual-prototype.html), committed as a separate standalone design preview at `9aefad8749964b3a6297abb04846239980a89907`. Download the HTML and open locally in a modern browser; GitHub's file viewer shows source rather than running it. No installation, external requests, deployment, dependencies or production app scaffold. File size 411,877 bytes (six embedded optimized WebP illustrations), SHA-256 7e495e6be386e2c30c57037b334f3b9c48173d0a55712f5a62a634008203dc98; repository readback matched the submitted content exactly. Figma Starter MCP limit still blocks editing, so the original Figma v0.1 remains unchanged and the standalone file is the review reference for the visual refinement.

- Original cinematic fantasy illustrated atlas, extracted into six local thumbnail/hero artwork categories (forest, traveler, fantasy launcher, gem, wyvern, journal). Reused as clearly generic visual-category placeholders, not official or verified MHO assets. No official asset acquisition or redistribution authorization. Future item-specific imagery must meet the permissions/provenance policy above. CSS color-labelled element chips, captions, accessible text and distinct visual cards. Image budgeting: six embedded WebP files total 283,108 bytes before base64; 512px tiles. Production should use right-sized separate cached assets and lazy loading rather than embedded base64.
- All 18 module entry routes + 2 group hubs. Phone uses icon/text bottom tabs and a one-column main workspace; portrait tablets use wider two-column panels and bottom tabs; landscape/desktop >=840 CSS px use a sidebar and multiple columns. Responsive classes are intended for Redmi and Xiaomi Pad 6; no device measurements assumed.
- Reviewable interactions: group navigation, quick links, search/filter, collection detail dialogs, routes to build and upgrade, Primal Gem adjustment preview with nonnegative integer validation and cross-view derived deficit, checklist toggle, illustrative graph selected-day feedback, backup preview. Changes are synthetic and in memory for the session only. No real data, game integration, storage, backup creation, authentication or sync. Some screens are representative rather than complete feature flows; detailed forms, light theme, actual catalog, source-backed data, accessibility verification and real device behavior remain implementation/QA work. Art repeats deliberately as category placeholders.
- Validation: local JavaScript VM render check covered all 20 route functions; filter Dragon returned only matching item; derived upgrade deficit/checkbox state checked; six embedded WebP signatures validated. A Playwright Chromium test was attempted but the installed browser wrapper pointed to a missing executable, so no browser rendering, actual click-path E2E, layout overflow or real-device checks can be claimed. User can open the supplied file locally; QA remains pending. The mobile/tablet dimensions are design targets.
- Revision scope: v0.2 concept is ready for owner inspection when convenient; do not start production code until owner approves direction and review prototype. The v1.0 architecture and Phase 1 spike remain unchanged. No paid upgrade, external service or deployment.

## Review artifact (v0.1 baseline)

[Figma: AVENOR MHO Companion UI/UX](https://www.figma.com/design/LooERPg1Mq782fF4bWRj0N). Private repository continues to be the project source of truth; the editable Figma file is the visual reference. Do not expose personal data or change sharing permissions without owner consent.

- [00 · Design System](https://www.figma.com/design/LooERPg1Mq782fF4bWRj0N?node-id=3-30): tokens, typography, dark/light specimen, 12 local components; [feedback patterns](https://www.figma.com/design/LooERPg1Mq782fF4bWRj0N?node-id=8-14) for empty, missing/unknown data, loading, error, offline, destructive confirmation.
- [01 · Mobile — 18 modules](https://www.figma.com/design/LooERPg1Mq782fF4bWRj0N?node-id=5-14): 22 editable 390 × 844 frames (18 modules + Hunter & Planner hub + resource-adjustment & backup-preview detail); 151 mobile links read back/verified. Select Dashboard and Present to review. Sample actions only navigate, not update data. All data are labeled examples; values from earlier conversations are not live account state; map is a conceptual area placeholder, not a real game map.
- [02 · Tablet — responsive](https://www.figma.com/design/LooERPg1Mq782fF4bWRj0N?node-id=6-14): 1120 × 768 landscape Dashboard, Resource, Build, Upgrade; 800 × 1067 portrait Dashboard. The tablet frames are static visual examples; other modules inherit rules below. Tablet links could not be wired due to the free Figma Starter MCP call cap. No paid upgrade authorized.
- Review checks: all 22 mobile primary/detail screens and all 5 tablet frames fit their content viewport by measured Auto Layout bounds; visual render inspection of mobile Dashboard, Upgrade, Map, tablet Dashboard and main design system. After inspection, added event quick link and state specimen; their programmatic bounds/interaction checks passed; not all frames visually inspected individually. No real-device or browser test yet. Figma theme mode switch is represented as two collections and a light specimen, not wired to visually switch all frames in Starter.

## Visual language — Hunter Field Journal

Orignal utility-first journal. No in-game asset, borrowed art, damage ranking, or proprietary UI reproduction. Emphasize source-backed information and actionable gaps. Dark default; light alternative. CSS variables map to semantic Figma tokens, not hardcoded colors scattered across React screens.

| Semantic token | Dark | Light (specimen/source variables) |
| --- | --- | --- |
| bg | #101619 | #F4F5F0 |
| surface | #1A2224 | #FFFFFF |
| raised | #242F31 | use Figma Light token |
| border | #39474B | use Figma Light token |
| text | #F2F5ED | #182521 |
| muted | #BBC8C4 | use Figma Light token |
| accent | #A8D5A3 | #2C693E |
| onAccent | #142B1C | use Figma Light token |
| accentSoft | #2A4034 | use Figma Light token |
| amber / amberSoft | #F2C477 / #433822 | use Figma Light tokens |
| danger / dangerSoft | #FFB2AC / #492C2D | use Figma Light tokens |
| info | #A4C7E9 | use Figma Light token |

8 type styles (font family, size/line height): Manrope Display 30/36 ExtraBold, H1 24/30 Bold, H2 18/24 Bold, Value 22/28 ExtraBold; Inter Body 14/20 Regular, Label 13/18 Semi Bold, Caption 11/16 Medium, Small 12/17 Regular. Captions are supplemental; primary controls/fields retain readable body sizes. Self-host licensed WOFF2 if obtained; otherwise use system sans-serif fallback to avoid runtime font fetch. Respect user text scaling and reduced motion. Spacing 4/8/12/16/20/24/32; radius 8/12/16/24; 1px borders; minimum 48px touch target (including row controls), clear text contrast, visible keyboard focus and non-color status label. Verify WCAG contrast, zoom, touch and actual device ergonomics during implementation, not assumed passed from mockups.

Base components: Button (primary, secondary, danger, disabled), DataRow, Metric, NavItem (idle/active), Status (neutral, success, warning, error), Card, ProgressBar, Field, Search/filter, empty/error/loading/unknown/offline states, confirmation and safe preview. Use native semantic controls, labels with error association, keyboard/focus management, aria-live feedback, plain-language ID/EN translations. Prefer SVG/CSS original icons only if useful. Avoid giant UI library.

## Navigation model and routes (HashRouter, proposed)

Five persistent destinations on mobile: **Home · Hunter · Planner · Database · Settings**. Home has shortcuts to resource, inventory, analytics and event; Hunter and Planner open hubs with all modules in each group; Database leads to reference and map; Settings includes profile switch and data safety. Back navigation preserves list/search/scroll when feasible. Never lose unsaved data without prompt. Global app shell shows active profile and local/offline status accurately when implemented. Labels preserve official game terms, localized interface strings.

| Module | Suggested route | UI and core interaction | Required UX behavior |
|---|---|---|---|
| M01 Dashboard | #/ | Rank cards, favorite resource, upgrade progress, tasks, quick links/event | reactive from same profile's underlying data, event status/source; empty profile shows CTA |
| M02 Account Manager | #/hunter/account | profile card, rank details, profile switch/create/edit | explicit profile boundary, optional region/timezone/guild, no MHO credentials |
| M03 Resource Manager | #/resources | search, balance list, recent history, quick adjustment preview | plus/minus/set total; pin favorites, validate nonnegative integer, ledger transaction once, undo via correction |
| M04 Inventory Manager | #/inventory | filter, item list, add custom, material reference link | material and resource share ledger, no double count |
| M05 Character Manager | #/hunter/characters | filter, owned/planned list, selected details, upgrade link | optional stats unknown, instance identity, create/edit |
| M06 Weapon Manager | #/hunter/weapons | type/element filter, instanced weapons, Simple Control notes, build/upgrade | independent owned instances, fated link if known |
| M07 Visage/Buddy | #/hunter/visage | split collection lists, add, set in build | per-instance levels and role, optional stats unknown |
| M08 Equipment Manager | #/hunter/equipment | slot filter, gear list and details, build action | owned vs planned, rarity/skills optional |
| M09 Build Planner | #/hunter/builds | current loadout card, edit/duplicate/new, upgrade link | references stable IDs, missing-reference warning, no invented damage simulation |
| M10 Upgrade Planner | #/planner/upgrades | target card, cost vs balance, progress, gap, queue | manual priority, stage totals, partial/unknown cost, one shared allocation; plan does not spend |
| M11 Farming Planner | #/planner/farming | target gap, manual rate/day estimate, sources, record result, location link | verified/manual provenance, positive rate only, zero gap -> zero days; no drop-rate assumption |
| M12 Daily & Weekly | #/planner/tasks | daily progress/checklist, weekly, reset setting | toggle, tasks/history, server region and configured timezone, no assumed universal reset |
| M13 Event Manager | #/planner/events | event status/dates, reward/task card, shop link | no unverified countdown; historic events remain accessible |
| M14 Shop Manager | #/planner/shops | balance/expiry, offer list, plan total/remaining | price × quantity/pack, limits, expiry, shared currency allocation, confirmation before spend |
| M15 Game Database | #/database | search categories, catalog status, import, map link | version, source/patch/region, validation preview, atomic import; catalog separate from player data |
| M16 Interactive Map | #/database/map | area filter, schematic placeholder, location list, farming link | only real/verified coordinates and original/licensed maps; list works without map |
| M17 Progress Analytics | #/analytics | ledger-history chart, completed targets and activities, ledger link | true history and visible gaps, no data invented; synthetic chart label in design |
| M18 Settings & Sync | #/settings | offline/local status, backup/restore, profile, theme, locale, reset | schema-versioned backup preview, validate before import, backup current data, no sync until gate |

Hubs: #/hunter and #/planner. Detail routes to be named during implementation: #/resources/adjust, #/settings/backup. The Figma prototype intentionally does not include every dialog/form variant, nor claim every visible control updates data. Other detail screens (edit forms, filters, sorting, confirmation, import error, validation, event/history) use this shared system and require implementation/design refinement.

## Priority journeys

1. Dashboard -> Resource Manager -> Catat resource -> inspect selected resource, adjustment mode, old/new balance and notes -> Confirm or Cancel -> Resource manager. Validate, transaction once, update all linked views; correction logs preserve audit trail.
2. Dashboard -> Upgrade Planner -> Farming Planner -> source/map or record result -> resource adjustment -> dashboard. Upgrade cost metadata and deficit shown; no auto spending. Estimate optional; when source/rate unknown disclose.
3. Hunter -> Weapon/Character/Visage/Equipment -> Build Planner -> choose owned/reference entry or planned item -> save/duplicate -> optional upgrade. No invented stat; missing IDs display warning.
4. Planner -> Daily/Weekly, Event -> Shop -> plan purchase with price/limit/expiry -> review -> confirm if actual claim; no implicit consumption.
5. Settings -> Backup preview or select import -> validate schema/profile, show record counts and conflicts, confirm -> atomically restore/new profile. Invalid file causes no changes; manual JSON transfer is not multi-device sync.

## Responsive design

Treat Figma dimensions as CSS-pixel review targets, not physical device resolution; Xiaomi Pad 6 DPR/zoom and platform safe areas vary. 
- <600 CSS px: one-column 16px gutter, bottom 5-item navigation with 48px+ touch targets, sticky shell respecting safe-area-inset-bottom; scroll content rather than shrink text. Use rows/cards rather than horizontal tables. Keep important actions near thumb, no gesture-only UX.
- 600–839: wider gutters (24px), grid independent cards where width allows, portrait bottom nav (800 frame). List/detail can stack. Avoid stretched forms: cap single form width at ~640px.
- >=840: 216px sidebar with group routes and quick actions, 24px content gutters, two-column list/detail or dashboard; 3-column metrics, consistent focus/read order, sidebar can scroll when tall. Tablet landscape representative at 1120 × 768. Larger desktop layout continues naturally with max readable content width; dense tables only with an accessible narrow-screen alternative.
- 18 modules share cards/inputs/navigation; portrait/landscape orientation and browser window resizing must work, not force orientation. At 320px and large system font, labels wrap, no clipping/overflow, nav may use short localized labels. Avoid hover-only interactions. Verify device safe areas, keyboard, virtual keyboard form scroll, reduced motion.
- Native PWA no heavy install: React + TS strict, Vite, CSS variables/breakpoints, React Router HashRouter, IndexedDB/Dexie, Zod, native Service Worker exactly as ADR. i18n local dictionaries. CSS/SVG charts and schematic only; no map API, AI runtime, external libraries/services for design. Browser/real device QA remains release gate.

## Error, loading, empty and safety contract

- Empty (new profile/no history) offers clear add action; missing value = "Belum ada data"/"Belum diketahui", not forced 0. Distinguish actual zero. Mark user-provided, verified, stale and demo data with source, patch, region and date. No fake balance in production.
- Loading only when needed, stable skeleton; local data not lost on network failure. Persistent offline status with backup CTA; sync disabled. No request MHO credentials.
- Forms validate integer/range/quantity, show helpful inline errors and preserve input; show success only when transaction committed. On quota failure, explain backup/export and retry; backup can be evicted/cleared with browser data. Guard delete with explicit Cancel and confirm; ledger correction rather than deleting transaction.
- Backup before restore/clear, preview schema version/counts and profile, atomic validation and restore. Personal data confined to device in alpha. Do not present local-only as encryption or private website access. Manual backup transfer only. Optional sync not enabled.
- QA acceptance: implement user review decisions; test real Redmi/Pad 6 in portrait and landscape and desktop browser, ID/EN, dark/light, touch/keyboard, no horizontal overflow, storage quota/empty/error, offline/first load/safe updates, profile isolation, valid/invalid backup; verify same data across modules and no unconfirmed spend. Test actual device; Figma is a visual prototype, not proof of working PWA.

## Approval gate

Apon reviews palette, typography, navigation terms/hierarchy, dashboard priorities, tablet split-view, quick resource adjustment and backup. Fix design feedback before production coding. No deployment, provider setup or app scaffold created in this phase; earlier spike remains unchanged. Target Personal Alpha 18 January 2027; catalog completeness, private URL and sync are separate gates.
