# Didactic Jesus Game

RPG Maker MZ project (data in `data/`, plugins in `js/plugins/`), wrapped with Capacitor
for Android/iOS. `bun run build` copies the game into `dist/`.

- Play it yourself: `play dist` (after the build), see `play --help`. Text types slowly:
  wait ~12 s for a full box. To show a box directly: on a map,
  `$gameMessage.setFaceImage(...)` + `$gameMessage.add(line)` via `--step "eval …"`.
- Languages and the dialogue tools: `i18n/README.md`. When writing RPG Maker data files,
  use `format()` from `scripts/i18n/lib.mjs` so the files keep the editor's layout.
- Plan agreed with the owner (Dec 2026): revise English first, then Spanish and Catalan,
  then add 11 languages (fr, de, it, pt-BR, pl, ru, ja, ko, tr, ar, zh-Hans) with a plugin
  that swaps the English text at display time, without touching events or switches.
  Translations are done by Claude in the chat (no paid APIs).
- Done (Dec 2026): all 11 extra languages, in `i18n/<code>/*.txt`, packed by
  `scripts/i18n/pack.mjs` into `data/i18n/` and shown by `js/plugins/BGP_Translate.js`
  (adds them to the Map069 language menu, runs the English branch, remembers the choice for
  the title screen). After changing English text, `scripts/i18n/todo.mjs <code>` lists what
  each language must redo. Interface labels from plugin settings:
  `i18n/ui.txt`. The map of Israel has one picture per language (`Mapa Israel Png_<code>.png`,
  drawn by `scripts/i18n/map-labels/make.mjs`, chosen by the plugin; es/ca by switch). Game Over
  is drawn as text by the plugin (`img/system/GameOver.png` is no longer used).
