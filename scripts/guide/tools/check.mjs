// Checks the objectives in steps.mjs: events exist, "off" switches are never turned OFF again,
// no session start in Map069 matches a step by mistake, and shows the order of the switches.
//   node scripts/guide/tools/check.mjs
import { read, readMap, mapIds, swName } from "./lib.mjs";
import { STEPS } from "../steps.mjs";
let bad = 0;
const fail = m => { bad++; console.log("✗ " + m); };
const setOff = new Map(), setOn = new Map();
const note = (map, id, where) => { if (!map.has(id)) map.set(id, []); map.get(id).push(where); };
const scan = (where, list) => list.forEach(c => {
  if (c.code === 121) for (let i = c.parameters[0]; i <= c.parameters[1]; i++) note(c.parameters[2] ? setOff : setOn, i, where);
});
for (const mid of mapIds()) for (const e of readMap(mid).events) if (e) e.pages.forEach((p, i) => scan(`Map${mid} EV${e.id} p${i + 1}`, p.list));
for (const e of read("CommonEvents.json")) if (e) scan(`CE${e.id}`, e.list);
const ids = new Set();
for (const s of STEPS) {
  if (ids.has(s.id)) fail(`${s.id}: id used twice`);
  ids.add(s.id);
  if (!s.on || !s.on.length) fail(`${s.id}: no "on" switch`);
  if (!s.off || !s.off.length) fail(`${s.id}: no "off" switch`);
  let map; try { map = readMap(s.map); } catch { fail(`${s.id}: no map ${s.map}`); continue; }
  if (s.ev && !map.events[s.ev]) fail(`${s.id}: no event ${s.ev} on map ${s.map}`);
  for (const id of s.evs || []) if (!map.events[id]) fail(`${s.id}: no event ${id} on map ${s.map}`);
  for (const id of s.on || []) if (!setOn.has(id)) fail(`${s.id}: ${swName(id)} is never turned ON`);
  for (const id of s.off || []) {
    if (!setOn.has(id)) fail(`${s.id}: ${swName(id)} (off) is never turned ON, the step never ends`);
    const offs = (setOff.get(id) || []).filter(w => !w.startsWith("Map69 "));
    if (offs.length) console.log(`! ${s.id}: ${swName(id)} (off) is turned OFF in ${offs.join(", ")} — check the step cannot come back`);
  }
}
// session starts (Map069) must not match a step from another session
const m69 = readMap(69);
for (const e of m69.events) {
  if (!e || !/Sessi/.test(e.name)) continue;
  const on = new Set();
  for (const c of e.pages[0].list) if (c.code === 121) for (let i = c.parameters[0]; i <= c.parameters[1]; i++) c.parameters[2] ? on.delete(i) : on.add(i);
  const hit = STEPS.find(s => s.on.every(i => on.has(i)) && !s.off.some(i => on.has(i)));
  console.log(`${e.name.slice(0, 60)} -> ${hit ? hit.id : "(no step)"}`);
}
console.log(bad ? `${bad} problems` : `${STEPS.length} steps OK`);
