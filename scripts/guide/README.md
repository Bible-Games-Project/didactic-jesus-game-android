# Guide arrow

`js/plugins/BGP_Guide.js` shows an arrow to where the player must go next: on the edge of the
screen (following the corridors), or floating above the next door / person when it is on
screen. It only reads switches; it never changes them. Settings → "Guide arrow" turns it off.

`node scripts/guide/build.mjs` writes `data/Guide.json`:

- `exits`: every door, stair and road between maps, read from the events (each page with its
  conditions, so a door that a switch closes is not used). Automatic.
- `walk`: per map, which tiles can be walked on and which events block the way (per page,
  with its conditions). The plugin uses it to plan routes through the maps you are not on.
- `steps`: the objectives, from `steps/s1.mjs` … `steps/s7b.mjs` (one per session, joined in
  `steps.mjs`), written by hand in story order. Run the build again
  after editing them (and after changing doors in the editor).

## Sessions

Session starts (Map069, chosen at a new game): 1 = chapters 0–10, 2 = 11–20 (S202, back from
Egypt), 3 = 21–25 (S203), 4 = 26–39 (S204), 5 = 40–53 (S205), 6 = 54–68 (S206),
7 = 69–93 (S207). A session can be reached by playing on or by starting it from Map069, which
sets its own switches: an objective must work in both cases.

## Tools (`scripts/guide/tools/`)

- `dump.mjs <map> [ev,ev]`: the events of a map, page by page (English text only).
- `story.mjs <map>`: only the story parts (switches, transfers, party), no dialogue.
- `sw.mjs <id> …`: where switches are conditions, set ON/OFF or tested.
- `check.mjs`: checks all the objectives (see below).
- `try.mjs '<json>'`: tries situations in the game (after `bun run build` once).

## Writing objectives

Each step: `{ id, on: [switches], off: [switches], map, ev }`. The first step whose `on`
switches are all ON and `off` switches all OFF is the current one. Usually `on` is the switch
that starts the task and `off` is the switch the task itself turns on, so it ends by itself.
Optional `noItem: <item id>` (or a list of ids): the step only counts while the party has none of those items
(e.g. buy the candlestick before the cave). Optional `untilSelf: "A"`: the step only counts while that self
switch of its own event is OFF (story walks inside a parable, where each place sets its own switch). Optional `onlyHere: true`: the step only counts while the player is on its map (a parable map the
story takes you to, put before the step that sends you there). Optional `needItem: [<item id>, <count>]`: only while the party has fewer (wood for a bridge). Optional `needWeapon: <weapon id>`: only while the party has none in the bag (the game's check ignores the equipped one). Optional `doneSelf: [<map>, <event>, "A"]`: not once that self switch is ON (the task is being finished). Optional `evs: [<event ids>]` with `untilSelf`: several events on the map are each the objective (piles of wood); the arrow goes to the nearest one whose self switch is OFF, and the step ends when none is left. Optional `text: "<other id>"`: the mission line of another objective (several objectives that are one task). Without `ev`, arriving at the map is the objective (an automatic scene starts there).

Check, before adding one: the `off` switch must never be turned OFF again later, and the
session starts in Map069 must not turn on an `on` switch without its `off`.

Done (Dec 2026): all sessions, chapters 0–93 (307 steps). Not covered, because no switch marks
them: fetching items (bread, wood), tasks inside parables that only set self switches, timed
chases and fights. Test with the switches a real game has (e.g. those the Map069 session start
sets), not just the step ones: obstacles that the story removes later block the way otherwise.

## Mission line

A short text per objective is shown at the top of the map screen (Settings → "Mission").
English in `i18n/missions/en.txt` (`id = text`), translations in `i18n/missions/<code>.txt`
with the same ids; `build.mjs` puts them in `Guide.json` (`missions`) and warns about
objectives without an English text. A new objective needs a line in every file (a missing
translation falls back to English). Keep them short: one line, about 50 characters.
