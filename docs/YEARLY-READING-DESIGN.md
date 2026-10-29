# A year at a time — release 3.1.0

The yearly interface lets players notice the small events between major decisions. A choice has an immediate consequence, then each following year receives its own card, score change and place in the memories. Players control the pace and can leave at any year without losing their reading position.

This is a presentation release. The package version is 3.1.0; new lives continue to use game rules version 3. Released v1, v2 and v3 engines, event selection, event data, scoring and ending conditions remain unchanged. The same valid run must produce the same final story and scores as before.

## Time and progression

For v2 and v3, the visible sequence is:

```text
18: choose → 18: read the outcome → 19 → 20 → 21 → 22
23: choose → 23: read the outcome → 24 → 25 → 26 → 27
…
73: choose → 73: read the outcome → 74 → 75 → 76 → 77
78: retrospective, ending and shelf entry
```

There are twelve decisions and forty-eight intervening annual events. The outcome and its decision share an age; they are two views of the same year. Ages 18 through 77 account for sixty lived years. Age 78 is the retrospective, not an extra randomly generated annual event.

The player first chooses at a turning point. The resulting screen displays only that choice's immediate outcome. Each next action reveals one annual event. After the fourth annual event, the next action opens the next turning point; after age 77 it opens the retrospective. Automatic reading uses the same advance operation.

Version 1 has no annual-event data. Its existing five-year decision progression and outcome screens remain valid; the interface must not invent years or effects to fill those gaps.

## A separate projection over the rules

`src/yearly-playback.mjs` owns the reading model. The existing engine still derives the resolved five-year chapter from the seed, configuration and choice sequence. The playback layer projects that result to the player's current reading position without mutating the run or changing engine dispatch.

`getPlaybackFrame(run, reading)` returns a frame with `state`, `phase`, `entry`, `year`, `nextAge`, `finalYear` and `complete`:

- `decision`: the player must make the next major choice.
- `outcome`: the current choice's direct consequence, with `year: 0`.
- `year`: one revealed annual event, with `year: 1` through `4`.
- `summary`: the finished retrospective after the last year's advance.

During outcome or annual reading, the projection starts with the state before the most recent choice. It adds the recorded, effective choice delta, then only the annual deltas already reached. Using the engine's recorded deltas preserves clamping at 0 and 100, daily effects and talent effects. It does not substitute the final chapter's scores or split its aggregate change evenly across years.

Flags follow the corresponding rules version: v3 choice and annual flags include removals; v2 keeps its original priority and annual flag behavior. The projection includes only reached event IDs and talent activations. Version 3 wish progress is recalculated from those current scores and flags. The current year's card and wish panel therefore describe the same moment.

The projected history trims the latest chapter to the revealed annual events, clears the next decision event while reading, and withholds the ending and final achievements. A partially read final chapter remains incomplete even though the underlying engine can already derive its final result. The UI must receive this projected state wherever it displays the current age, scores, wish progress or memories.

This restriction concerns visible story state. The client can derive a complete chapter locally; no security or hidden-server claim is implied.

## Memories

`getTimeline(state)` flattens the supplied history into chronological entries. Each entry has an age, `kind` (`choice` or `year`), source event, localized text, effective delta and talent activations; choice entries also include the selected option.

The in-progress memory view passes the projected frame state, so it contains only reached years. Opening the memories rereads that visible history without advancing the cursor. It must not call `getTimeline` with the full resolved chapter while the player is still reading earlier years. Completed stories can use their full history.

## Reading records and compatibility

The life save remains the authoritative rules input. Reading position is stored separately under the existing localStorage key `1in8b-reading-position-v1`; the key name is retained while the record schema advances to version 2.

```js
{
  version: 2,
  fingerprint: "<canonical serialization of the restored run>",
  resolution: true,
  year: 2
}
```

`resolution: false, year: 0` means the next decision, or the retrospective if the run is complete. `resolution: true, year: 0` means the latest choice's immediate outcome. Values 1–4 mean the corresponding annual event; v1 allows only 0.

`createReadingRecord` validates the run and binds the record to its full canonical representation. Sorted object keys make configuration key order irrelevant. This fingerprint is a deterministic identity string, not a cryptographic authenticity check. `getReadingPosition` validates the identity, integer range and phase. Invalid, mismatched or absent positions fall back to `{ resolution: false, year: 0 }` without changing the run.

Compatibility is explicit:

- An older backup's boolean `reading` maps to an outcome at year 0 when true, or the normal decision/summary position when false.
- Older local records with matching `seed`, `v`, `count` and a boolean `resolution` resume at year 0. They do not skip all four newly separated annual events.
- A record without a matching life is ignored. Objects must not be reduced with `Boolean(record)`; that would incorrectly mark every structured record as an outcome.
- Existing completed shelf entries remain readable under their original rules.

Every advance saves the new cursor alongside the current life. The home screen uses the saved projection's age. Refresh and language navigation restore the same year rather than showing the already-resolved chapter endpoint.

## Backups

The JSON backup format remains version 1 and adds `readingPosition`, containing the structured record for the current life. It also writes the legacy `reading` boolean for older consumers. The exact-year cursor is a feature of consumers that understand `readingPosition`; older consumers can only retain their original outcome/decision distinction.

Restore validates the life and collection first, then reads `readingPosition` when present and falls back to `reading` for older backups. Cursor validation is tied to the restored life. The record stays in local browser storage and the downloaded backup; it is not uploaded.

## Reading controls and lifecycle

Manual reading is the default. Automatic reading requires an explicit action and offers two speeds: an unhurried pace and a faster pace. Delay is based on the displayed text length. It never selects an option for the player.

Automatic reading pauses when reaching a decision, opening the retrospective, leaving for home, setup or the shelf, opening the new-life confirmation, or hiding/leaving the page. It is not automatically resumed after a refresh or a return from the background. Players may pause at any point and advance manually.

Only one reading timer should be active. Cancellation invalidates its token, and a timer must confirm the screen, run, cursor, page visibility and dialog state before advancing. Changing speed reschedules the active reading interval. Manual and automatic advance share the same cursor, persistence and rendering path.

## Finishing and archiving

Choosing the twelfth option resolves the engine's final chapter, but it does not yet mean the player has finished reading. Ages 73–77 must remain available, with the ending, final achievements and shelf entry withheld until the advance to the age-78 retrospective.

Archive decisions use the playback frame's completion state, not `deriveRun(run).complete` alone. Leaving for home, reloading or opening the shelf during those last years must preserve the unread position. Once the retrospective is reached, existing deduplication and the twenty-life shelf limit still apply.

## Build and localization

`src/yearly-copy.mjs` overlays the existing journey dictionary for English, Simplified Chinese and Korean. The build applies the same overlay to the static landing pages and appends dedicated help and privacy sections. Both yearly modules join the hashed asset graph after their dependencies and before `app.mjs`.

## Verification requirements

This document describes implementation contracts, not a completed QA report. Record actual test commands, dates and results separately in release evidence.

`tests/yearly-playback.test.mjs` defines checks for consecutive ages, score reconciliation including bounds, future text/flag/talent/wish isolation, delayed final state, v1/v2 compatibility, canonical run identity, old cursor migration, invalid positions and non-mutation. Run it with the rest of the suite using `npm test`.

Browser acceptance must also exercise a full life through age 77 and the age-78 shelf entry, exact-year refresh and language changes, two automatic speeds, decision/background/navigation pauses, manual pause and advance, memory visibility, backup round trips, older backups, existing archived stories, all supported languages and mobile layouts. Build success alone does not establish these behaviors, production availability, player enjoyment or retention.
