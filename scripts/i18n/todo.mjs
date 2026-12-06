// Writes what a new language still needs, ready to translate in place:
//   node scripts/i18n/todo.mjs fr --parts 2 --out /tmp/fr-todo
// Each part is a batch file: "#" lines give the context (map, speaker), then "@id" and the
// English text. Replace the English with the translation, save it as i18n/<code>/NN-name.txt
// and check it with pack.mjs. Part 1 also has the speaker names, the choices and the
// database texts and the interface texts (i18n/ui.txt). Things already translated in i18n/<code>/ are left out.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, eventFiles, readData, lists, runs, runText, idOf, norm, langOf } from "./lib.mjs";
import { LANGUAGES, uiStrings } from "./pack.mjs";

const args = process.argv.slice(2);
const code = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const parts = Number(opt("--parts", 1)), outDir = opt("--out", path.join("/tmp", `${code}-todo`));
if (!LANGUAGES[code]) { console.error(`Usage: todo.mjs <${Object.keys(LANGUAGES).join("|")}> [--parts N] [--out dir]`); process.exit(1); }

// What is already done.
const done = new Set();
const dir = path.join(ROOT, "i18n", code);
if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".txt")))
  for (const l of fs.readFileSync(path.join(dir, f), "utf8").split(/\r?\n/)) if (l.startsWith("@")) done.add(l.trim());

// A list item that starts a line gets "¶" (a forced line break in the translation).
const shown = boxes => boxes.map(b => norm(b.map((l, i) => i && /^\s*(\d+[.)]|[-•*])\s/.test(l) ? "¶ " + l : l).join(" "))).join(" || ");
const runsOut = [], seen = new Set(), names = new Set(), choices = new Set();
for (const f of eventFiles()) {
  const data = readData(f);
  const label = f === "CommonEvents.json" ? "Common events" : `${f.replace(".json", "")}${data.displayName ? ` (${data.displayName})` : ""}`;
  for (const { list } of lists(f, data)) {
    for (const r of runs(list, "en")) {
      const t = runText(r.boxes), id = idOf(t);
      if (r.params[4]) names.add(norm(r.params[4]));
      if (!t || seen.has(id) || done.has(`@${id}`)) continue; // an empty box (a picture shown) needs no text
      seen.add(id);
      runsOut.push({ text: `# ${label}${r.params[4] ? ` — ${norm(r.params[4])}` : ""}\n@${id}\n${shown(r.boxes)}\n`, size: t.length });
    }
    const L = langOf(list);
    list.forEach((c, i) => { if (c.code === 102 && L[i] === "en") for (const s of c.parameters[0]) choices.add(norm(s)); });
  }
}
const extra = [];
for (const n of names) if (!done.has(`@speaker:${n}`)) extra.push(`@speaker:${n}\n${n}\n`);
for (const c of choices) if (!done.has(`@choice:${c}`)) extra.push(`@choice:${c}\n${c}\n`);
const db = execFileSync("node", [path.join(ROOT, "scripts/i18n/db-strings.mjs")], { encoding: "utf8" }).split("\n").filter(Boolean);
for (const l of db) if (!done.has(l.trim())) extra.push(`${l}\n${l.slice(4)}\n`);
for (const u of uiStrings()) if (!done.has(`@ui:${u}`)) extra.push(`@ui:${u}\n${u}\n`);

const total = runsOut.reduce((a, r) => a + r.size, 0);
fs.mkdirSync(outDir, { recursive: true });
let k = 0;
for (let p = 1; p <= parts; p++) {
  const chunk = [];
  let size = 0;
  while (k < runsOut.length && (p === parts || size < total / parts)) { chunk.push(runsOut[k].text); size += runsOut[k++].size; }
  const head = p === 1 && extra.length ? ["# Speaker names, choices and database texts", ...extra] : [];
  fs.writeFileSync(path.join(outDir, `part${p}.txt`), [...head, ...chunk].join("\n"));
  console.log(`${outDir}/part${p}.txt: ${chunk.length} messages, ${size} characters${head.length ? `, ${extra.length} names/choices/db texts` : ""}`);
}
