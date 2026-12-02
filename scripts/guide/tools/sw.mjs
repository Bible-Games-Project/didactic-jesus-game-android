// Where switches are used (page conditions, set ON/OFF, IFs) in all maps and common events:
//   node scripts/guide/tools/sw.mjs 341 146 ...
import { read, readMap, mapIds, swName } from "./lib.mjs";
const ids = process.argv.slice(2).map(Number);
for (const id of ids) console.log(swName(id));
const out = [];
const scan = (label, list) => list.forEach(c => {
  if (c.code === 121) { const [a, b, v] = c.parameters; ids.forEach(id => { if (id >= a && id <= b) out.push(`${label} SET S${id}=${v ? "OFF" : "ON"}`); }); }
  if (c.code === 111 && c.parameters[0] === 0 && ids.includes(c.parameters[1])) out.push(`${label} IF S${c.parameters[1]}`);
});
for (const mid of mapIds()) {
  const m = readMap(mid);
  for (const e of m.events) if (e) e.pages.forEach((p, i) => {
    const c = p.conditions, lab = `Map${mid} EV${e.id} "${e.name}" @${e.x},${e.y} p${i + 1} trig${p.trigger}`;
    ids.forEach(id => { if ((c.switch1Valid && c.switch1Id === id) || (c.switch2Valid && c.switch2Id === id)) out.push(`${lab} COND S${id}`); });
    scan(lab, p.list);
  });
}
for (const e of read("CommonEvents.json")) if (e) {
  if (ids.includes(e.switchId) && e.trigger) out.push(`CE${e.id} "${e.name}" COND (trigger ${e.trigger})`);
  scan(`CE${e.id} "${e.name}"`, e.list);
}
console.log([...new Set(out)].join("\n"));
