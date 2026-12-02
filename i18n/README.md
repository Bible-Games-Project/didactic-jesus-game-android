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
