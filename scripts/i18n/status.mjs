// How much dialogue of a language is left: node scripts/i18n/status.mjs en
// Counts the files listed as reviewed in i18n/<lang>/reviewed.txt and the boxes that
// still don't fit the message window.
import fs from "node:fs";
import path from "node:path";
import { ROOT, eventFiles, readData, lists, runs, runText, fits } from "./lib.mjs";
const lang = process.argv[2] || "en";
const reviewedFile = path.join(ROOT, "i18n", lang, "reviewed.txt");
const reviewed = new Set(fs.existsSync(reviewedFile) ? fs.readFileSync(reviewedFile, "utf8").split(/\s+/).filter(Boolean) : []);
let total = 0, done = 0, overflow = 0; const todo = [];
for (const f of eventFiles()) {
  const texts = new Set(); let over = 0;
  for (const { list } of lists(f, readData(f))) for (const r of runs(list, lang)) { texts.add(runText(r.boxes)); if (!fits(r.boxes, !!r.params[0])) over++; }
  const chars = [...texts].join("").length;
  total += chars; overflow += over;
  if (reviewed.has(f)) done += chars; else if (chars) todo.push(`${f} ${chars}`);
}
console.log(`${lang}: ${Math.round(done / total * 100)}% reviewed (${done} of ${total} characters). ${overflow} boxes still don't fit.`);
console.log("Not reviewed yet (file, characters):\n" + todo.join("\n"));
