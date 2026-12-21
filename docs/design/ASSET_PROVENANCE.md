# MHO Companion foundation assets

Date: 20 December 2026. Brand and UI are original; the game and Game8 are references, not sources of copied artwork or text. The Game8 MHO wiki and HBG build guide were observed for information grouping, equipment/skill associations, element selectors and category label/icon relationships. Game8's site indicates reuse of its data/images without permission is prohibited. Do not scrape or redistribute Game8 assets or editorial prose. Link to original source when useful; source/patch/region and distribution permission are separate checks. This is not a legal license determination.

- public/art/{forest,hunter,weapon,material,monster,journal}.webp: 512px crop/optimized assets from original generated generic fantasy art atlas created for Phase 2.1. Depictions are category art, not real MHO characters, weapons, monster portraits, material icons or maps. Do not claim an illustrated entity matches a specific game item. Do not use as factual reference.
- public/icon192.png, public/icon512.png: original typography-only MHO mark on charcoal/moss background, replacing the historical letter A for the MHO Companion rebrand. No game logo or proprietary asset.
- No runtime external image requests. No game screenshots in the repository. Actual MHO asset usage is pending provenance and permission review for public distribution.

## Phase 6.1
- `public/art/expedition.webp`: original generated generic fantasy wilderness (an anonymous traveler, river valley and mountain trail), 1200 × 800 WebP, optimized from a 1536 × 1024 original. It is not a Monster Hunter Outlanders location, character or screenshot. Used as atmosphere on the dashboard only, with no runtime remote fetches. No third-party art added.

## Phase 6.2
- `public/art/{collection-cover,armory-cover,loadout-cover,archive-cover}.webp`: original four-scene generated fantasy atlas, cropped into 600×600 WebP covers. Scenes are a generic expedition camp, an invented armory, a parchment planning table, and a fantasy natural-history library. Used for module covers and matching navigation tiles. The artwork is illustrative only, not specific MHO characters, weapons, locations, items, or Game8 art. No runtime remote image requests.

## Phase 6.3
- `public/art/{supply-cover,forge-cover,agenda-cover,market-cover}.webp`: four original generated fantasy scenes (provisions, forge, blank journal/timekeeping instruments, marketplace), cropped and optimized to 600×600. Total 354,790 bytes. They illustrate module categories only; no asset depicts an identified MHO item, NPC, location, or UI. No third-party artwork copied or runtime remote image requests.
- Farming reuses the original Phase 6.1 expedition image. Resource and Inventory intentionally share the supply cover because they share one ledger. Tasks and Events share agenda imagery because both use recorded time.

## Phase 6.4 — wallpaper
- `public/art/wilderness-wallpaper.webp`: original generated wilderness landscape, imagined forest valley, misty mountains, waterfalls, anonymous expedition traveler, and invented distant horned creature. Optimized 1440 × 960 WebP (about 171 KiB). It is atmospheric art, not a MHO game location, monster, screenshot or real reference. No official game art bundled.
- Optional user-selected PNG/JPEG/WebP screenshot stays on that device in a separate IndexedDB database after local canvas re-encoding. No upload, copied official image, remote link or exported player backup inclusion.
