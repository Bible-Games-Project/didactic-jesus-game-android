// Prints every database text a new language needs (names, descriptions, menu terms, map
// names), one "@db:" line each, ready to be translated in a batch file:
//   node scripts/i18n/db-strings.mjs
// Many are written "English (Spanish)": translate only the meaning, once. A line break inside
// a description is printed as \n; keep it (or move it) in the translation.
import { readData } from "./lib.mjs";
import fs from "node:fs";
import { DATA } from "./lib.mjs";
const DB = [["Actors.json", ["name", "nickname", "profile"]], ["Classes.json", ["name"]],
  ["Skills.json", ["name", "description", "message1", "message2"]], ["Items.json", ["name", "description"]],
  ["Weapons.json", ["name", "description"]], ["Armors.json", ["name", "description"]], ["Enemies.json", ["name"]],
  ["States.json", ["name", "message1", "message2", "message3", "message4"]]];
const seen = new Set();
const out = s => {
  if (typeof s !== "string" || !s.trim() || /^-{3,}/.test(s) || seen.has(s)) return;
  seen.add(s);
  console.log("@db:" + s.replace(/\r?\n/g, "\\n"));
};
for (const [file, keys] of DB) for (const o of readData(file)) if (o && o.name && !/^-{3,}/.test(o.name)) for (const k of keys) out(o[k]);
const t = readData("System.json").terms;
for (const k of ["basic", "commands", "params"]) t[k].forEach(out);
Object.values(t.messages).forEach(out);
for (const f of fs.readdirSync(DATA).filter(f => /^Map\d+\.json$/.test(f)).sort()) out(readData(f).displayName);
