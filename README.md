# 1 in 8 Billion — talents, choices & chance (v2.0.0)

Active source for **https://1in8b.run**, rebuilt October 28, 2026. The user requested retaining the 1 in 8 Billion name while rebuilding the content.

This release uses an independently written vanilla JavaScript engine, 18 talents, 6 fictional starting settings, 29 major scenarios, 36 annual events, 12 achievements, full English / Simplified Chinese / Korean copy, and original CSS/SVG artwork. No source, scripts, HTML, translations, styles, images, datasets, or terms were copied from the previous hosted release.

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
- `src/restart-engine.mjs`: talent drafts, allocation, conditional years, achievements, collection, and v1 compatibility.
- `src/restart-data.mjs` and `src/restart-events.mjs`: new talents, settings, annual stories, major decisions, and achievements.
- `src/restart-copy.mjs`: new-edition interface text in three languages.
- `src/app.mjs`: setup, local save, choices, journal, export, scenario sharing, and talent carry.
- `src/style.css` and `public/assets/mark.svg`: original visual assets.
- `scripts/build.mjs`: creates 15 HTML pages and hashed modules/styles in `dist/`.
- `worker.mjs`: exact current route allowlist, withdrawal responses, security headers, and language routing.

There are twelve decisions from age 18 to 73; the closing retrospective is at age 78. Scores are fictional, stay within 0–100, and represent neither real demographics nor an evaluation of a person. Draft eight talents and select three compatible ones, with two free redraws. Allocate twenty starting points (0–10 per priority). Each major decision is followed by four conditional annual events, for 48 annual events per life. Completed lives contribute to a local collection, with one optional talent guaranteed in the next draft. Saves contain the scenario code, rules edition, talent build, point allocation, and choice numbers in browser local storage. Share links include the scenario code and rules edition; other players choose their own builds, so later events can differ. Earlier v1 saves keep their original rules. No backend database, accounts, payments, advertisements, analytics, or external fonts are included.

## Deployment controls

All requests reach the Worker first. New pages and hashed assets form a fresh asset manifest. Legacy JavaScript, retired locales, and old game/community/purchase routes return 410; unrelated unknown URLs return 404. Current terms, privacy, and operator information are independently written. Preview hosts receive `X-Robots-Tag: noindex, nofollow`.

HTML uses `Cache-Control: no-store, no-transform` to prevent Cloudflare's automatic analytics injection. Keep this header when changing the Worker. CSP allows only the site's own resources. There is no service worker in either the inspected previous project or this release.

The older October 22/27 source directory is retired and must not be redeployed. Roll back only to a verified version of this new implementation.

## Feedback repository

https://github.com/git-sanbu/1in8b-run is a website introduction and feedback repository. It contains README files and issue templates, not the former game's bundles. Its two current README files were updated to describe this release; the implementation is delivered locally here.

## Design reference and validation

The talent draft, initial allocation, conditional annual events, and replay collection were informed by [VickScarlet/remake](https://github.com/VickScarlet/remake) (formerly lifeRestart), inspected at commit `f04888e202e5dfca0df48c51b8a099dc03cf08b4`. The code, stories, translations, and UI here are independently written. No upstream source or event sheets are bundled. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the reference MIT notice and [docs/OVERSEAS-DESIGN.md](docs/OVERSEAS-DESIGN.md) for adaptation decisions.

`npm test` covers deterministic drafts, exclusions, allocation, conditional chains, locked options, varied builds, completed-run deduplication, talent carry, localization completeness, exact v1 compatibility, and Worker routing/security behavior. Browser QA covers English, Chinese, Korean, mobile widths, persistence, sharing, and story export.
