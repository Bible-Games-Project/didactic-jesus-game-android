// Checks the game data against a git revision: apart from the dialogue of one language
// (message boxes and choice texts inside its language branches), every command must be
// identical. node scripts/i18n/verify.mjs en [HEAD]   (several languages: es,ca)
import { execSync } from "node:child_process";
import { eventFiles, readData, lists, langOf } from "./lib.mjs";
const [lang, rev = "HEAD"] = process.argv.slice(2);
const langs = lang.split(",");
const strip = list => { const L = langOf(list); return JSON.stringify(list.map((c, i) => langs.includes(L[i]) && [101, 401, 102, 402].includes(c.code) ? (c.code === 102 ? [102, c.parameters[0].length, c.parameters.slice(1)] : c.code === 402 ? [402, c.parameters[0]] : null) : c).filter(Boolean)); };
let bad = 0, files = 0;
for (const f of eventFiles()) {
  const now = readData(f), old = JSON.parse(execSync(`git show ${rev}:data/${f}`, { maxBuffer: 1e9 }));
  const a = [...lists(f, old)], b = [...lists(f, now)];
  if (a.length !== b.length) { console.log("Different number of event pages in", f); bad++; continue; }
  // Everything but the event command lists must be identical too.
  const noLists = d => JSON.stringify(d, (k, v) => (k === "list" ? null : v));
  if (noLists(old) !== noLists(now)) { console.log("Something other than event commands changed in", f); bad++; }
  a.forEach((x, i) => { if (strip(x.list) !== strip(b[i].list)) { console.log("Changed beyond the text:", x.where); bad++; } });
  files++;
}
console.log(bad ? `${bad} PROBLEMS` : `OK: ${files} files, only ${lang} dialogue changed.`);
process.exit(bad ? 1 : 0);
