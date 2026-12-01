// Shared helpers for the language tools (not part of the game: build.mjs doesn't copy scripts/).
// The game keeps each language in a conditional branch "switch 562/563/564 is ON"
// (English / Español / Català). These helpers find the dialogue inside those branches.
import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
export const DATA = path.join(ROOT, "data");
export const LANG_SWITCH = { en: 562, es: 563, ca: 564 };

// Message window (measured in the game): 792 px of text, 14 px per character
// (the font is monospaced), a face takes 168 px. 4 lines per box.
export const MAX_CHARS = { face: 44, noFace: 56 };
export const MAX_LINES = 4;
// Choices use a smaller font (13 px): a list as wide as the screen shows 95 characters.
export const MAX_CHOICE = 92;

export function eventFiles() {
  return fs.readdirSync(DATA).filter(f => /^Map\d+\.json$|^CommonEvents\.json$|^Troops\.json$/.test(f)).sort();
}
export function readData(file) { return JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8")); }
export function writeData(file, data) { fs.writeFileSync(path.join(DATA, file), format(data)); }
// The layout RPG Maker MZ itself writes, so the editor's own saves and ours look alike.
export function format(data) {
  const j = JSON.stringify;
  if (Array.isArray(data)) return "[\n" + data.map(x => j(x)).join(",\n") + "\n]";
  const keys = Object.keys(data).filter(k => k !== "data" && k !== "events");
  let s = "{\n" + keys.map(k => j(k) + ":" + j(data[k])).join(",");
  if ("data" in data) s += ",\n\"data\":" + j(data.data);
  if ("events" in data) s += ",\n\"events\":[\n" + data.events.map(e => j(e)).join(",\n") + "\n]";
  return s + "\n}";
}

// Every command list in a data file, with a label.
export function* lists(file, data) {
  if (file.startsWith("Map")) {
    for (const e of data.events || []) if (e) for (let p = 0; p < e.pages.length; p++) yield { where: `${file} ev${e.id} "${e.name}" p${p + 1}`, list: e.pages[p].list };
  } else if (file === "CommonEvents.json") {
    for (const e of data) if (e) yield { where: `CE${e.id} "${e.name}"`, list: e.list };
  } else if (file === "Troops.json") {
    for (const t of data) if (t) for (let p = 0; p < t.pages.length; p++) yield { where: `Troop${t.id} p${p + 1}`, list: t.pages[p].list };
  }
}

// Language of each command (by the enclosing language branch), or null.
export function langOf(list) {
  const out = new Array(list.length).fill(null);
  const stack = [];
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    stack.length = c.indent + 1;
    for (let k = c.indent - 1; k >= 0; k--) if (stack[k]) { out[i] = stack[k]; break; }
    if (c.code === 111) {
      const p = c.parameters;
      stack[c.indent] = p[0] === 0 && p[2] === 0 ? Object.keys(LANG_SWITCH).find(l => LANG_SWITCH[l] === p[1]) || null : null;
    } else if (c.code === 411) stack[c.indent] = null; // "else" of a language branch is not that language
  }
  return out;
}

// A run = consecutive message boxes (101 + 401s) with identical box settings and
// nothing in between. Returns {start, end (exclusive), params, boxes: [[line,...],...]}.
export function runs(list, lang) {
  const langs = langOf(list);
  const out = [];
  let i = 0;
  while (i < list.length) {
    const c = list[i];
    if (c.code === 101 && langs[i] === lang) {
      const params = c.parameters, key = JSON.stringify(params), boxes = [];
      let j = i;
      while (j < list.length && list[j].code === 101 && JSON.stringify(list[j].parameters) === key && list[j].indent === c.indent) {
        const lines = []; j++;
        while (j < list.length && list[j].code === 401) lines.push(list[j++].parameters[0]);
        boxes.push(lines);
      }
      out.push({ start: i, end: j, params, indent: c.indent, boxes });
      i = j;
    } else i++;
  }
  return out;
}

export const norm = s => s.replace(/\u200B/g, "").replace(/\s+/g, " ").trim();
// Short stable id of a text, used in the revision files instead of copying the text.
import { createHash } from "node:crypto";
export const idOf = t => createHash("sha1").update(norm(t)).digest("hex").slice(0, 8);
export const runText = boxes => boxes.map(b => norm(b.join(" "))).join(" || ");

// Visible width of a text, in characters of 14 px.
export function width(s) {
  let w = 0;
  const re = /\\C\[\d+\]|\\I\[\d+\]|\\N\[\d+\]|\\[A-Za-z]+\[[^\]]*\]|\\[.|!<>^{}$]|[\s\S]/g;
  for (const m of s.match(re) || []) {
    const t = m;
    if (/^\\I\[/.test(t)) w += 3;
    else if (/^\\N\[/.test(t)) w += 14;
    else if (t.length > 1 && t[0] === "\\") w += 0;
    else if (t === "…") w += 2;
    else if (/[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(t)) w += 2;
    else w += 1;
  }
  return w;
}

// Lay out a text into boxes of up to MAX_LINES lines that fit the width.
// "||" forces a new box, "\n" a new line. A sentence that doesn't fit in what is left
// of a box starts the next box, so boxes end at the end of a sentence when possible.
export function layout(text, hasFace) {
  const max = hasFace ? MAX_CHARS.face : MAX_CHARS.noFace;
  const boxes = [];
  let color = "";
  for (const part of text.split(/\s*\|\|\s*/)) {
    let box = [], line = "";
    const flushLine = () => { box.push(line); line = ""; };
    const newBox = () => { if (line) flushLine(); if (box.length) boxes.push(box); box = []; if (color && color !== "\\C[0]") line = color; };
    const sentences = part.split(/\n/).flatMap((para, pi) => {
      // A sentence ends with a word that ends in . ! ? or … (maybe followed by a quote or
      // bracket); splitting only between words keeps "M.O." or "www.site.com" intact.
      const ss = [];
      let cur = [];
      for (const w of para.trim().split(/ +/).filter(Boolean)) {
        cur.push(w);
        if (/[.!?…]["'’”»)]*$/.test(w)) { ss.push(cur.join(" ")); cur = []; }
      }
      if (cur.length) ss.push(cur.join(" "));
      if (pi > 0 && ss.length) ss[0] = "\n" + ss[0];
      return ss;
    });
    for (let s of sentences) {
      const forcedBreak = s.startsWith("\n");
      const words = s.trim().split(/ +/);
      // Would this sentence fit in the current box?
      const sim = simulate(box.length, forcedBreak && (line && line !== color) ? "" : line, words, max);
      if (forcedBreak && line && line !== color) { flushLine(); }
      if (sim > MAX_LINES && box.length + (line && line !== color ? 1 : 0) > 0 && !(box.length === 0 && line === color)) newBox();
      for (const w of words) {
        const cand = line && line !== color ? line + " " + w : line + w;
        if (width(cand) > max && line && line !== color) {
          flushLine();
          if (box.length >= MAX_LINES) newBox();
          line = (line || "") + w;
        } else line = cand;
        for (const m of w.matchAll(/\\C\[\d+\]/g)) color = m[0];
      }
    }
    if (line && line !== color) flushLine();
    if (box.length) boxes.push(box);
    color = color; // colour carries over a forced box break too
  }
  return boxes;
}
function simulate(boxLines, line, words, max) {
  let n = boxLines, l = line;
  for (const w of words) {
    const cand = l ? l + " " + w : w;
    if (width(cand) > max && l) { n++; l = w; } else l = cand;
  }
  return n + (l ? 1 : 0);
}

export function fits(boxes, hasFace) {
  const max = hasFace ? MAX_CHARS.face : MAX_CHARS.noFace;
  return boxes.every(b => b.length <= MAX_LINES && b.every(l => width(l) <= max));
}

// The same list without message boxes: must stay identical when only text changes.
export function skeleton(list) {
  return JSON.stringify(list.filter(c => c.code !== 101 && c.code !== 401).map(c => c.code === 402 ? { ...c, parameters: [c.parameters[0]] } : c.code === 102 ? { ...c, parameters: [c.parameters[0].length, ...c.parameters.slice(1)] } : c));
}
