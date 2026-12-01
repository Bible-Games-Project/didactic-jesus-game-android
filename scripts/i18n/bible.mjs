// Prints Bible verses from the Berean Standard Bible (public domain, i18n/sources/bsb.txt).
//   node scripts/i18n/bible.mjs "Matthew 5:3-12" "John 3:16"
import { readFileSync } from "node:fs";
const lines = readFileSync(new URL("../../i18n/sources/bsb.txt", import.meta.url), "utf8").split(/\r?\n/);
for (const ref of process.argv.slice(2)) {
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
