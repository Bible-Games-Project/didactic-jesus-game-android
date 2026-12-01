// Lists runs where a sentence is cut badly between boxes: a box that starts with a short
// lowercase fragment, a box that ends mid-clause before a very short one, or a run that
// starts in lowercase (cut from the previous run). Prints "file @id [speaker] text".
//   node scripts/i18n/fragments.mjs es
import { eventFiles, readData, lists, runs, runText, idOf } from "./lib.mjs";
const lang = process.argv[2] || "en";
const seen = new Set();
const plain = b => b.replace(/\\[A-Z]+\[\d+\]/g, "").replace(/\\[.|!><^{}]/g, "").replace(/^[¡¿«“‘"'(]+/, "").trim();
const lower = s => /^\p{Ll}/u.test(s);
for (const f of eventFiles()) for (const { list } of lists(f, readData(f))) for (const r of runs(list, lang)) {
  const t = runText(r.boxes); if (seen.has(t)) continue; seen.add(t);
  if (/^x\d+:/.test(t)) continue; // item pop-ups
  const boxes = t.split(" || ").map(plain);
  const bad = boxes.some((p, i) => (i > 0 && p.length < 25 && lower(p)) || (i < boxes.length - 1 && /[\p{L},]$/u.test(p) && boxes[i + 1].length < 30))
    || (lower(boxes[0]) && !/^\.\.\./.test(boxes[0]));
  if (bad) console.log(`${f} @${idOf(t)} ${r.params[4] ? "[" + r.params[4] + "] " : ""}${t}`);
}
