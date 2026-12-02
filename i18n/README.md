# Languages

The game keeps each language in conditional branches on switches 562 (English),
563 (Español) and 564 (Català). The dialogue tools in `scripts/i18n/` change only the
text inside those branches: switches, variables and every other command stay as they were
(`apply.mjs` refuses to save otherwise, `verify.mjs` double-checks against git).

Revising a language, one batch of maps at a time:

1. `node scripts/i18n/status.mjs en`: what is left.
2. `node scripts/i18n/extract.mjs en Map001.json …`: the dialogue with an id per entry; `[F!`/`[-!` marks a run that overflows (give it new text or `=`).
3. Write a new batch file `i18n/en/NN-name.txt` (format at the top of `apply.mjs`).
   Bible quotations follow public-domain Bibles (see below): keep them unless revising them.
4. `node scripts/i18n/apply.mjs en i18n/en/NN-name.txt` (only the new batch: earlier ones
   are already in the data), then `node scripts/i18n/verify.mjs en`.
5. Add the maps to `i18n/en/reviewed.txt`, build, commit.

Message window limits (measured in the game): 44 characters per line with a face,
56 without, 4 lines per box; choices up to ~92 characters. `apply.mjs` lays the text out
by itself and adds boxes when needed.

`node scripts/i18n/fragments.mjs es` lists sentences that may be cut badly between boxes
(most hits are verses that go on from the previous box, which is fine).

## Bible quotations

They come from public-domain Bibles in `i18n/sources/`, adapted to today's language and
kept as faithful as possible (no paraphrase that changes the meaning):

- English: Berean Standard Bible (`bsb.txt`, public domain since 2023).
- Español: Santa Biblia libre para el mundo (`blm-es.txt`, España, public domain, eBible.org).
- Català: there is no modern public-domain Catalan Bible; the quotations are translated from
  the BSB, checked against the BLM.

`node scripts/i18n/bible.mjs [--es] "John 3:16"` prints verses;
`node scripts/i18n/bible-match.mjs <lang> Map077.json` finds the passage behind each run
(for es/ca, through the English run in the same place of the event).

## More languages (fr, de, it, pt-BR, pl, ru, ja, ko, tr, ar, zh-Hans)

They are not in the events: `js/plugins/BGP_Translate.js` swaps the English text while the
game runs, so events and switches stay as they are. The language menu at the start
(English / Español / Català) gets one more option per language with a pack; choosing one
runs the English branches (switch 562) and the plugin shows the translation instead. The
language is kept in the save (`$gameSystem._bgpLang`).

1. `node scripts/i18n/todo.mjs fr --parts 2 --out /tmp/fr-todo`: what is still missing, as
   batch files with the English in place (part 1 also has speaker names, choices and the
   database texts: item names, descriptions, menu terms, map names).
2. Replace the English with the translation and save it as `i18n/fr/NN-name.txt`. Keep the
   `@` lines and the control codes; `||` = new box, `¶` = new line, `{prêt|prête}` = the
   boy's / girl's form (switch 415 = girl), one word each. Line breaks are made by the
   plugin, measured with the game's font (44/56 "M" widths, 4 lines per box; Chinese and
   Japanese wrap per character).
3. `node scripts/i18n/pack.mjs fr`: checks the control codes and writes `data/i18n/fr.json`
   and `data/i18n/languages.json` (the languages the menu offers). Build, commit.

When the English changes, its message ids change too: `todo.mjs` lists those again.
Arabic: the engine draws it right to left by itself (the face goes to the right). The game font
has no Arabic, Korean or some Chinese characters: the device font is used for them.

Interface texts that are not in the database (options, saving, item info, the currency and
the equipment slots) are listed in `i18n/ui.txt` and translated as `@ui:<text>` blocks
(`i18n/<code>/30-ui.txt`; `%1` = a number or a name). The plugin swaps them where they are
drawn, so a new label from a plugin only needs a line in `ui.txt` and its translations.
They must fit narrow cells: check the item screen and the options in the game.

Pictures with words in them: the map of Israel has a copy per language
(`img/pictures/Mapa Israel Png_<code>.png`, also es and ca), made by
`node scripts/i18n/map-labels/make.mjs <code>…` (place names in `names.js`; what it needs is at
the top of `make.mjs`). The plugin loads the right copy (`LOCALIZED_PICTURES`). The Game Over
screen is plain text (`@ui:Game Over`).

## Database and interface in English, Spanish and Catalan

The database writes names and menu terms in two languages ("Coke (Coca-cola)", "Object
(Objeto)"). `i18n/base/<en|es|ca>.txt` has each of them in one language only (`@db:`/`@ui:`
blocks as above), packed by `node scripts/i18n/pack-base.mjs` into `data/i18n/base-<code>.json`.
The plugin uses them following the language switches (or the language chosen on the first
screen). A new database text needs a block in each of the three files.
