// Packs the database texts and interface labels of the languages the events have (English,
// Español, Català) into data/i18n/base-<code>.json. The editor's database writes them
// "English (Español)"; with these the game shows only the chosen language.
//   node scripts/i18n/pack-base.mjs
// Source: i18n/base/<code>.txt, "@db:<text as in the database>" / "@ui:<text in i18n/ui.txt>"
// blocks as in pack.mjs (db-strings.mjs lists the database texts). Events are not touched.
import fs from "node:fs";
import path from "node:path";
import { ROOT, norm } from "./lib.mjs";
import { uiStrings } from "./pack.mjs";

const OUT = path.join(ROOT, "data", "i18n");
const ui = uiStrings();
for (const code of ["en", "es", "ca"]) {
  const file = path.join(ROOT, "i18n", "base", `${code}.txt`);
  const json = { db: {}, ui: {} };
  for (const block of fs.readFileSync(file, "utf8").split(/\r?\n\s*\r?\n/)) {
    const lines = block.split(/\r?\n/).filter(l => l.trim() && !l.startsWith("#"));
    if (!lines.length) continue;
    const head = lines[0], to = norm(lines.slice(1).join(" "));
    if (head.startsWith("@db:") && to) json.db[norm(head.slice(4).replace(/\\n(?!\[)/g, " "))] = to;
    else if (head.startsWith("@ui:") && to) {
      const en = norm(head.slice(4));
      if (!ui.includes(en)) console.log(`  ${code}: @ui:${en} is not in i18n/ui.txt`);
      json.ui[en] = to;
    } else { console.error(`${code}.txt: bad block:\n${block}`); process.exitCode = 1; }
  }
  fs.writeFileSync(path.join(OUT, `base-${code}.json`), JSON.stringify(json));
  console.log(`${code}: ${Object.keys(json.db).length} database texts, ${Object.keys(json.ui).length} interface texts`);
}
