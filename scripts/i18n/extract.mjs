// Prints the dialogue of a language, one run (consecutive boxes of one speaker) per entry,
// to review it: node scripts/i18n/extract.mjs en Map016.json [more files]
// "!" after F/- marks a run whose boxes overflow. "||" marks where the original splits into another box. Each entry starts with its id.
import { eventFiles, readData, lists, runs, runText, langOf, idOf, fits } from "./lib.mjs";
const [lang = "en", ...files] = process.argv.slice(2);
const seen = new Set();
for (const f of files.length ? files : eventFiles()) {
  const d = readData(f);
  console.log(`\n===== ${f}`);
  for (const { where, list } of lists(f, d)) {
    for (const r of runs(list, lang)) {
      const t = runText(r.boxes);
      const [face, , , , speaker] = r.params;
      const key = t + (fits(r.boxes, !!face) ? "" : "!");
      if (seen.has(key)) continue;
      seen.add(key);
      console.log(`@${idOf(t)} [${face ? "F" : "-"}${fits(r.boxes, !!face) ? "" : "!"}${speaker ? " " + speaker : ""}] ${t}`);
    }
    const langs = langOf(list);
    list.forEach((c, i) => { if (c.code === 102 && langs[i] === lang) for (const o of c.parameters[0]) if (!seen.has("c" + o)) { seen.add("c" + o); console.log(`@choice:${o}`); } });
  }
}
