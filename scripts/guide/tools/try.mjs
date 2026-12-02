// Tries objectives in the game (needs a build in dist/; the steps are taken from steps.mjs now,
// so no new build is needed after editing them):
//   node scripts/guide/tools/try.mjs '<json>' [--out /tmp/guide-shots]
// json: a list of situations {name, on:[switches], off:[switches], self:[[map,ev,"A"]],
//   vars:[[id,value]], map, x, y, wait (ms, default 2500)}. For each one: a new game with those
//   switches, the player put at map x,y, then it prints the current step, whether an event is
//   running, where the arrow is going (goal tile and event) and the walked path length
//   (n=1 means no walkable path was found: the arrow points straight), and saves a screenshot.
// Put the player on a tile where one can stand (where a door brings you is a good choice).
import fs from "node:fs";
import { openGame } from "/opt/bgp-agent/play.mjs";
import { readMap, ROOT } from "./lib.mjs";
import { STEPS } from "../steps.mjs";
const args = process.argv.slice(2);
const scen = JSON.parse(args[0]);
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : "/tmp/guide-shots";
fs.mkdirSync(out, { recursive: true });
const steps = STEPS.map(s => (s.ev ? { ...s, x: readMap(s.map).events[s.ev].x, y: readMap(s.map).events[s.ev].y } : s));
const { page, close } = await openGame(`${ROOT}/dist`, { log: m => { if (!/Canvas2D|failed to load/.test(m)) console.log("  page: " + m); } });
const ready = () => page.waitForFunction(() => window.SceneManager && SceneManager._scene && /Title|Language/.test(SceneManager._scene.constructor.name), null, { timeout: 60000 });
for (const s of scen) {
  await page.reload();
  await ready();
  await page.evaluate(([s, steps]) => {
    ConfigManager.bgpLanguage = "en";
    $bgpGuide.steps = steps;
    DataManager.setupNewGame();
    $gameSwitches.setValue(562, true);
    for (const id of s.on || []) $gameSwitches.setValue(id, true);
    for (const id of s.off || []) $gameSwitches.setValue(id, false);
    for (const k of s.self || []) $gameSelfSwitches.setValue(k, true);
    for (const [id, v] of s.vars || []) $gameVariables.setValue(id, v);
    $gamePlayer.reserveTransfer(s.map, s.x, s.y, 2, 0);
    SceneManager.goto(Scene_Map);
  }, [s, steps]);
  await page.waitForTimeout(s.wait || 2500);
  const info = await page.evaluate(() => {
    const st = BGP_Guide.currentStep();
    const sp = SceneManager._scene._spriteset && SceneManager._scene._spriteset._bgpGuide;
    const w = sp && sp._way;
    const it = $gameMap._interpreter;
    return { map: $gameMap.mapId(), player: [$gamePlayer.x, $gamePlayer.y], step: st && st.id,
      eventRunning: $gameMap.isEventRunning() ? `EV${it._eventId}` : false, message: $gameMessage.isBusy(),
      goal: w && w.goal, goalEvent: w && w.event, n: w && w.tiles.length, arrowVisible: !!(sp && sp.opacity > 0) };
  });
  console.log(s.name, JSON.stringify(info));
  await page.screenshot({ path: `${out}/${s.name}.png` });
}
await close();
