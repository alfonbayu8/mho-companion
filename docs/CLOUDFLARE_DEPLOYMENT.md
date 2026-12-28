# Cloudflare Pages — deployment checklist

Status: both staging projects successfully deployed and opened in desktop Chromium on 20 Dec 2026 WIB. The websites are reachable publicly; indexing and ads remain disabled. Not a final production release.

Two Git-integrated **Pages** projects, not Workers, on the free plan for the prelaunch test. Do not enable paid products, DNS transfers, analytics or ads. Use the existing GitHub repository `alfonbayu8/mho-companion` and branch `feat/phase-3-foundation`; do not merge into main or change repository visibility. Authorize the integration for this repository only if prompted, not all repositories. Automatic preview branch deployments are disabled on both projects; production-branch builds are enabled. The public app must never contain Studio or private catalog snapshots.

| Setting | Player app (first) | Public portal (second) |
| --- | --- | --- |
| Verified project name | mho-companion-app | mho-companion-portal |
| Production branch | feat/phase-3-foundation | feat/phase-3-foundation |
| Root directory | repository root | repository root |
| Framework preset | None | None |
| Build command | npm run build:web-app | npm run build:portal |
| Build output directory | dist-web-app | dist-portal |
| NODE_VERSION | 24 | 24 |

Use Pages' normal dependency installation with the committed npm lockfile and Node 24. The portal additionally requires these build-time variables (verified actual HTTPS addresses observed in the Cloudflare dashboard):

- `MHO_WEB_PRODUCTION=1`
- `MHO_WEB_INDEX=0` for prelaunch QA
- `MHO_APP_ORIGIN=https://mho-companion-app.pages.dev`
- `MHO_PORTAL_ORIGIN=https://mho-companion-portal.pages.dev`
- `MHO_ENABLE_ADS=0` (or omit; build refuses 1)

The app and portal must remain distinct HTTPS origins. The app always sends a noindex header. During portal QA, noindex metadata and header, crawl-permitting robots configuration (so crawlers can see noindex), and no sitemap are emitted. This describes the new V1 SEO build; historical deployed staging may have older robots rules. **Noindex is not access control:** staging pages are publicly reachable; never upload any private material. Do not put Studio, backups, source tree, or unreleased reference data in either output. If direct upload is needed, upload only a separately verified built output, not the repository; prefer Git integration for updates.

## First successful staging deployment

| Project | Staging URL | First successful deployment |
| --- | --- | --- |
| Player app | https://mho-companion-app.pages.dev/ | ea5db61e-d704-400c-b456-9cf3dcdd6fa7 |
| Portal | https://mho-companion-portal.pages.dev/ | 723b48c3-2902-4fe6-8c45-380bdffd4b75 |

Both deployed Git commit `973fdc75187730b95c43979f2a56cf87dc5c676e` via the existing repository and development branch. Cloudflare API verified deployment status success and automatic production-branch builds enabled; preview branch builds and PR comments disabled. Portal build uses `MHO_WEB_INDEX=0` and `MHO_ENABLE_ADS=0`. No paid products were provisioned by this work, and no custom domain was purchased.

Live desktop browser smoke: app opened with blank local profile, art rendered, all-18-modules toggle revealed full list, Settings showed zero profiles and no installed catalog. Portal home rendered all six guides; live test inputs produced the expected results for upgrade deficit, Zenny/Energy, season shop and UTC-to-WIB/WITA/WIT; checklist changed from 0/5 to 2/5. Verified rendered portal robots metadata `noindex,nofollow` and actual cross-origin app link. No player test profile, backup or actual private information was uploaded. Initial app status did not show a controlling service worker; attempted browser reload was blocked by the test session's URL policy, so service-worker control, offline, backup migration, live HTTP response headers, and real phone/tablet checks remain unverified.

## Verify after deployment

- [x] Record both real dashboard-provided URLs and successful deployment commit SHA. No paid product activated by this work; the owner can review account billing separately.
- Check the app loads under HTTPS, strict CSP and noindex header, service worker registers, route navigation works, storage is isolated, backup/export/import works with disposable test data. Verify no requests to advertising or analytics providers.
- Read public portal on desktop and mobile/tablet, exercise calculators, cross-links, footer/privacy/about, and 404. Confirm real app URL, proper headers, no ads or private data assets. Test that no Studio path or candidate files are present.
- Existing local data at `http://127.0.0.1:8765` stays in that origin. Back up there and import into the new website; verify before deleting anything.
- After quality and content/rights review, choose whether to set `MHO_WEB_INDEX=1` and `MHO_PUBLICATION_APPROVED=1` for the portal and redeploy. Confirm canonical URLs, sitemap, robots and 404 noindex. Noindex is not a guarantee of non-discovery; for truly private data use local-only Studio.
- Advertising remains disabled pending publisher approval, rights and consent review. See [WEB_MONETIZATION.md](WEB_MONETIZATION.md).

Official references: [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/), [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/), [build image](https://developers.cloudflare.com/pages/configuration/build-image/), [headers](https://developers.cloudflare.com/pages/configuration/headers/).
