# Version 1 — UI/UX Pro Max checkpoint (2026-12-28)

Base: feat/v1-ui-ux-refinement, 441c1b04600c53fc61e5238e870b4825709062f9.
Owner approved use of [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). Reviewed upstream SKILL.md and used its Python search engine against the UX and React datasets in a temporary directory, not a new application dependency. Preserve Royal Hunter palettes, original category illustrations, 18 modules and local-first database scope.

## Auditable reference
- Upstream skill instructions: .claude/skills/ui-ux-pro-max/SKILL.md.
- Reviewed Git blobs: core.py 88e99ea4aab99b9790f46616c948176bd2b6d494; ux-guidelines.csv 5c03eb6c1edee94b02aabdffb5c705b583778ad5; stacks/react.csv f16701a572099fa2f6baaef9adf4f545a0902a0e. MIT upstream license; no upstream code or dataset embedded in shipped app.
- Targeted search: focus not obscured, dialog focus restore, error feedback form, touch target size, chip collection reflow, contextual live badge updates, heading hierarchy; React: form error focus, dialog keyboard focus, input latency memo. Prioritized focus visibility, modal focus, semantic tables, input safety and contextual feedback. Not a wholesale design-system regeneration or a claim that all recommendations were implemented.

## Implemented
- Shell measures rendered header and bottom navigation heights with ResizeObserver and resize fallback, including mobile safe areas; CSS scroll padding and content bottom space track those measurements. Wiki anchors avoid stacking obsolete fixed offsets.
- LocalModal heading is programmatically linked to the native dialog; scoped focus restoration fallback respects route changes, newly opened dialogs and focus already assigned by the browser.
- Shared ScrollTable wrapper used in Wiki calculator/reference tables, Monster Atlas and Visage Album; preserves native table markup, local scrolling, localized overflow-only hint and focusable scroll region when measured overflow exists.
- Global Search suppresses Enter navigation during IME composition, key repeat, modifier combinations and incomplete catalog reads; search count reports contextual loading/results. Module picker provides a named live result count. Global search result art reserves dimensions.
- Monster study counter buttons, checkboxes and progress bar gain contextual accessible names. Shared table counter target sizing, text wrapping, readable phone prose and Wiki disclosure targets improved. No recipe, storage, game data, schema, ads, SEO or deployment changes.

## Validation
280/280 Vitest (59 files), including five new pure-rule/semantic-render tests. TypeScript and build pass (62 core assets, build 9022430a8b11d3a8ef76). SW VM, 64-file artifact/loopback HTTP and 120 opaque palette pair checks passed (dark 5.37:1, light 5.75:1 minimum). Local Chromium wrapper exists but target executable /usr/lib/chromium/chromium is absent; no native browser/device or screen-reader interaction test, screenshot-based design acceptance, actual PWA install or full WCAG-conformance claim. Prior cloud preview was blocked. Do not keep creating new feature batches just to repeat these structural checks. Next verify rendered interaction at phone/tablet/laptop widths on this exact branch when browser becomes usable; fix demonstrated defects only.

### Direct browser QA follow-up
GitHub Actions workflow `.github/workflows/browser-qa.yml` uses Playwright Chromium on a loopback-only production preview, creates synthetic local profiles, checks 20 routes at 360×800, 800×1280, 1280×800 and 1366×768, modal/search interaction, scroll regions, persistence and uncaught errors. Screenshots and reports are retained as CI artifacts for seven days. No deployed app or existing user profile is touched. Run #2 (52238830026) demonstrated phone route rendering, scroll regions and persistence pass; pressing Escape with a populated module picker failed, and the remaining modal blocked the global-search check. Added explicit IME-aware dialog Escape handling and failure isolation in the test script. 281/281 local Vitest and production build bb951a7b2d74aefc467a pass; corrected browser run required to establish native acceptance. Device sizes are emulated, not physical hardware or comprehensive visual review.
