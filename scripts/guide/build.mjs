// Builds data/Guide.json for js/plugins/BGP_Guide.js (the arrow that shows where to go):
//   node scripts/guide/build.mjs
// - "exits": every door, stair and road between maps, taken from the events (each page with its
//   conditions), so the game can find the way from any map to the objective's map with the
//   doors as they are at that moment. Nothing is written by hand here.
// - "walk": for every map with exits, which tiles can be walked in which direction (from the
//   tileset) and the people and objects that stand in the way (with their page conditions),
//   so the way through other maps follows the roads that are really open, not a straight line.
// - "steps": the objectives, from scripts/guide/steps.mjs (written by hand, in story order).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STEPS } from "./steps.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA = path.join(ROOT, "data");
const read = f => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));

// Conditions of a page, compact: s1 s2 (switches), v [id, value], self "A", item, actor.
function conditions(c) {
  const o = {};
  if (c.switch1Valid) o.s1 = c.switch1Id;
  if (c.switch2Valid) o.s2 = c.switch2Id;
  if (c.variableValid) o.v = [c.variableId, c.variableValue];
  if (c.selfSwitchValid) o.self = c.selfSwitchCh;
  if (c.itemValid) o.item = c.itemId;
  if (c.actorValid) o.actor = c.actorId;
  return o;
}
// A page the player uses to go somewhere: a transfer, no party change or battle, and not a
// person (people who take you somewhere are part of the story, not the way).
const isPerson = pg => pg.image.characterName && !pg.image.characterName.startsWith("!");
// where a transfer puts the player: the place, then the steps the door makes them take
// (a door that moves the player off it, left, may leave them on the other side of something)
function arrivals(list) {
  const out = [];
  list.forEach((c, i) => {
    if (c.code !== 201 || c.parameters[0] !== 0) return;
    let [m, x, y] = c.parameters.slice(1, 4);
    for (let j = i + 1; j < list.length && list[j].code !== 201; j++) {
      const k = list[j];
      if (k.code !== 205 || k.parameters[0] !== -1) continue;
      for (const st of k.parameters[1].list) {
        const d = { 1: [0, 1], 2: [-1, 0], 3: [1, 0], 4: [0, -1] }[st.code];
        if (d) { x += d[0]; y += d[1]; }
      }
    }
    out.push([m, x, y]);
  });
  return out;
}
function pageKind(pg, pages, mapId) {
  const list = pg.list;
  const transfers = arrivals(list);
  const story = list.some(c => [129, 301, 302].includes(c.code));
  if (transfers.length && !story && !isPerson(pg)) {
    const auto = pg.trigger === 3 || pg.trigger === 4;
    const c = pg.conditions;
    // an automatic page is part of a door only if it waits on the event's own switch
    if (!auto || (c.selfSwitchValid && !c.switch1Valid && !c.switch2Valid && !c.variableValid && !c.itemValid && !c.actorValid)) {
      // v: it puts the player on the ship, out on the lake (the ship set on the map they arrive on,
      // and boarded): the arrow takes it only when needed. Not a door that only parks the ship
      // somewhere for later (Tyre, Sidon), nor a landing that sends the ship home.
      // w: a landing on the water (it gets the player off the ship): arriving on it means sailing,
      // and from there only the other landings can be reached
      const kind = { k: "t", to: transfers };
      if (list.some(c => c.code === 206) &&
        list.some(c => c.code === 202 && c.parameters[0] === 1 && transfers.some(t => t[0] === c.parameters[2]))) kind.v = 1;
      if (list.some(c => c.code === 206)) kind.w = 1;
      return kind;
    }
  }
  // a door that opens first (sets its own switch, a later page does the transfer)
  if (!isPerson(pg) && pg.trigger <= 2) {
    const sets = list.filter(c => c.code === 123 && c.parameters[1] === 0).map(c => c.parameters[0]);
    const target = pages.find(p => p.conditions.selfSwitchValid && sets.includes(p.conditions.selfSwitchCh) &&
      p.list.some(c => c.code === 201) && !p.list.some(c => [301, 302].includes(c.code)));
    // (a party change is a story scene, except into another room of the same map: the father
    // knocks and goes into the house, Map070 EV102)
    const to = target ? arrivals(target.list) : [];
    if (target && (!target.list.some(c => c.code === 129) || (to.length && to.every(t => t[0] === mapId))))
      return { k: "o", to };
  }
  return { k: "" };
}

const exits = {};
const walk = {};
const infos = read("MapInfos.json");
const tilesets = read("Tilesets.json");

// Passable directions of each tile (bits 1 down, 2 left, 4 right, 8 up), as the engine does,
// written as runs: a letter A-P for the value and the length when more than one.
// (a tile shown by an event, below the player, comes first: bridges are such events)
function tilePass(map, x, y, bit, top) {
  const flags = tilesets[map.tilesetId].flags;
  const { width: w, height: h, data } = map;
  if (top) {
    const f = flags[top] || 0;
    if (!(f & 0x10)) {
      if ((f & bit) === 0) return true;
      if ((f & bit) === bit) return false;
    }
  }
  for (let z = 3; z >= 0; z--) {
    const f = flags[data[(z * h + y) * w + x]] || 0;
    if (f & 0x10) continue;
    if ((f & bit) === 0) return true;
    if ((f & bit) === bit) return false;
  }
  return false;
}
// the places an event's own movement (custom route: down, left, right, up) takes it through
function routeCells(ev, page) {
  if (page.moveType !== 3) return [];
  const out = [];
  let x = ev.x, y = ev.y;
  for (const c of page.moveRoute.list) {
    const d = { 1: [0, 1], 2: [-1, 0], 3: [1, 0], 4: [0, -1] }[c.code];
    if (!d) continue;
    x += d[0]; y += d[1];
    out.push([x, y]);
  }
  return out;
}
// stairs that make the player jump (a step on them, below the player): where the player lands
// (the jump and the steps after it), or null. Same rule as the plugin.
function jumpTo(x, y, page) {
  if (!page || page.priorityType !== 0 || (page.trigger !== 1 && page.trigger !== 2)) return null;
  // (no switches, no battle, no going elsewhere: a cutscene is not a stair)
  if (page.list.some(c => [117, 121, 122, 201, 301, 302].includes(c.code))) return null;
  let jumped = false;
  let branch = false;
  for (const c of page.list) {
    // the same text in each language (one branch each): the first branch only
    if (c.code === 111 && c.indent === 0) branch = true;
    if (c.code === 412 && c.indent === 0 && branch) break;
    if (c.code !== 205 || c.parameters[0] !== -1) continue;
    for (const st of c.parameters[1].list) {
      if (st.code === 14) { x += st.parameters[0]; y += st.parameters[1]; if (st.parameters[0] || st.parameters[1]) jumped = true; }
      const d = { 1: [0, 1], 2: [-1, 0], 3: [1, 0], 4: [0, -1] }[st.code];
      if (d) { x += d[0]; y += d[1]; }
    }
  }
  return jumped ? [x, y] : null;
}
function tileMask(map, x, y, top) {
  let v = 0;
  for (const b of [1, 2, 4, 8]) if (tilePass(map, x, y, b, top)) v |= b;
  return v;
}
function passRuns(map) {
  const flags = tilesets[map.tilesetId].flags;
  const { width: w, height: h, data } = map;
  const pass = (x, y, bit) => {
    for (let z = 3; z >= 0; z--) {
      const f = flags[data[(z * h + y) * w + x]] || 0;
      if (f & 0x10) continue;
      if ((f & bit) === 0) return true;
      if ((f & bit) === bit) return false;
    }
    return false;
  };
  let out = "", prev = -1, run = 0;
  const flush = () => { if (prev >= 0) out += String.fromCharCode(65 + prev) + (run > 1 ? run : ""); };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (const b of [1, 2, 4, 8]) if (pass(x, y, b)) v |= b;
      if (v === prev) run++;
      else { flush(); prev = v; run = 1; }
    }
  }
  flush();
  return out;
}
// A page that stands in the way: a person, or a thing that does not open or lead anywhere
// (no transfer, switch or moving itself), standing still at the player's level. The same
// rule the plugin uses on the map the player is on.
function blocks(pg) {
  if (pg.priorityType !== 1 || pg.through || pg.moveType !== 0) return false;
  const name = pg.image.characterName;
  // (crops and the like ask for a thing first: walk around them)
  const needsThing = pg.list.some(c => c.code === 111 && [8, 9, 10].includes(c.parameters[0]));
  const opens = !needsThing && pg.list.some(c => c.code === 201 || c.code === 121 || c.code === 123 ||
    (c.code === 205 && c.parameters[0] === 0));
  return (name && !name.startsWith("!")) || !opens;
}
for (const info of infos) {
  if (!info) continue;
  const file = `Map${String(info.id).padStart(3, "0")}.json`;
  if (!fs.existsSync(path.join(DATA, file))) continue;
  const map = read(file);
  const list = [];
  for (const ev of map.events) {
    if (!ev) continue;
    const pages = ev.pages.map(pg => ({ c: conditions(pg.conditions), ...pageKind(pg, ev.pages, info.id) }));
    if (!pages.some(p => p.k)) continue;
    list.push({ e: ev.id, x: ev.x, y: ev.y, p: pages.map(p => (p.k ? p : { c: p.c })) });
  }
  if (list.length) exits[info.id] = list;
  const blockers = [];
  for (const ev of map.events) {
    if (!ev || !ev.pages.some(blocks)) continue;
    blockers.push({ e: ev.id, x: ev.x, y: ev.y, p: ev.pages.map(pg => ({ c: conditions(pg.conditions), ...(blocks(pg) ? { b: 1 } : {}) })) });
  }
  // events that show a tile below the player change how that place is crossed (a repaired
  // bridge): per page, the directions with that tile on top ("m"), or the map's own ("m" absent)
  // (a tile that moves to and fro, as the platforms in Gethsemane: every place on its way counts,
  // the player waits for it)
  const tiles = [];
  for (const ev of map.events) {
    if (!ev || !ev.pages.some(pg => pg.image.tileId > 0 && pg.priorityType === 0)) continue;
    if (ev.x < 0 || ev.y < 0 || ev.x >= map.width || ev.y >= map.height) continue;
    const cells = [[ev.x, ev.y]];
    for (const pg of ev.pages) if (pg.image.tileId > 0 && pg.priorityType === 0) for (const c of routeCells(ev, pg))
      if (!cells.some(k => k[0] === c[0] && k[1] === c[1]) && c[0] >= 0 && c[1] >= 0 && c[0] < map.width && c[1] < map.height) cells.push(c);
    for (const [x, y] of cells)
      tiles.push({ e: ev.id, x, y, p: ev.pages.map(pg => ({ c: conditions(pg.conditions),
        ...(pg.image.tileId > 0 && pg.priorityType === 0 ? { m: tileMask(map, x, y, pg.image.tileId) } : {}) })) });
  }
  // stairs the player jumps across: per page, where they land ("to")
  const jumps = [];
  for (const ev of map.events) {
    if (!ev || !ev.pages.some(pg => jumpTo(ev.x, ev.y, pg))) continue;
    jumps.push({ e: ev.id, x: ev.x, y: ev.y, p: ev.pages.map(pg => {
      const to = jumpTo(ev.x, ev.y, pg);
      return { c: conditions(pg.conditions), ...(to ? { to } : {}) };
    }) });
  }
  walk[info.id] = { w: map.width, h: map.height, r: passRuns(map), b: blockers, ...(tiles.length ? { t: tiles } : {}),
    ...(jumps.length ? { j: jumps } : {}) };
}

// objectives: the place of the event to reach, from the map
const steps = STEPS.map(s => {
  const o = { ...s };
  if (s.ev) {
    const map = read(`Map${String(s.map).padStart(3, "0")}.json`);
    const ev = map.events[s.ev];
    if (!ev) throw new Error(`step ${s.id}: no event ${s.ev} on map ${s.map}`);
    o.x = ev.x;
    o.y = ev.y;
    // out on the water (the ship can sail there, and no one walks there or next to it): reached by boat
    const walkable = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && tileMask(map, x, y) !== 0;
    if (tilePass(map, ev.x, ev.y, 0x400) && [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]].every(([dx, dy]) => !walkable(ev.x + dx, ev.y + dy))) o.water = 1;
  }
  return o;
});
// mission texts (the line at the top of the screen): i18n/missions/<code>.txt, "id = text"
const missions = {};
const mdir = path.join(path.dirname(DATA), "i18n", "missions");
for (const file of fs.readdirSync(mdir).filter(f => f.endsWith(".txt")).sort()) {
  const code = file.slice(0, -4), texts = {};
  for (const line of fs.readFileSync(path.join(mdir, file), "utf8").split("\n")) {
    const m = /^([^#\s][^=]*?) = (.+)$/.exec(line.trim());
    if (m) texts[m[1]] = m[2].trim();
  }
  const unknown = Object.keys(texts).filter(id => !STEPS.some(st => st.id === id));
  if (unknown.length) throw new Error(`missions/${file}: no such objective: ${unknown.join(", ")}`);
  missions[code] = texts;
}
const noText = STEPS.filter(st => !(missions.en || {})[st.text || st.id]).map(st => st.id);
if (noText.length) console.warn(`objectives without a mission text in en.txt: ${noText.join(", ")}`);
const out = { exits, walk, steps, missions };
fs.writeFileSync(path.join(DATA, "Guide.json"), JSON.stringify(out));
const n = Object.values(exits).reduce((a, l) => a + l.length, 0);
console.log(`Guide.json: ${n} exits in ${Object.keys(exits).length} maps, ${STEPS.length} objectives, mission texts in ${Object.keys(missions).join(" ")}`);
