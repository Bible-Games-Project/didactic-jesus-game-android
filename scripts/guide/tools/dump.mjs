// Events of a map, page by page: node scripts/guide/tools/dump.mjs <mapId> [ev,ev...] [--all-langs] [--no-text]
import { readMap, cond, summarize } from "./lib.mjs";
const args = process.argv.slice(2);
const id = +args[0];
const only = args[1] && !args[1].startsWith("--") ? args[1].split(",").map(Number) : null;
const en = !args.includes("--all-langs"), text = !args.includes("--no-text");
const m = readMap(id);
console.log(`Map${id} "${m.displayName}" ${m.width}x${m.height}`);
for (const e of m.events) {
  if (!e || (only && !only.includes(e.id))) continue;
  console.log(`EV${e.id} "${e.name}" @${e.x},${e.y}`);
  e.pages.forEach((pg, i) => {
    console.log(`  p${i + 1} [${cond(pg.conditions)}] trig${pg.trigger} prio${pg.priorityType} img:${pg.image.characterName || (pg.image.tileId ? "tile" : "-")}`);
    summarize(pg.list, { en, text }).forEach(l => console.log(l));
  });
}
