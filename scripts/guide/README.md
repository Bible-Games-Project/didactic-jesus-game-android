# Guide arrow

`js/plugins/BGP_Guide.js` shows an arrow to where the player must go next: on the edge of the
screen (following the corridors), or floating above the next door / person when it is on
screen. It only reads switches; it never changes them. Settings → "Guide arrow" turns it off.

`node scripts/guide/build.mjs` writes `data/Guide.json`:

- `exits`: every door, stair and road between maps, read from the events (each page with its
  conditions, so a door that a switch closes is not used). Automatic.
- `steps`: the objectives, from `steps.mjs`, written by hand in story order. Run the build again
  after editing them (and after changing doors in the editor).

## Writing objectives

Each step: `{ id, on: [switches], off: [switches], map, ev }`. The first step whose `on`
switches are all ON and `off` switches all OFF is the current one. Usually `on` is the switch
that starts the task and `off` is the switch the task itself turns on, so it ends by itself.
Without `ev`, arriving at the map is the objective (an automatic scene starts there).

Check, before adding one: the `off` switch must never be turned OFF again later, and the
session starts in Map069 must not turn on an `on` switch without its `off`.

Done so far (pilot, Dec 2026): session 1 from the school to the Annunciation (chapter 4).
