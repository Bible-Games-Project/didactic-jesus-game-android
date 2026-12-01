// Applies a revisions file to the game's dialogue for one language, touching only text:
//   node scripts/i18n/apply.mjs en i18n/en-revisions.txt
// The file has blocks separated by a blank line. The first line is the id printed by
// extract.mjs ("@1a2b3c4d"), the rest is the revised text ("||" forces a new box;
// boxes are otherwise filled automatically; lines are joined with spaces).
// "@speaker:Old name" / "@choice:Old text" followed by the new one rename a speaker
// name / a choice option. "=" as the text keeps the words and only lays them out again
// (for Bible quotations, which must stay word for word). Lines starting with # are comments.
// Each box is laid out to fit the window (with or without face, 4 lines). Before writing,
// it checks that every list is the same once message boxes are left out, so switches,
// variables and every other command stay exactly as they were.
import fs from "node:fs";
import { eventFiles, readData, writeData, lists, runs, runText, langOf, layout, fits, skeleton, idOf, width, MAX_CHOICE } from "./lib.mjs";

const [lang, file] = process.argv.slice(2);
const text = new Map(), speaker = new Map(), choice = new Map();
// Names and options are matched without surrounding spaces (some in the data end with one).
const find = (map, s) => typeof s === "string" ? map.get(s) ?? map.get(s.trim()) : undefined;
for (const block of fs.readFileSync(file, "utf8").split(/\n\s*\n/)) {
  const lines = block.split("\n").filter(l => l.trim() && !l.startsWith("#"));
  if (!lines.length) continue;
  const head = lines[0].trim(), to = lines.slice(1).map(l => l.trim()).join(" ");
  if (!head.startsWith("@") || !to) { console.error("Bad block:\n" + block); process.exit(1); }
  if (head.startsWith("@speaker:")) speaker.set(head.slice(9), to);
  else if (head.startsWith("@choice:")) choice.set(head.slice(8), to);
  else text.set(head.slice(1), to);
}

let changedRuns = 0, changedChoices = 0, problems = 0;
const used = new Set();
for (const f of eventFiles()) {
  const data = readData(f);
  let dirty = false;
  for (const { where, list } of lists(f, data)) {
    const before = skeleton(list);
    // Replace runs from the end so earlier indices stay valid.
    for (const r of runs(list, lang).reverse()) {
      const key = idOf(runText(r.boxes));
      let params = r.params;
      if (find(speaker, params[4]) !== undefined) params = [...params.slice(0, 4), find(speaker, params[4])];
      let revised = text.get(key);
      if (revised === "=") revised = runText(r.boxes).replace(/ \|\| /g, " "); // same words, only laid out again
      if (revised === undefined && params === r.params) continue;
      if (revised !== undefined) used.add(key);
      const boxes = revised !== undefined ? layout(revised, !!params[0]) : r.boxes;
      if (revised !== undefined && !fits(boxes, !!params[0])) { console.error(`Doesn't fit at ${where}: ${JSON.stringify(boxes)}`); problems++; }
      const cmds = boxes.flatMap(b => [{ code: 101, indent: r.indent, parameters: params }, ...b.map(l => ({ code: 401, indent: r.indent, parameters: [l] }))]);
      list.splice(r.start, r.end - r.start, ...cmds);
      changedRuns++; dirty = true;
    }
    const langs = langOf(list);
    list.forEach((c, i) => {
      if (langs[i] !== lang) return;
      if (c.code === 102 && c.parameters[0].some(o => find(choice, o) !== undefined)) {
        c.parameters[0] = c.parameters[0].map(o => find(choice, o) ?? o); changedChoices++; dirty = true;
        for (const o of c.parameters[0]) if (width(o) > MAX_CHOICE) { console.error(`Choice too long at ${where}: ${o}`); problems++; }
      }
      if (c.code === 402 && find(choice, c.parameters[1]) !== undefined) { c.parameters[1] = find(choice, c.parameters[1]); dirty = true; }
    });
    if (skeleton(list) !== before) { console.error(`Commands changed at ${where}! Not saving.`); process.exit(1); }
  }
  if (dirty) writeData(f, data);
}
const unused = [...text.keys()].filter(k => !used.has(k));
console.log(`Changed ${changedRuns} dialogue runs and ${changedChoices} choice lists. ${problems} don't fit.`);
if (unused.length) console.log(`${unused.length} revisions not found (already applied, or the original text differs):\n` + unused.slice(0, 10).join("\n"));
