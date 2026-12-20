# Cloudflare Pages — deployment checklist

Status: prepared build configuration; Cloudflare account access and live deployment not yet verified (20 Dec 2026 WIB).

Two Git-integrated **Pages** projects, not Workers, on the free plan for the prelaunch test. Do not enable paid products, DNS transfers, analytics or ads. Use the existing GitHub repository `alfonbayu8/mho-companion` and branch `feat/phase-3-foundation`; do not merge into main or change repository visibility. Authorize the integration for this repository only if prompted, not all repositories. Disable automatic preview branch deployments if possible. The public app must never contain Studio or private catalog snapshots.

| Setting | Player app (first) | Public portal (second) |
| --- | --- | --- |
| Suggested project name (availability unverified) | mho-companion-app | mho-companion-portal |
| Production branch | feat/phase-3-foundation | feat/phase-3-foundation |
| Root directory | repository root | repository root |
| Framework preset | None | None |
| Build command | npm run build:web-app | npm run build:portal |
| Build output directory | dist-web-app | dist-portal |
| NODE_VERSION | 24 | 24 |

Use Pages' normal dependency installation with the committed npm lockfile and Node 24. The portal additionally requires these build-time variables (replace the placeholders with the actual HTTPS addresses observed in the Cloudflare dashboard; never publish placeholder origins):

- `MHO_WEB_PRODUCTION=1`
- `MHO_WEB_INDEX=0` for prelaunch QA
- `MHO_APP_ORIGIN=https://<actual-app-project>.pages.dev`
- `MHO_PORTAL_ORIGIN=https://<actual-portal-project>.pages.dev`
- `MHO_ENABLE_ADS=0` (or omit; build refuses 1)

The app and portal must remain distinct HTTPS origins. The app always sends a noindex header. During portal QA, noindex metadata and header, disallow robots configuration and no sitemap are emitted. **Noindex is not access control:** staging pages are publicly reachable; never upload any private material. Do not put Studio, backups, source tree, or unreleased reference data in either output. If direct upload is needed, upload only a separately verified built output, not the repository; prefer Git integration for updates.

## Verify after deployment

- Record both real dashboard-provided URLs and successful deployment commit SHAs. Confirm no unexpected spend.
- Check the app loads under HTTPS, strict CSP and noindex header, service worker registers, route navigation works, storage is isolated, backup/export/import works with disposable test data. Verify no requests to advertising or analytics providers.
- Read public portal on desktop and mobile/tablet, exercise calculators, cross-links, footer/privacy/about, and 404. Confirm real app URL, proper headers, no ads or private data assets. Test that no Studio path or candidate files are present.
- Existing local data at `http://127.0.0.1:8765` stays in that origin. Back up there and import into the new website; verify before deleting anything.
- After quality and content/rights review, choose whether to set `MHO_WEB_INDEX=1` for the portal and redeploy. Confirm canonical URLs, sitemap, robots and 404 noindex. Noindex is not a guarantee of non-discovery; for truly private data use local-only Studio.
- Advertising remains disabled pending publisher approval, rights and consent review. See [WEB_MONETIZATION.md](WEB_MONETIZATION.md).

Official references: [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/), [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/), [build image](https://developers.cloudflare.com/pages/configuration/build-image/), [headers](https://developers.cloudflare.com/pages/configuration/headers/).
