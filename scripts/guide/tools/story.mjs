// The story events of a map only (switches, transfers, party, items), without dialogue:
//   node scripts/guide/tools/story.mjs <mapId>
import { readMap, cond, summarize } from "./lib.mjs";
const id = +process.argv[2];
const m = readMap(id);
console.log(`Map${id} "${m.displayName}" ${m.width}x${m.height}`);
const SYSTEM = /S(56[234]|59[67]|60[67]|41[56])\[/;
for (const e of m.events) {
  if (!e) continue;
  e.pages.forEach((pg, i) => {
    const lines = [...new Set(summarize(pg.list, { text: false }).filter(l => /SW |TRANSFER|PARTY|ITEM|BATTLE|COMMON|CHOICES/.test(l) && !SYSTEM.test(l)).map(l => l.trim()))];
    const c = cond(pg.conditions);
    if (!lines.length && (c === "-" || c.startsWith("self"))) return;
    console.log(`EV${e.id} "${e.name}" @${e.x},${e.y} p${i + 1} [${c}] trig${pg.trigger} img:${pg.image.characterName || "-"}`);
    lines.forEach(l => console.log("      " + l));
  });
}
