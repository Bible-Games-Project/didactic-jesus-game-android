// Builds data/Guide.json for js/plugins/BGP_Guide.js (the arrow that shows where to go):
//   node scripts/guide/build.mjs
// - "exits": every door, stair and road between maps, taken from the events (each page with its
//   conditions), so the game can find the way from any map to the objective's map with the
//   doors as they are at that moment. Nothing is written by hand here.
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
function pageKind(pg, pages) {
  const list = pg.list;
  const transfers = list.filter(c => c.code === 201 && c.parameters[0] === 0).map(c => c.parameters.slice(1, 4));
  const story = list.some(c => [129, 301, 302].includes(c.code));
  if (transfers.length && !story && !isPerson(pg)) {
    const auto = pg.trigger === 3 || pg.trigger === 4;
    const c = pg.conditions;
    // an automatic page is part of a door only if it waits on the event's own switch
    if (!auto || (c.selfSwitchValid && !c.switch1Valid && !c.switch2Valid && !c.variableValid && !c.itemValid && !c.actorValid)) {
      return { k: "t", to: transfers };
    }
  }
  // a door that opens first (sets its own switch, a later page does the transfer)
  if (!isPerson(pg) && pg.trigger <= 2) {
    const sets = list.filter(c => c.code === 123 && c.parameters[1] === 0).map(c => c.parameters[0]);
    const target = pages.find(p => p.conditions.selfSwitchValid && sets.includes(p.conditions.selfSwitchCh) &&
      p.list.some(c => c.code === 201) && !p.list.some(c => [129, 301, 302].includes(c.code)));
    if (target) return { k: "o", to: target.list.filter(c => c.code === 201 && c.parameters[0] === 0).map(c => c.parameters.slice(1, 4)) };
  }
  return { k: "" };
}

const exits = {};
const infos = read("MapInfos.json");
for (const info of infos) {
  if (!info) continue;
  const file = `Map${String(info.id).padStart(3, "0")}.json`;
  if (!fs.existsSync(path.join(DATA, file))) continue;
  const map = read(file);
  const list = [];
  for (const ev of map.events) {
    if (!ev) continue;
    const pages = ev.pages.map(pg => ({ c: conditions(pg.conditions), ...pageKind(pg, ev.pages) }));
    if (!pages.some(p => p.k)) continue;
    list.push({ e: ev.id, x: ev.x, y: ev.y, p: pages.map(p => (p.k ? p : { c: p.c })) });
  }
  if (list.length) exits[info.id] = list;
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
  }
  return o;
});
const out = { exits, steps };
fs.writeFileSync(path.join(DATA, "Guide.json"), JSON.stringify(out));
const n = Object.values(exits).reduce((a, l) => a + l.length, 0);
console.log(`Guide.json: ${n} exits in ${Object.keys(exits).length} maps, ${STEPS.length} objectives`);
