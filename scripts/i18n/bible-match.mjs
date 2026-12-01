// Finds the Bible verses behind each dialogue run, to replace a quotation with another
// translation (i18n/sources/bsb.txt: Berean Standard Bible, public domain, one verse per line).
//   node scripts/i18n/bible-match.mjs en Map077.json …   (no files: the whole game)
// Prints every run whose words match a passage well enough:
//   @id [speaker] text
//      0.72 Matthew 5:3-5  BSB text…
// The score is the share of the run's meaningful words found in the passage (by rarity).
// Only the Gospels and Acts are searched (ALL=1: the whole Bible); MIN=0.3 lowers the threshold.
// It is a helper: check each match, and quotations from the Old Testament by hand.
import { readFileSync } from "node:fs";
import { eventFiles, readData, lists, runs, runText, idOf } from "./lib.mjs";

const [lang = "en", ...files] = process.argv.slice(2);
const MIN = Number(process.env.MIN ?? 0.45);
const verses = [];
for (const line of readFileSync(new URL("../../i18n/sources/bsb.txt", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^(.+? \d+):(\d+)\t(.+)$/);
  if (m && (process.env.ALL || /^(Matthew|Mark|Luke|John|Acts) /.test(m[1]))) verses.push({ ch: m[1], v: +m[2], text: m[3].trim() });
}
const STOP = new Set("the a an and or but of to in on at by for with from as is are was were be been being it its this that these those he him his she her they them their you your we us our i me my who whom which what when where so not no do did does have has had will would shall should can could may might there then than into out up down all also any said says say one".split(" "));
const stem = w => w.replace(/(ing|ed|es|s)$/, "");
const words = t => t.toLowerCase().replace(/\\[A-Z]+\[\d+\]/g, " ").replace(/[^a-z' ]+/g, " ").split(/\s+/).map(w => w.replace(/'s?$/, "")).filter(w => w.length > 2 && !STOP.has(w)).map(stem);
const vw = verses.map(v => new Set(words(v.text)));
const df = new Map();
for (const s of vw) for (const w of s) df.set(w, (df.get(w) ?? 0) + 1);
const idf = w => Math.log(verses.length / (1 + (df.get(w) ?? 0)));
const index = new Map();
vw.forEach((s, i) => { for (const w of s) { if (!index.has(w)) index.set(w, []); index.get(w).push(i); } });

function match(text) {
  const ws = [...new Set(words(text))].filter(w => df.has(w));
  const total = ws.reduce((a, w) => a + idf(w), 0);
  if (ws.length < 4 || !total) return null;
  const score = new Map();
  for (const w of ws) for (const i of index.get(w)) score.set(i, (score.get(i) ?? 0) + idf(w));
  let best = null;
  for (const [i] of [...score].sort((a, b) => b[1] - a[1]).slice(0, 15)) {
    let lo = i, hi = i;
    const cover = () => { const s = new Set(); for (let k = lo; k <= hi; k++) for (const w of vw[k]) s.add(w); return ws.reduce((a, w) => a + (s.has(w) ? idf(w) : 0), 0) / total; };
    let c = cover();
    for (let grew = true; grew;) {
      grew = false;
      for (const d of [-1, 1]) {
        const [l, h] = d < 0 ? [lo - 1, hi] : [lo, hi + 1];
        if (l < 0 || h >= verses.length || verses[l].ch.split(" ").slice(0, -1).join() !== verses[i].ch.split(" ").slice(0, -1).join() || h - l > 5) continue;
        const [ol, oh] = [lo, hi]; [lo, hi] = [l, h];
        const n = cover();
        if (n > c + 0.04) { c = n; grew = true; } else [lo, hi] = [ol, oh];
      }
    }
    if (!best || c > best.c) best = { c, lo, hi };
  }
  const a = verses[best.lo], b = verses[best.hi];
  const ref = a.ch === b.ch ? `${a.ch}:${a.v}${b.v !== a.v ? "-" + b.v : ""}` : `${a.ch}:${a.v}-${b.ch.split(" ").pop()}:${b.v}`;
  return { score: best.c, ref, text: verses.slice(best.lo, best.hi + 1).map(v => v.text).join(" ") };
}

const seen = new Set();
for (const f of files.length ? files : eventFiles()) {
  let header = false;
  for (const { list } of lists(f, readData(f))) for (const r of runs(list, lang)) {
    const t = runText(r.boxes);
    if (seen.has(t)) continue; seen.add(t);
    const m = match(t);
    if (!m || m.score < MIN) continue;
    if (!header) { console.log(`===== ${f}`); header = true; }
    console.log(`@${idOf(t)} [${r.params[0] ? "F" : "-"} ${r.params[4] ?? ""}] ${t}\n   ${m.score.toFixed(2)} ${m.ref}  ${m.text}`);
  }
}
