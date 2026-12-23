# Batch 16 — Design decisions

## 16.1 Visual direction — approved 2026-12-24
Hybrid Modern Gaming Dashboard + Cinematic Hunter Dashboard. Immersive imagery on discovery/dashboard/character/monster/Visage surfaces; clean readable functional surfaces for calculators, inventory and resources. Mobile-first HP and Xiaomi Pad 6, responsive desktop. Background imagery must not interfere with text; asset rights and performance review required. This approves direction, not final layouts or implementation.

Next review: 16.2 visual design system (palette, typography, surfaces, themes).

## 16.2 Design system and theme — approved with correction 2026-12-24
Owner rejects green throughout visual theme. Replace forest green with muted steel blue (#7895B2 proposed), including progress/success UI; use icon/text to distinguish statuses. Obsidian #101419, Charcoal #1A2028, Slate #29323C, Hunter Gold #D4AF67, Ivory #EAE6DD. Avoid green-tinted decorative imagery/overlays and light theme neutrals. Preserve authentic game item/element imagery and semantic data without recoloring unless owner requests otherwise. Dark/light/system, background intensity, reduced motion, Cinzel display and Inter interface proposed, tabular numbers, accessible contrast, solid functional panels. Supersedes earlier moss/forest theme guidance. Exact tokens subject to contrast testing.

Next review: 16.3 Responsive Layout & Navigation.

### 16.2 Palette revision — approved 2026-12-24
Royal Hunter supersedes earlier palette proposals: dominant navy #101D38 (60%), secondary royal blue #354F78 (30%), accent gold #FFC857 (10%), approximate visual hierarchy rather than strict pixel quotas. Neutral readable text, derived accessible light/system theme, no decorative green, preserve authentic game colors. Contrast-test semantic states and controls; gold progress with explicit labels/icons. Next review remains 16.3 Responsive Layout & Navigation, not yet approved.

## 16.3 Responsive layout and navigation — approved 2026-12-24
Owner clarifies Royal Hunter is a visual mood/nuance, not rigid hex values or mandatory flat colors; use harmonious shades, gradients, neutral surfaces and cinematic imagery as appropriate, avoid decorative green. Five destinations Home, Hunter, Planner, Database, Settings, with global search. Phone bottom navigation, tablet/desktop sidebar when space allows, portrait/landscape responsive layouts, list/detail and input/results side-by-side where practical. Preserve all 18 modules and cross-links. Next review 16.4 Home & Dashboard.

## 16.4 Home & Dashboard — approved 2026-12-24
Personalized cinematic welcome, account overview, today's farming/energy plan, priority targets, daily/weekly, quick actions, visual database exploration, events/notices; optional investigation/analytics widgets. Profile-scoped widget visibility/order and restore defaults. Unknown balances/limits remain unknown. Owner explicitly requires non-minimalist, image-rich design across the app: meaningful character, monster, gear and material imagery, cinematic backgrounds and rich visual hierarchy, without compromising readability, mobile performance or asset rights. Functional screens remain practical, not visually barren. Next review 16.5 Hunter & Character Pages.

## 16.5 Hunter & Character pages — approved 2026-12-24
Image-rich character gallery default, optional compact list, search/filters, cinematic character detail with overview, skills, equipment, Visage, Engraving and builds. Buddy, weapon, armor and Visage management galleries and progression links. Prior prototypes are illustrative only: no sample levels, stats, artwork or equipment identities are authoritative; use verified database and profile values, distinguish unknowns, validate assets/rights. Next review 16.6 Planner & Calculators.

## 16.6 Planner & Calculators — approved 2026-12-24
Image-rich workshop hub, visual build/loadout, wiki guide before calculators, item imagery, clear input/result and stage views, save target, inventory/resource tables with icons and deficits, target progress, monster/location/activity imagery in farming and energy planning. Preserve all Batch 14/15 decisions; responsive solid readable functional panels, verified data/assets only. Next review 16.7 Database & Wiki.

## 16.7 Database & Wiki — approved 2026-12-24
Image-rich searchable database hub, monster profiles with overview, weakness, drops and investigation tabs; interactive body-part diagrams only where verified data and suitable assets exist. Material details link sources, uses, verified Replenish, inventory and targets. Illustrated Wiki with contents and calculator links. Bidirectional catalog links, bookmarks, public reference access without mandatory profile; personal information profile-scoped. All previews illustrative. Next review 16.8 Event & Notice.

## 16.8 Event & Notice — approved 2026-12-24
Separate Event and Notice tabs; ongoing/upcoming events, featured artwork, verified countdowns, detail banner, requirements, rewards, official source and related targets. Notice categories maintenance/update/announcement/known issues. Left list/right detail on wide screens, separate list/detail on phones. Link dashboard, farming, resources and daily/weekly. Automatic official updates if feasible, otherwise curated timestamped data; no stale active events or invented dates. Next review 16.9 Supporting Pages.

## 16.9 Supporting pages — approved 2026-12-24
Daily/weekly customizable checklist, verified resets and history; Shop visual catalog with verified prices/currencies/limits/reset and target recommendations, manual confirmed purchases; Interactive Map zoom/filter/personal markers and farming links only with accurate game map/coordinates; Analytics based on recorded progress and known coverage; Account/Settings profile switching, dark/light/system, widget customization, English/Indonesian, backup/restore, optional sync subject to feasibility, privacy and credits. Local-first, no mandatory login. All previews illustrative. Next review 16.10 Final Design Review.

## 16.10 Final design review — approved 2026-12-24
All ten concepts approved; implementation pending. Modern Cinematic Hunter, Royal Hunter mood, image-rich non-minimalist, distinct page atmospheres, responsive HP/tablet/PC, dark/light/system, readable typography, restrained motion. Acceptance: retain 18 modules and Batch14/15 functions; accurate rights-cleared optimized imagery, clear hierarchy, accessible contrast, search/navigation, no clipping, responsive and functional testing before deployment. Illustrations are not final designs or data. No unapproved feature changes. Next Batch17 asset/performance/PWA concepts.
