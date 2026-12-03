# 1 in 8 Billion — A year at a time (v3.1.0)

Active source for **https://1in8b.run**, maintained by git-sanbu. A free, independently authored browser life game in English, Simplified Chinese and Korean.

Choose a personal wish, pick or accept a talent build, and live through twelve turning points from 18 to 78. Read the outcome of each decision, then experience the four intervening years one at a time. Each year shows its own event, score changes and talent activations; the wish panel and memories reflect only the years already reached. The workshop, community table and journey storylines can grow, change direction or be left behind.

## Play loop

- Six personal wishes with visible final-score and story-milestone conditions.
- Quick start, or eight-card talent draft and twenty-point allocation.
- Three recurring storylines, score trade-offs, and twelve named endings.
- A year-by-year reading flow: an age-18 choice, its age-18 outcome, annual events at 19–22, then the next choice at 23. The last annual event is at 77; the retrospective is at 78.
- Manual progression by default, with optional automatic reading at two speeds. It pauses at decisions and when leaving play or hiding the page. Earlier years can be reread in the memories.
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
- `src/yearly-playback.mjs`: independent reading projection, chronological memories and validated reading records. It reveals existing events without changing the rules.
- `src/yearly-copy.mjs`: English, Chinese and Korean annual-reading labels and help/privacy additions.
- `src/app.mjs`: setup, play, reading position, archives, sharing, postcard and backup flows.
- `src/style.css`: responsive postcard / journal / bookshelf design.
- `scripts/build.mjs`: deterministic hashed modules and fifteen localized HTML pages.
- `worker.mjs`: route allowlist, retired-resource responses and security headers.

Release 3.1.0 changes the reading interface, not the game rules. Version 1, version 2 and version 3 engines and released event data remain frozen; new lives still use rules version 3. Earlier saves dispatch to their original engines and content, and version 1 does not acquire invented annual events. Tests include fixed hashes of earlier completed stories. Never change an already released ruleset's data in place: saves replay from the seed, build and choice sequence.

Version 3 saves use the existing localStorage life key; the compatible collection schema adds endings, wishes and twenty archived runs. A separate structured reading record binds the exact run to its choice-outcome or annual-event position. It restores the current year after reload or language changes and accepts older boolean/result-screen records. A newly finished run enters the shelf only after the player advances from the final year to the retrospective; completing the twelfth choice alone does not archive it. Collection writes merge completed progress from other tabs. The active in-progress save is one slot per browser; the last write wins across tabs.

Sharing preserves the scenario, rules version and daily mode across language changes. It excludes the player's build and choices. Backups include current progress, the shelf and `readingPosition`; the previous `reading` boolean remains for compatibility. Restore validates data before asking to replace the current browser's copy. See [the yearly-reading design](docs/YEARLY-READING-DESIGN.md) for timeline, projection and migration details.

## Reference and ownership

The talent draft, allocation, conditional events and replay collection were informed by the MIT-licensed [VickScarlet/remake](https://github.com/VickScarlet/remake), inspected at `f04888e202e5dfca0df48c51b8a099dc03cf08b4`. The implementation, fiction, translations and visual design here are independently authored. See `THIRD_PARTY_NOTICES.md`, `/reference-license.txt` and the About page. There is no affiliation or endorsement.

The public [feedback repository](https://github.com/git-sanbu/1in8b-run) holds site information and issue templates. This directory is the implementation source.

## Validation

Engine tests cover original-rule compatibility, deterministic replay, valid drafts, locked choices, conditional callbacks, goal conjunctions, ending reachability, daily date boundaries, corrupt saves, profile limits and duplicate-free archives. `tests/yearly-playback.test.mjs` covers the annual sequence, score reconciliation, future-state isolation, old rules, reading identity and cursor migration. These are coverage descriptions, not a record of a particular test run.

Browser verification must cover all supported languages, mobile widths, a complete life through age 77, delayed archiving at 78, exact-year reload/resume, automatic-reading pauses, shared links, shelf isolation, downloads, backup cursor restore and failure paths. Record measured results and limits in the release evidence. No retention or player-satisfaction claim follows from these checks.
