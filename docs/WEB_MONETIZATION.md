# MHO Companion — Web-only direction (20 Dec 2026 WIB)

Owner decision: discontinue Android APK and Windows EXE work. Browser web/PWA remains; do not plan native packaging or store release. Keep the 18-module Companion and internal Database Studio. Prioritize original public guides, useful calculators, verified data and discoverability, then advertising. The previous v1 planning documents remain historical and are superseded on distribution scope.

## Architecture and cost
- **Public portal**: static crawlable Indonesian HTML, six initial editorial guides, four calculators and session checklist; no login, no game data payload, no tracking enabled. The portal is a future advertising surface.
- **Player web app**: separate HTTPS origin, same React/Dexie/PWA app and 18 modules; no advertising/analytics code or third-party scripts. The app and portal can be different subdomains of a domain controlled by the owner. The Studio stays local and never ships with the public app.
- **Hosting candidate**: two Cloudflare Pages projects (public portal and player app), initially free tier if limits and terms suit the owner. Domain purchase is optional for development; a domain owned/controlled by the publisher may be required for ad approval. Free hosting does not imply free domains or ad eligibility. No paid services provisioned. See [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) and [custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/).
- GitHub is source control, not the production monetized site. GitHub Pages restricts use as free hosting for online businesses or commercial SaaS ([terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features)).
- Existing local storage at 127.0.0.1:8765 does not migrate to a new HTTPS origin automatically. Export workspace/profile and catalog; import on new site and verify before clearing previous origin. No cloud account or sync required.

## Build and deployment preparation
The two deployable outputs must stay on different origins. This separation prevents future portal ad scripts from reading IndexedDB player data on the application origin through ordinary same-origin access. Do not iframe the player app or put ads on its origin. Never publish Studio or private catalog files. Never upload the whole repository as a hosting artifact.
- App: `npm ci && npm run build:web-app`; output `dist-web-app` (includes strict host headers). PWA requires root scope. Use own HTTPS origin.
- Portal: `npm ci && npm run build:portal`; output `dist-portal`. Preview defaults to local noindex and links to 127.0.0.1:8765.
- Production portal build requires env values `MHO_WEB_PRODUCTION=1`, `MHO_PORTAL_ORIGIN=https://<owned-public-host>`, `MHO_APP_ORIGIN=https://<owned-app-host>` (distinct actual origins). Generates canonical links, sitemap and robots. Ads remain off. Run on CI or cloud, not work laptop. No auto-deploy pipeline or live domain created.
- Local preview: START_MHO.cmd (8765), START_PORTAL.cmd (8767); separate START_STUDIO.cmd (8766). No new dependency. Use exact loopback URL and existing Python runtime.
- Builds include original project art and independently written guides; no candidate database, private info or copied wiki/game artwork.

## Ad activation gates
Prefer Google AdSense (subject to approval; not an earnings guarantee). Ad placement candidate: one responsive in-content slot after substantive guide content, optional second after meaningful content only if site policy/UX permits. Never near input/submit/navigation, on personal/empty/error pages, or as a misleading button, pop-up, obstructive overlay, or forced watch. Initially no layout gap when ads are off. Current build deliberately blocks `MHO_ENABLE_ADS=1`; a code/config revision is required before activation.

1. Public HTTPS site and original useful, complete pages; review actual desktop, Android and tablet browser. Confirm rights for all displayed content and game name/branding in context. No publisher logo or copyrighted game artwork. Factual citations do not automatically establish permission for bulk redistribution or monetization. The historical candidate in GitHub must not be deployed or expanded publicly.
2. Owner signs into/creates AdSense with their own email and identity, registers the controlled site, verifies ownership and awaits decision. Do not store publisher credentials in chat/repo. Check official [eligibility](https://support.google.com/adsense/answer/9724) and [site readiness](https://support.google.com/adsense/answer/7299563).
3. After approval, owner supplies nonsecret publisher/slot identifiers via site configuration, confirms privacy/contact details, region/consent settings and actual ads.txt content. No fabricated publisher IDs or ads.txt. Implement authorized ad integration only on the isolated portal and revise CSP to exact approved providers. Google requires certified CMP/TCF when serving personalized ads in the EEA, UK, Switzerland; follow current [consent requirements](https://support.google.com/adsense/answer/13554116), verify actual rules for both personalized and nonpersonalized ads. Update privacy disclosure before scripts go live.
4. Test actual consent refusal/acceptance, ad blocker, small-screen layout, no data leakage and no requests on player/Studio origin. Verify site approval/ads.txt. No self-clicks, automated clicks, paid/bot traffic, or promises of income. Measure real traffic only with approved privacy-aware setup; original SEO pages are discoverability work, not a guarantee of visits.

## Next priorities
- Verify real game event/upgrade/material facts and rights; review queue and local-only candidate file support this. For public database, create a separate reviewed release with explicit permissions and publish only that data; no scraping of unapproved sources.
- Add original searchable guides/tools for frequently needed player decisions, English equivalents with real value (not thin generated pages), and current verified patch context. SEO technical setup cannot replace useful content.
- Run native browser/manual QA, then decide actual hosting origins. Owner action only when an account/domain/permission step truly requires it.
- Apply for ads after content and site are ready. Revenue depends on legitimate readership and ad demand; zero is possible.
