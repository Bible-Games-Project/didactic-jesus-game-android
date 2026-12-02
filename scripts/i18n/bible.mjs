// Prints Bible verses from the public-domain sources in i18n/sources/:
//   node scripts/i18n/bible.mjs "Matthew 5:3-12" "John 3:16"        Berean Standard Bible (English)
//   node scripts/i18n/bible.mjs --es "Matthew 5:3-12"               Santa Biblia libre para el mundo (Spanish)
// Book names are always in English, as in bsb.txt.
import { readFileSync } from "node:fs";
let args = process.argv.slice(2);
const src = args[0] === "--es" ? "blm-es.txt" : "bsb.txt";
if (args[0] === "--es") args = args.slice(1);
const lines = readFileSync(new URL(`../../i18n/sources/${src}`, import.meta.url), "utf8").split(/\r?\n/);
for (const ref of args) {
  const m = ref.match(/^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/);
  if (!m) { console.log(`? ${ref}`); continue; }
  const [, book, c1, v1, c2, v2] = m;
  const from = [+c1, +v1], to = [+(c2 ?? c1), +(v2 ?? v1)];
  for (const l of lines) {
    const x = l.match(/^(.+?) (\d+):(\d+)\t(.+)$/);
    if (!x || x[1] !== book) continue;
    const at = [+x[2], +x[3]];
    if ((at[0] > from[0] || at[0] === from[0] && at[1] >= from[1]) && (at[0] < to[0] || at[0] === to[0] && at[1] <= to[1])) console.log(`${x[2]}:${x[3]} ${x[4].trim()}`);
  }
}
