// Packs the translations of a new language (one the events don't have: not en/es/ca) into
// data/i18n/<code>.json, which js/plugins/BGP_Translate.js reads while the game runs.
//   node scripts/i18n/pack.mjs fr          (several: fr de it …; none: every folder with files)
// Source: every i18n/<code>/*.txt, in name order (a later file wins). Blocks as in apply.mjs:
//   @1a2b3c4d            an English message run (the id printed by extract.mjs en)
//   translated text      ("||" starts a new box; the plugin lays the rest out by itself)
//   @speaker:Jesus       a speaker name (as printed in English)
//   @choice:Yes          a choice option
//   @db:Bread (Pan)      a database text (names, descriptions, menu terms; db-strings.mjs)
//   @ui:Master Volume    an interface text from plugin settings (the list is i18n/ui.txt)
// In a message or choice, "{prêt|prête}" gives the boy's or the girl's form (one word each),
// and "¶" starts a new line. todo.mjs writes what is still missing, ready to translate.
// It checks the control codes (\C[n], \I[n], \N[n], \V[n], "x5:" prefixes) against the English,
// prints the coverage and writes data/i18n/languages.json (the languages offered in the game).
import fs from "node:fs";
import path from "node:path";
import { ROOT, eventFiles, readData, lists, runs, runText, idOf, norm, langOf, MAX_CHOICE } from "./lib.mjs";

export const LANGUAGES = {
  fr: "Français", de: "Deutsch", it: "Italiano", "pt-BR": "Português (Brasil)", pl: "Polski",
  ru: "Русский", ja: "日本語", ko: "한국어", tr: "Türkçe", ar: "العربية", "zh-Hans": "简体中文",
};
const OUT = path.join(ROOT, "data", "i18n");

// Everything in English the game shows from events.
export function englishSource() {
  const runsById = new Map(), names = new Set(), choices = new Set();
  for (const f of eventFiles()) for (const { list } of lists(f, readData(f))) {
    for (const r of runs(list, "en")) {
      const t = runText(r.boxes);
      runsById.set(idOf(t), t);
      if (r.params[4]) names.add(norm(r.params[4]));
    }
    const L = langOf(list);
    list.forEach((c, i) => { if (c.code === 102 && L[i] === "en") for (const s of c.parameters[0]) choices.add(norm(s)); });
  }
  return { runsById, names, choices, ui: uiStrings() };
}

// The interface texts to translate (options, saving, items…), one per line in i18n/ui.txt.
export function uiStrings() {
  const file = path.join(ROOT, "i18n", "ui.txt");
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith("#"));
}

const codes = s => (s.match(/\\[CINV]\[\d+\]|^x\d+:/gi) || []).map(c => c.toUpperCase()).sort().join(" ");
const wide = s => [...s.replace(/\\[A-Za-z]+\[[^\]]*\]/g, "")].reduce((w, ch) => w + (/[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1), 0);

// "{boy|girl}" forms (the plugin picks one by the player's gender): one word each side.
const badGender = s => { const rest = s.replace(/\{[^{}|\s\\]*\|[^{}\s\\]*\}/g, ""); return /[{}]/.test(rest) ? rest.match(/.{0,20}[{}].{0,20}/)[0] : ""; };

function readBatches(code) {
  const dir = path.join(ROOT, "i18n", code);
  const out = { runs: new Map(), names: new Map(), choices: new Map(), db: new Map(), ui: new Map() };
  if (!fs.existsSync(dir)) return out;
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".txt")).sort()) {
    for (const block of fs.readFileSync(path.join(dir, file), "utf8").split(/\r?\n\s*\r?\n/)) {
      const lines = block.split(/\r?\n/).filter(l => l.trim() && !l.startsWith("#"));
      if (!lines.length) continue;
      const head = lines[0].trim(), to = norm(lines.slice(1).join(" "));
      if (!head.startsWith("@") || !to) { console.error(`${file}: bad block:\n${block}`); process.exitCode = 1; continue; }
      const [kind, key] = head.startsWith("@speaker:") ? ["names", head.slice(9)] : head.startsWith("@choice:") ? ["choices", head.slice(8)]
        : head.startsWith("@db:") ? ["db", head.slice(4)] : head.startsWith("@ui:") ? ["ui", head.slice(4)] : ["runs", head.slice(1)];
      out[kind].set(kind === "runs" ? key : norm(key), { to, file });
    }
  }
  return out;
}

export function pack(code, src = englishSource()) {
  const b = readBatches(code);
  const json = { runs: {}, names: {}, choices: {}, db: {}, ui: {} };
  let problems = 0;
  const warn = m => { problems++; if (problems <= 40) console.log(`  ${m}`); };
  for (const [id, { to, file }] of b.runs) {
    const en = src.runsById.get(id);
    if (!en) { warn(`${file}: @${id} is not an English message (changed since?)`); continue; }
    if (codes(en) !== codes(to)) warn(`${file}: @${id} control codes differ: "${codes(en)}" → "${codes(to)}"`);
    if (badGender(to)) warn(`${file}: @${id} "{boy|girl}" must be one word each, without spaces: ${badGender(to)}`);
    json.runs[norm(en)] = to;
  }
  for (const [en, { to, file }] of b.choices) {
    if (!src.choices.has(en)) warn(`${file}: @choice:${en} is not an English choice`);
    if (badGender(to)) warn(`${file}: @choice:${en} bad "{boy|girl}": ${badGender(to)}`);
    if (wide(to) > MAX_CHOICE) warn(`${file}: @choice:${en} too long (${wide(to)} > ${MAX_CHOICE})`);
    json.choices[en] = to;
  }
  for (const [en, { to, file }] of b.names) {
    if (!src.names.has(en)) warn(`${file}: @speaker:${en} is not an English speaker name`);
    json.names[en] = to;
  }
  for (const [en, { to, file }] of b.ui) {
    if (!src.ui.includes(en)) warn(`${file}: @ui:${en} is not in i18n/ui.txt`);
    if (en.includes("%1") !== to.includes("%1")) warn(`${file}: @ui:${en} must keep "%1"`);
    json.ui[en] = to;
  }
  for (const [en, { to }] of b.db) json.db[norm(en.replace(/\\n(?!\[)/g, " "))] = to;
  const total = src.runsById.size, done = Object.keys(json.runs).length;
  const chars = [...src.runsById.values()].reduce((a, t) => a + t.length, 0);
  const doneChars = [...src.runsById.values()].filter(t => json.runs[norm(t)] != null).reduce((a, t) => a + t.length, 0);
  const coverage = chars ? Math.round(1000 * doneChars / chars) / 10 : 0;
  if (problems > 40) console.log(`  … ${problems - 40} more`);
  console.log(`${code}: ${done}/${total} messages (${coverage}% of the text), ${Object.keys(json.choices).length}/${src.choices.size} choices, ${Object.keys(json.names).length}/${src.names.size} names, ${Object.keys(json.db).length} database texts, ${Object.keys(json.ui).length}/${src.ui.length} interface texts${problems ? `, ${problems} PROBLEMS` : ""}`);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, `${code}.json`), JSON.stringify(json));
  return { code, coverage, problems };
}

// The menu offers only the languages whose messages are (almost) all translated.
export const MIN_COVERAGE = 99;
export function writeLanguages(src = englishSource()) {
  const covered = c => {
    const file = path.join(OUT, `${c}.json`);
    if (!fs.existsSync(file)) return false;
    const runs = JSON.parse(fs.readFileSync(file, "utf8")).runs;
    let all = 0, done = 0;
    for (const t of src.runsById.values()) { all += t.length; if (runs[norm(t)] != null) done += t.length; }
    return all && (100 * done) / all >= MIN_COVERAGE;
  };
  const list = Object.keys(LANGUAGES).filter(covered).map(c => ({ code: c, name: LANGUAGES[c] }));
  fs.writeFileSync(path.join(OUT, "languages.json"), JSON.stringify(list, null, 1) + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let want = process.argv.slice(2);
  if (!want.length) want = Object.keys(LANGUAGES).filter(c => fs.existsSync(path.join(ROOT, "i18n", c)));
  const src = englishSource();
  for (const c of want) {
    if (!LANGUAGES[c]) { console.error(`Unknown language ${c} (${Object.keys(LANGUAGES).join(" ")})`); process.exit(1); }
    pack(c, src);
  }
  writeLanguages(src);
}
