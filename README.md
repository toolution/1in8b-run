# 1 in 8 Billion — Living stories (v3.0.0)

Active source for **https://1in8b.run**, maintained by git-sanbu. A free, independently authored browser life game in English, Simplified Chinese and Korean.

Choose a personal wish, pick or accept a talent build, and live through twelve turning points from 18 to 78. Decisions have explicit consequences and conditional callbacks. The workshop, community table and journey storylines can grow, change direction or be left behind. Four annual moments between decisions add small surprises.

## Play loop

- Six personal wishes with visible final-score and story-milestone conditions.
- Quick start, or eight-card talent draft and twenty-point allocation.
- Three recurring storylines, score trade-offs, and twelve named endings.
- A daily shared starting setting and draft, keyed to the UTC date. It has no ranking or completion deadline. Daily lives disable rerolls and carried talents.
- A local shelf of the most recent twenty finished lives. Read a story without replacing the current life; replay its beginning with different choices.
- A downloadable story, PNG life postcard, and JSON progress backup with local restore.
- An optional carried talent for the next regular draft.

Scores are fictional game mechanics, not demographics or an assessment of a person's worth. The game has no backend database, account, purchase, ad, analytics script or external font.

## Develop and release

```sh
npm ci
npm test
npm run build
PORT=4188 npm run dev
```

The default preview port is 4178; this working copy uses 4188. All previews are marked `noindex, nofollow`.

```sh
npm run build
npm run deploy
node scripts/verify-production.mjs CURRENT_VERSION_ID
```

Deployment targets only Cloudflare Worker `one-in-eight-billion-forest` and custom domain `1in8b.run`. Production verification compares every built file with its live response bytes and checks retired scripts and language routing. Do not deploy the retired October 22 project.

## Architecture and compatibility

- `src/journey-engine.mjs`: version 3 rules, wishes, endings, daily seeds, bounded profile and archive restoration.
- `src/journey-data.mjs`: independently authored three-language stories, outcomes, wishes and ending conditions.
- `src/journey-copy.mjs`: current UI, help and privacy copy layered over the earlier dictionaries.
- `src/app.mjs`: setup, play, reading position, archives, sharing, postcard and backup flows.
- `src/style.css`: responsive postcard / journal / bookshelf design.
- `scripts/build.mjs`: deterministic hashed modules and fifteen localized HTML pages.
- `worker.mjs`: route allowlist, retired-resource responses and security headers.

The original `engine.mjs`, `events.mjs`, `restart-engine.mjs`, `restart-data.mjs` and `restart-events.mjs` remain unchanged. Version 1 and version 2 saves dispatch to their original engines and content; tests include fixed hashes of earlier completed stories. Never change an already released ruleset's data in place: saves replay from the seed, build and choice sequence.

Version 3 saves use the existing localStorage life key; the compatible collection schema adds endings, wishes and twenty archived runs. A separate small record retains the last choice's result-screen position. Collection writes merge completed progress from other tabs. The active in-progress save is one slot per browser; the last write wins across tabs.

Sharing preserves the scenario, rules version and daily mode across language changes. It excludes the player's build and choices. Backups include current progress and the shelf; restore validates data before asking to replace the current browser's copy.

## Reference and ownership

The talent draft, allocation, conditional events and replay collection were informed by the MIT-licensed [VickScarlet/remake](https://github.com/VickScarlet/remake), inspected at `f04888e202e5dfca0df48c51b8a099dc03cf08b4`. The implementation, fiction, translations and visual design here are independently authored. See `THIRD_PARTY_NOTICES.md`, `/reference-license.txt` and the About page. There is no affiliation or endorsement.

The public [feedback repository](https://github.com/git-sanbu/1in8b-run) holds site information and issue templates. This directory is the implementation source.

## Validation

Engine tests cover original-rule compatibility, deterministic replay, valid drafts, locked choices, conditional callbacks, goal conjunctions, ending reachability, daily date boundaries, corrupt saves, profile limits and duplicate-free archives. Browser verification must cover all supported languages, mobile widths, a complete life, reload/resume, shared links, shelf isolation, downloads, restore and failure paths. See the release report delivered with this version for measured results and limits. No retention or player-satisfaction claim follows from these checks.
