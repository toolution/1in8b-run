# 1 in 8 Billion — original choices edition

Active source for **https://1in8b.run**, rebuilt October 28, 2026. The user requested retaining the 1 in 8 Billion name while rebuilding the content.

This release uses a newly authored vanilla JavaScript engine, 17 fictional situations, original English / Simplified Chinese / Korean copy, and new CSS/SVG artwork. No source, scripts, HTML, translations, styles, images, datasets, or terms were copied from the previous hosted release.

## Run and deploy

```sh
npm ci
npm test
npm run build
npm run dev
```

The local preview is at `http://127.0.0.1:4178`. Deployment uses the existing Cloudflare Worker `one-in-eight-billion-forest` and custom domain `1in8b.run`:

```sh
npm run build
npm run deploy
node scripts/verify-production.mjs CURRENT_VERSION_ID
```

The verification script checks all build files against their live response bytes, retired script URLs, and language routing. It writes a report beside this project at `../production-verification.json`.

## Structure

- `src/events.mjs`: original fictional scenarios and explicit game effects.
- `src/engine.mjs`: deterministic scenarios, validated saves, and score calculation.
- `src/locales.mjs`: all interface, informational, privacy, and terms text.
- `src/app.mjs`: local save, choices, journal, export, and scenario sharing.
- `src/style.css` and `public/assets/mark.svg`: original visual assets.
- `scripts/build.mjs`: creates 15 HTML pages and hashed modules/styles in `dist/`.
- `worker.mjs`: exact current route allowlist, withdrawal responses, security headers, and language routing.

There are twelve decisions from age 18 to 73; the closing retrospective is at age 78. Scores are fictional, stay within 0–100, and represent neither real demographics nor an evaluation of a person. Saves contain only a scenario code and choice numbers in browser local storage. A shared code reproduces situations, not choices. No backend database, accounts, payments, advertisements, analytics, or external fonts are included.

## Deployment controls

All requests reach the Worker first. New pages and hashed assets form a fresh asset manifest. Legacy JavaScript, retired locales, and old game/community/purchase routes return 410; unrelated unknown URLs return 404. Current terms, privacy, and operator information are independently written. Preview hosts receive `X-Robots-Tag: noindex, nofollow`.

HTML uses `Cache-Control: no-store, no-transform` to prevent Cloudflare's automatic analytics injection. Keep this header when changing the Worker. CSP allows only the site's own resources. There is no service worker in either the inspected previous project or this release.

The older October 22/27 source directory is retired and must not be redeployed. Roll back only to a verified version of this new implementation.

## Feedback repository

https://github.com/git-sanbu/1in8b-run is a website introduction and feedback repository. It contains README files and issue templates, not the former game's bundles. Its two current README files were updated to describe this release; the implementation is delivered locally here.
