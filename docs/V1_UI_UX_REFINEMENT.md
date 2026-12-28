# Version 1 — UI/UX refinement (2026-12-28)

Base: feat/v1-pre-seo-freeze, ebd8614f17515fe861c1b40c5fad819576c89c2d.
Owner clarification: UI/UX must continue; the earlier feature freeze is not design acceptance. Retain local-first functionality, 18 modules, Royal Hunter dark/light, original category art, and existing data scope. No SEO, deployment, monetization, game data or schema edits.

## Implemented
- Persistent module picker from every group including Settings. Search all 18 modules and Wiki, prioritize current group, show relevant local category artwork (except Data Saver), current-route indication, accessible native dialog and keyboard input. Existing contextual scroller, desktop sidebar, five mobile primary destinations and global search remain. Phone context row reserves a non-scrolling Modules button rather than requiring discovery by swiping.
- Dashboard: prominent direct actions for quick resource capture, upgrade targets and Event & Notice before long widgets; distinguish primary/secondary hero actions. Compact phone hero, taller button targets, rounded rank area, balanced 2-column tablet widget layout and full last widget. Data Saver removes visual artwork from new shortcuts and picker.
- Resource/Inventory: item discovery and balances now precede secondary Replenish operation. Mobile resource cards put long identity and balances on separate rows, preserving unknown/recorded and deficit labels. No stock or planner mutation.
- Event & Notice: retain requested desktop master/detail index and mobile drill-down; mobile detail hides only redundant filter controls, retains source notice, adds prominent return button, restores focus to selected index item when returning.
- Shared refinements: narrower/shorter mastheads on phones, responsive masthead buttons/stats, safe wrapping of form labels and controls, visible focus, larger event and navigation targets, no new artwork or external requests. Existing palettes and motion preferences retained.

## Tests and acceptance
275/275 Vitest across 58 files, including two new navigation tests and deliberately updated Settings navigation expectation. TypeScript and production build passed (62 core precache assets, a0ece86f27fb9dbe553a). SW VM, 64-file artifact/loopback HTTP + portrait exclusion, 120 opaque palette contrast pairs passed. Structural checks only: native Chromium executable remains unavailable and prior cloud preview was inaccessible (403). No screenshot, real-device layout, keyboard operation, touch, native dialog or install/offline E2E claim. Need actual phone/Pad 6/laptop visual and interaction acceptance before design final/public release. No database expansion or deployment.

## Next
UI/UX remains an active acceptance task, not frozen. On next continuation, focus on actual rendered visual QA of this exact branch if usable local browser becomes available (not old deployed previews); correct critical visual usability defects without extending unrelated features. No screenshot collection from owner required.

Follow-up: [V1 UI/UX Pro Max checkpoint](V1_UI_UX_PRO_MAX.md) extends shared accessibility ergonomics; its test totals and remaining acceptance status supersede this checkpoint.
