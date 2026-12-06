// Plays a session by itself, following the guide arrow, to find where the guide (or the game)
// gets stuck. Needs a build in dist/.
//   node scripts/guide/tools/autoplay.mjs <session 1-7> [--minutes 40] [--out /tmp/autoplay-sN]
//     [--speed 6] [--skip 4] [--from <out>/snap.json]
// About 700 MB each: the container has 2.5 GB, so run at most two at once.
// It starts a new game in English from the Map069 session menu, then each moment: answers
// messages (OK), picks choices (quizzes: tries the answers in turn), walks the path of the arrow
// and talks to / steps on the goal. When nothing changes for a while it saves a screenshot and
// writes STUCK in the log (SLOW: same objective for 3 min); with --skip N (minutes) it then turns on the step's "off" switches
// to go on (test only: the game itself is never changed). It also refills HP below half
// (enemies on the map), wins battles that last over 2 min, after a game over retries from the last
// snapshot without the events that end the game (chasers) and with a long timer (races), keeps 500-1000 denarii, and buys up to 2 of each item when a shop opens. Log: <out>/log.txt.
// The last snapshot (taken at each new objective) is kept in <out>/snap.json, and the first one of each
// objective in <out>/snap-<id>.json: --from goes on from one of them.
import fs from "node:fs";
import { openGame } from "/opt/bgp-agent/play.mjs";
import { ROOT } from "./lib.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const session = Number(args[0] || 1);
const minutes = Number(opt("--minutes", 40));
const out = opt("--out", `/tmp/autoplay-s${session}`);
const speed = Number(opt("--speed", 6));
const skipMin = Number(opt("--skip", 0));
fs.mkdirSync(out, { recursive: true });
// its own copy of the game, so a new build while it plays does not break it
const game = `${out}/game`;
fs.rmSync(game, { recursive: true, force: true });
fs.cpSync(`${ROOT}/dist`, game, { recursive: true });
const logFile = `${out}/log.txt`;
fs.writeFileSync(logFile, "");
const t0 = Date.now();
const stamp = () => `${String(Math.floor((Date.now() - t0) / 60000)).padStart(3)}m${String(Math.floor((Date.now() - t0) / 1000) % 60).padStart(2, "0")}s`;
const log = m => { const l = `${stamp()} ${m}`; console.log(l); fs.appendFileSync(logFile, l + "\n"); };

const errors = [];
let noChase = false, page, close, saved = args.includes("--from") ? fs.readFileSync(opt("--from"), "utf8") : null;
// (re)opens the game: a new game, or the last snapshot after the browser crashed
let choiceTries = {};
async function boot() {
  ({ page, close } = await openGame(game, {
    log: m => { if (/error|Error|TypeError/.test(m) && !/Canvas2D|failed to load|Failed to load|shader|getUniformLocation|gl\.|VALIDATE|^console error: $/.test(m)) { errors.push(m); log("PAGE " + m.slice(0, 300)); } },
  }));
  await page.waitForFunction(() => window.SceneManager && SceneManager._scene && /Title|Language/.test(SceneManager._scene.constructor.name), null, { timeout: 60000 });
  await page.evaluate(inject, [session, speed, saved, noChase, choiceTries]);
}

// the in-page player
const inject = ([session, speed, saved, noChase, choiceTries]) => {
  ConfigManager.bgpLanguage = "en";
  window.__noChase = noChase;
  SceneManager.determineRepeatNumber = () => speed;
  const render = Graphics._app.render.bind(Graphics._app);
  let frame = 0;
  Graphics._app.render = () => { if (window.__draw || ++frame % 15 === 0) render(); };
  if (saved) {
    DataManager.createGameObjects();
    DataManager.extractSaveContents(JsonEx.parse(saved));
    // enter the map again as a new map (as through a door): kept events would not get their sprites
    const mapId = $gameMap.mapId();
    $gameMap._mapId = 0;
    $gamePlayer.reserveTransfer(mapId, $gamePlayer.x, $gamePlayer.y, $gamePlayer._direction, 0);
  } else {
    DataManager.setupNewGame();
    $gamePlayer.reserveTransfer($dataSystem.startMapId, $dataSystem.startX, $dataSystem.startY, 2, 0);
  }
  SceneManager.goto(Scene_Map);
  const DIR = { "0,1": 2, "-1,0": 4, "1,0": 6, "0,-1": 8 };
  // (kept across a retry: a choice that ended the game is not taken again)
  const tries = window.__tries = choiceTries || {};
  const bot = window.__bot = { session, lastStep: null, idle: 0, okWanted: false };
  bot.choose = choices => {
    const text = choices.join(" | ");
    const msg = ($gameMessage._texts || []).join(" ");
    let i = null;
    if (choices.includes("English")) i = choices.indexOf("English");
    else if (choices.some(c => /^Session 2/.test(c))) i = session - 2;
    else if (/start at the beginning/.test(msg) || /start at the beginning/.test(bot.lastMsg || "")) i = session === 1 ? 0 : 1;
    else if (choices.includes("Girl") && choices.includes("Boy")) i = choices.indexOf("Boy");
    if (i == null) { tries[text] = (tries[text] || 0) + 1; i = (tries[text] - 1) % choices.length; }
    return { i, text };
  };
  bot.tick = () => {
    const sc = SceneManager._scene;
    const name = sc && sc.constructor.name;
    const r = { scene: name };
    // enemies on the map (action battles): keep the party alive so the test can go on
    for (const a of $gameParty.members()) if (a.hp < a.mhp * 0.5) { a.setHp(a.mhp); r.heal = a.name(); }
    // plenty of money (inns, shops): a real player earns it from chests, milk, selling...
    if ($gameParty && $gameParty.gold() < 500) { $gameParty.gainGold(1000 - $gameParty.gold()); r.gold = 1000; }
    if (!sc || SceneManager.isSceneChanging()) return { ...r, wait: 1 };
    // after a game over (a chase the bot cannot win): the events that end the game are erased
    // (test only, no switch is changed), so the test can go on past the chase
    if (window.__noChase && name === "Scene_Map" && $gameMap.mapId() !== window.__noChaseMap) {
      window.__noChaseMap = $gameMap.mapId();
      // (only what touches or moves: the leper who ends the game if his money is taken stays;
      // villagers that take a heart away on touch go too)
      for (const e of $gameMap.events()) if (e.event().pages.some(p => p.list.some(c => c.code === 353 || (c.code === 311 && c.parameters[5])) && (p.trigger === 2 || p.moveType !== 0 || (p.trigger === 1 && p.priorityType !== 1)))) { e.erase(); r.erased = (r.erased || 0) + 1; }
    }
    // a race against the clock lost (the timer ends the game): the retry gets ten minutes
    // (not while holding out with no objective: the demons at the well, where the clock ending is the goal)
    if (window.__noChase && $gameTimer.isWorking() && $gameTimer._frames < 60 * 300 && BGP_Guide.currentStep()) { $gameTimer._frames = 60 * 600; r.timer = "10 min"; }
    if (name === "Scene_Name") { sc.onInputOk(); return { ...r, did: "name" }; }
    if (name === "Scene_Shop" || name === "Scene_BgpShop") {
      const bought = [];
      for (const g of sc._goods || []) {
        const item = g[0] === 0 ? $dataItems[g[1]] : g[0] === 1 ? $dataWeapons[g[1]] : $dataArmors[g[1]];
        const price = g[2] === 0 ? item.price : g[3];
        while ($gameParty.numItems(item) < 2 && $gameParty.gold() >= price) { $gameParty.loseGold(price); $gameParty.gainItem(item, 1); bought.push(item.name); }
      }
      SceneManager.pop();
      return { ...r, did: "shop " + bought.join(", ") + " gold " + $gameParty.gold() };
    }
    if (name === "Scene_Battle" || name === "Scene_Gameover" || name === "Scene_Title") return { ...r, ok: 1 };
    if (name !== "Scene_Map") return { ...r, cancel: 1 };
    const cw = sc._choiceListWindow;
    if ($gameMessage.isChoice() && cw && cw.active && cw.isOpen()) {
      const choices = $gameMessage.choices();
      const c = bot.choose(choices);
      cw.select(c.i); cw.processOk();
      return { ...r, did: `choice ${c.i} of [${c.text.slice(0, 160)}]` };
    }
    // choices are coming: no OK now, or the key could pick the first one before the bot does
    if ($gameMessage.isChoice()) { bot.lastMsg = ($gameMessage._texts || []).join(" "); return { ...r, msg: bot.lastMsg.slice(0, 80) }; }
    if ($gameMessage.isBusy()) { bot.lastMsg = ($gameMessage._texts || []).join(" "); return { ...r, ok: 1, msg: bot.lastMsg.slice(0, 80) }; }
    const it = $gameMap._interpreter;
    const st = BGP_Guide.currentStep();
    r.step = st && st.id; r.map = $gameMap.mapId(); r.x = $gamePlayer.x; r.y = $gamePlayer.y;
    if ($gameMap.isEventRunning()) { r.event = it._eventId; r.ok = 1; return r; }
    if ($gamePlayer.isMoving() || $gamePlayer.isTransferring()) return { ...r, wait: 1 };
    // something stood in the way: walk around a little before following the path again
    if (bot.wanderN > 0) { bot.wanderN--; $gamePlayer.moveStraight([2, 4, 6, 8][Math.floor(Math.random() * 4)]); return { ...r, did: "wander" }; }
    const way = st && BGP_Guide.findWay(st);
    if (!way) {
      // objective is "arrive at this map" and we are there: an automatic scene should start
      r.noway = 1;
      const d = [2, 4, 6, 8][Math.floor(Math.random() * 4)];
      $gamePlayer.moveStraight(d);
      return r;
    }
    r.goal = way.goal; r.goalEvent = way.event; r.n = way.tiles.length;
    const t = way.tiles;
    const here = t[0];
    if (t.length >= 2 && here.x === $gamePlayer.x && here.y === $gamePlayer.y) {
      // (deltaX/deltaY: on a looping map the next tile can be across the edge)
      const nx = $gameMap.deltaX(t[1].x, here.x), ny = $gameMap.deltaY(t[1].y, here.y);
      const d = DIR[`${Math.sign(nx)},${Math.sign(ny)}`] || $gamePlayer.direction();
      $gamePlayer.setDirection(d);
      const before = `${$gamePlayer.x},${$gamePlayer.y}`;
      $gamePlayer.moveStraight(d);
      if (!$gamePlayer.isMovementSucceeded() && way.land && t.length === 2) {
        // in the small boat, next to where it was boarded: get off, as the OK button does
        $gamePlayer.getOffVehicle();
        r.did = "land";
      } else if (!$gamePlayer.isMovementSucceeded() && way.ship && t.length === 2) {
        // the ship at the shore: get on, as the OK button does
        $gamePlayer.getOnVehicle();
        r.did = "board ship";
      } else if (!$gamePlayer.isMovementSucceeded()) {
        $gamePlayer.checkEventTriggerThere([0, 1, 2]);
        r.did = "talk/front";
        // bumping into the same thing again and again (crops, an animal): walk around it
        const key = `${$gameMap.mapId()},${before},${d}`;
        bot.blockN = bot.blockKey === key ? (bot.blockN || 0) + 1 : 1;
        bot.blockKey = key;
        // an animal or a person standing in a one-tile passage (it only moves at random): after a few
        // bumps let the player walk through it (test only, like the skip; no switch is changed)
        if (bot.blockN >= 3 && !$gameMap.isEventRunning()) {
          const fx = $gameMap.roundXWithDirection($gamePlayer.x, d), fy = $gameMap.roundYWithDirection($gamePlayer.y, d);
          const ev = $gameMap.eventsXyNt(fx, fy).find(e => e.isNormalPriority() && e.eventId() !== way.event);
          if (ev) { ev.setThrough(true); r.did = "walk through event " + ev.eventId(); r.from = before; return r; }
        }
        if (bot.blockN >= 4 && !(t.length === 2 && way.isTarget)) { bot.blockN = 0; bot.wanderN = 3 + Math.floor(Math.random() * 5); r.did = "bumped: wander"; return r; }
        if (!$gameMap.isEventRunning() && !$gameMessage.isBusy() && !(t.length === 2 && way.isTarget)) {
          bot.wanderN = 2 + Math.floor(Math.random() * 4);
          r.did = "blocked: wander";
        }
      } else r.did = "move " + d;
      r.from = before;
      return r;
    }
    // on the goal tile itself, or no walkable path (arrow straight): try what is around
    if (way.goal.x === $gamePlayer.x && way.goal.y === $gamePlayer.y) {
      $gamePlayer.checkEventTriggerHere([0]);
      if (!$gameMap.isEventRunning()) {
        // a door under the feet: step off and back on
        const d = [2, 4, 6, 8][Math.floor(Math.random() * 4)];
        $gamePlayer.moveStraight(d);
        r.did = "step off " + d;
      } else r.did = "talk/here";
      return r;
    }
    // straight line fallback: head towards the goal greedily
    const dx = way.goal.x - $gamePlayer.x, dy = way.goal.y - $gamePlayer.y;
    // a shopkeeper behind a counter: face and talk across it
    if ((dx === 0 || dy === 0) && Math.abs(dx + dy) <= 2) {
      $gamePlayer.setDirection(DIR[`${Math.sign(dx)},${Math.sign(dy)}`]);
      $gamePlayer.checkEventTriggerThere([0, 1, 2]);
      if ($gameMap.isEventRunning()) return { ...r, did: "talk across" };
    }
    const ds = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 6 : 4, dy > 0 ? 2 : 8] : [dy > 0 ? 2 : 8, dx > 0 ? 6 : 4];
    if (Math.random() < 0.3) ds.unshift([2, 4, 6, 8][Math.floor(Math.random() * 4)]);
    for (const d of ds) { $gamePlayer.moveStraight(d); if ($gamePlayer.isMovementSucceeded()) break; }
    if (!$gamePlayer.isMovementSucceeded()) $gamePlayer.checkEventTriggerThere([0, 1, 2]);
    r.did = "straight";
    return r;
  };
};
await boot();

const shot = async path => { try { await page.evaluate(() => (window.__draw = true)); await page.waitForTimeout(300); await page.screenshot({ path }); await page.evaluate(() => (window.__draw = false)); } catch {} };
const press = async key => { try { await page.keyboard.down(key); await page.waitForTimeout(40); await page.keyboard.up(key); } catch {} };
let lastSig = "", sameSince = Date.now(), stuckLogged = false, lastStep, lastMap, shots = 0, skippedFor = null, lastDid = "";
const end = t0 + minutes * 60000;
let battleSince = 0, crashes = 0, gameovers = 0, savedStep = null, savedAt = 0;
let hb = Date.now(), stepSince = Date.now(), stepShot = false;
while (Date.now() < end) {
  let r;
  try { r = await page.evaluate(() => window.__bot && window.__bot.tick()); } catch (e) {
    log("EVAL " + e.message.slice(0, 200));
    if (/crash|closed/i.test(e.message)) {
      if (++crashes > 8) break;
      log(`CRASH: the browser is restarted from the last snapshot (${saved ? "step " + savedStep : "new game"})`);
      await close().catch(() => {});
      for (let k = 0; k < 3; k++) { try { await boot(); break; } catch (e2) { log("BOOT " + e2.message.slice(0, 150)); await close().catch(() => {}); } }
      lastStep = undefined;
    } else await new Promise(ok => setTimeout(ok, 1000));
    continue;
  }
  if (!r) { await new Promise(ok => setTimeout(ok, 500)); continue; }
  if (r.heal && r.map !== globalThis.__healMap) { globalThis.__healMap = r.map; log(`  healed ${r.heal} (enemies here) map ${r.map}`); }
  if (r.erased) log(`  erased ${r.erased} chasing event(s) (test only) map ${r.map}`);
  // a battle the bot cannot win in 2 min: the enemies fall (test only)
  if (r.scene === "Scene_Battle") { battleSince = battleSince || Date.now(); if (Date.now() - battleSince > 120000) { battleSince = Date.now(); log("  battle too long: enemies defeated by the test"); await page.evaluate(() => $gameTroop.members().forEach(e => e.die())).catch(() => {}); } } else battleSince = 0;
  if (r.ok) await press("Enter");
  if (r.cancel) await press("Escape");
  if (r.did && /choice|shop|name/.test(r.did)) log(r.did);
  if (r.step && r.scene === "Scene_Map" && r.map > 0 && !r.event && !r.msg && (r.step !== savedStep || Date.now() - savedAt > 120000)) {
    saved = await page.evaluate(() => JsonEx.stringify(DataManager.makeSaveContents())).catch(() => saved);
    savedStep = r.step; savedAt = Date.now();
    if (saved) fs.writeFileSync(`${out}/snap.json`, saved);
    // and one per objective, the first time (to look at a problem again later: --from)
    if (saved && !fs.existsSync(`${out}/snap-${r.step}.json`)) fs.writeFileSync(`${out}/snap-${r.step}.json`, saved);
  }
  const sn = /^s(\d)/.exec(r.step || "");
  if (sn && Number(sn[1]) > session) { log(`SESSION DONE: the next session's first objective (${r.step}) is current`); break; }
  if (r.step !== undefined && r.step !== lastStep) { if (r.step) noChase = false; stepSince = Date.now(); stepShot = false; log(`STEP ${r.step || "(none)"}  map ${r.map} (${r.x},${r.y})`); lastStep = r.step; }
  if (r.map !== undefined && r.map !== lastMap) { log(`  map ${r.map} (${r.x},${r.y})`); lastMap = r.map; }
  if (r.scene && r.scene !== "Scene_Map" && r.scene !== lastDid) { log("  scene " + r.scene); }
  lastDid = r.scene;
  const sig = JSON.stringify([r.scene, r.step, r.map, r.x, r.y, r.event, r.msg]);
  if (sig !== lastSig) { lastSig = sig; sameSince = Date.now(); stuckLogged = false; }
  const stuck = Date.now() - sameSince;
  if (stuck > 45000 && !stuckLogged) {
    stuckLogged = true;
    const file = `${out}/stuck-${++shots}.png`;
    await shot(file);
    log(`STUCK ${JSON.stringify(r).slice(0, 300)} -> ${file}`);
  }
  if (r.step && !stepShot && Date.now() - stepSince > 180000) {
    stepShot = true;
    const file = `${out}/slow-${++shots}.png`;
    await shot(file);
    log(`SLOW step ${r.step} for 3 min: ${JSON.stringify(r).slice(0, 250)} -> ${file}`);
  }
  // walking in place (the path never shortens) also counts as stuck: track position per step
  if (skipMin && r.step && Math.min(stuck, Date.now() - stepSince) >= 0 && Date.now() - stepSince > skipMin * 60000 && skippedFor !== r.step) {
    skippedFor = r.step;
    // (a step that lasts until an event's self switch: that self switch, the story goes on)
    const off = await page.evaluate(id => {
      const s = $bgpGuide.steps.find(s => s.id === id);
      if (s.untilSelf) { $gameSelfSwitches.setValue([s.map, s.ev, s.untilSelf], true); return `self ${s.untilSelf} of Map${s.map} EV${s.ev}`; }
      for (const sw of s.off || []) $gameSwitches.setValue(sw, true);
      return s.off;
    }, r.step).catch(() => "?");
    log(`SKIP ${r.step}: switches ${off} turned on by the test`);
    sameSince = Date.now(); stuckLogged = false; stepSince = Date.now();
  }
  if (Date.now() - hb > 60000) { hb = Date.now(); log(`  . ${JSON.stringify(r).slice(0, 250)}`); }
  // caught in a chase, beaten: try again from the last snapshot (a player would retry too)
  if (r.scene === "Scene_Gameover") {
    gameovers++;
    log(`GAME OVER ${gameovers}`);
    await page.screenshot({ path: `${out}/gameover-${gameovers}.png` });
    if (gameovers >= 8 || !saved) break;
    noChase = true; // the retry goes on without the chasers (until the next objective)
    choiceTries = await page.evaluate(() => window.__tries).catch(() => choiceTries);
    await close().catch(() => {});
    try { await boot(); } catch (e) { log("BOOT " + e.message.slice(0, 150)); break; }
  }
  await new Promise(ok => setTimeout(ok, r.wait ? 150 : 120));
}
log(`END step ${lastStep} map ${lastMap}; page errors: ${errors.length}`);
await page.screenshot({ path: `${out}/end.png` });
await close();
