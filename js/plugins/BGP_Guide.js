//=============================================================================
// BGP_Guide.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Guide arrow: shows where to go next (doors, stairs, the next person).
 * @author Bible Games Project
 *
 * @help
 * Reads data/Guide.json, made by scripts/guide/build.mjs:
 * - "exits": every door, stair and road between maps, with the conditions of each
 *   event page, so the way is found with the doors as they are right now.
 * - "steps": the objectives, in story order (scripts/guide/steps.mjs). The first one
 *   whose switches match is the current one.
 *
 * - "missions": per language, a short text for each objective (i18n/missions/), shown
 *   in a small line at the top of the map screen (Settings → "Mission" turns it off).
 *
 * It only reads the game state: it never changes switches, variables or events.
 *
 * On the map, an arrow on the edge of the screen shows the way (following corridors,
 * not through walls). When the next door or the objective is on screen, the arrow
 * floats above it. Hidden during scenes, messages and menus, and when it is turned
 * off in Settings.
 */

(() => {
  "use strict";

  //---------------------------------------------------------------------------
  // Data and setting
  //---------------------------------------------------------------------------
  DataManager._databaseFiles.push({ name: "$bgpGuide", src: "Guide.json" });

  ConfigManager.bgpGuide = true;
  ConfigManager.bgpMission = true;
  const _ConfigManager_makeData = ConfigManager.makeData;
  ConfigManager.makeData = function() {
    const config = _ConfigManager_makeData.call(this);
    config.bgpGuide = this.bgpGuide;
    config.bgpMission = this.bgpMission;
    return config;
  };
  const _ConfigManager_applyData = ConfigManager.applyData;
  ConfigManager.applyData = function(config) {
    _ConfigManager_applyData.call(this, config);
    this.bgpGuide = config.bgpGuide !== false;
    this.bgpMission = config.bgpMission !== false;
  };

  //---------------------------------------------------------------------------
  // The current objective
  //---------------------------------------------------------------------------
  const sw = id => $gameSwitches.value(id);
  // several events that are each the objective (wood to chop): those whose self switch is still OFF
  function freeEvents(s) {
    return s.evs.filter(id => !$gameSelfSwitches.value([s.map, id, s.untilSelf || "A"]));
  }
  function currentStep() {
    const steps = ($bgpGuide && $bgpGuide.steps) || [];
    return steps.find(s => (s.on || []).every(sw) && !(s.off || []).some(sw) &&
      ![].concat(s.noItem || []).some(id => $gameParty.hasItem($dataItems[id])) &&
      !(s.needItem && $gameParty.numItems($dataItems[s.needItem[0]]) >= s.needItem[1]) &&
      !(s.needWeapon && $gameParty.hasItem($dataWeapons[s.needWeapon])) &&
      !(s.untilSelf && !s.evs && $gameSelfSwitches.value([s.map, s.ev, s.untilSelf])) &&
      !(s.evs && !freeEvents(s).length) &&
      !(s.doneSelf && $gameSelfSwitches.value(s.doneSelf)) &&
      !(s.onlyHere && $gameMap.mapId() !== s.map)) || null;
  }

  //---------------------------------------------------------------------------
  // Which exits can be used right now (the event page that would be active)
  //---------------------------------------------------------------------------
  function conditionsMet(c, mapId, eventId) {
    if (c.s1 && !sw(c.s1)) return false;
    if (c.s2 && !sw(c.s2)) return false;
    if (c.v && $gameVariables.value(c.v[0]) < c.v[1]) return false;
    if (c.self && !$gameSelfSwitches.value([mapId, eventId, c.self])) return false;
    if (c.item && !$gameParty.hasItem($dataItems[c.item])) return false;
    if (c.actor && !$gameParty.members().includes($gameActors.actor(c.actor))) return false;
    return true;
  }
  function activePage(mapId, exit) {
    if (mapId === $gameMap.mapId()) {
      const ev = $gameMap.event(exit.e);
      if (!ev || ev._erased || ev._pageIndex < 0) return null;
      return exit.p[ev._pageIndex] || null;
    }
    for (let i = exit.p.length - 1; i >= 0; i--) {
      if (conditionsMet(exit.p[i].c, mapId, exit.e)) return exit.p[i];
    }
    return null;
  }
  // [{x, y, to: [[map, x, y], ...]}] usable now in a map. One that stays in the map (a room
  // reached through a door, Map070) costs a lot: only when walking cannot get there, so a
  // scene that moves the player (going to bed) is not taken as a shortcut
  function usableExits(mapId) {
    const out = [];
    for (const exit of ($bgpGuide.exits[mapId] || [])) {
      const page = activePage(mapId, exit);
      if (!page || !page.k) continue;
      const away = page.to.filter(t => t[0] !== mapId);
      const to = away.length ? away : page.to;
      const room = away.length ? 0 : ROOM;
      if (to.length) out.push({ x: exit.x, y: exit.y, e: exit.e, to, cost: HOP + room + (page.v ? BOAT : 0), w: !!page.w, v: !!page.v });
    }
    return out;
  }

  //---------------------------------------------------------------------------
  // Walking on the current map: which tiles can be crossed in which direction
  //---------------------------------------------------------------------------
  const DIRS = [[2, 0, 1], [4, -1, 0], [6, 1, 0], [8, 0, -1]];
  const BIT = { 2: 1, 4: 2, 6: 4, 8: 8 };
  let passMap = null;
  function passTable() {
    const id = $gameMap.mapId();
    if (passMap && passMap.id === id) return passMap;
    const w = $dataMap.width, h = $dataMap.height;
    const mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let m = 0;
        for (const [d] of DIRS) if ($gameMap.isPassable(x, y, d)) m |= BIT[d];
        mask[y * w + x] = m;
      }
    }
    // tiles that move to and fro (platforms): every place on their way counts (the player waits)
    const flags = $gameMap.tilesetFlags();
    for (const ev of $gameMap.events()) {
      const page = ev.page();
      if (!page || page.priorityType !== 0 || !(page.image.tileId > 0) || page.moveType !== 3) continue;
      const f = flags[page.image.tileId] || 0;
      if (f & 0x10) continue;
      let m = 0;
      for (const [d] of DIRS) if (!(f & BIT[d])) m |= BIT[d];
      let x = ev.event().x, y = ev.event().y;
      if (x >= 0 && y >= 0 && x < w && y < h) mask[y * w + x] = m;
      for (const c of page.moveRoute.list) {
        const d = { 1: [0, 1], 2: [-1, 0], 3: [1, 0], 4: [0, -1] }[c.code];
        if (!d) continue;
        x += d[0]; y += d[1];
        if (x >= 0 && y >= 0 && x < w && y < h) mask[y * w + x] = m;
      }
    }
    passMap = { id, w, h, mask };
    return passMap;
  }
  const REVERSE = { 2: 8, 4: 6, 6: 4, 8: 2 };
  // Stairs that make the player jump (a step on them, below the player): where the player lands
  // (the jump and the steps after it), or null. Same rule as scripts/guide/build.mjs.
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

  // Breadth-first walk from the player. Goals (doors, people) can stand on tiles that
  // cannot be walked: they count as reached from the tile next to them.
  function walkFrom(px, py, goals) {
    const t = passTable();
    const { w, h, mask } = t;
    const blocked = new Uint8Array(w * h);
    const round = (x, y) => [$gameMap.roundX(x), $gameMap.roundY(y)];
    // things that stand in the way: people, and objects that do not open or lead anywhere
    // (gates and doors that open when touched are not obstacles; a rock or a guard that only
    // says "you can't pass" is)
    for (const ev of $gameMap.events()) {
      const page = ev.page();
      if (!page || !ev.isNormalPriority() || ev.isThrough() || ev._moveType !== 0) continue;
      const name = ev.characterName();
      const person = name && !name.startsWith("!");
      if (person || !opens(page.list)) {
        if (ev.x >= 0 && ev.y >= 0 && ev.x < w && ev.y < h) blocked[ev.y * w + ev.x] = 1;
      }
    }
    // someone behind a counter (a shop) is reached by standing in front of the counter
    const more = [];
    // (not a place stepped on, below the player: the table in Emmaus is walked around)
    goals.forEach((g, i) => {
      if (!$gameMap.eventsXy(g.x, g.y).some(e => e.page() && e.isNormalPriority())) return;
      for (const [, dx, dy] of DIRS) {
        const [cx, cy] = round(g.x + dx, g.y + dy);
        if ($gameMap.isValid(cx, cy) && $gameMap.isCounter(cx, cy)) more.push({ x: cx, y: cy, i });
      }
    });
    const jumps = new Map();
    for (const ev of $gameMap.events()) {
      const to = jumpTo(ev.x, ev.y, ev.page());
      if (to && ev.x >= 0 && ev.y >= 0 && ev.x < w && ev.y < h && to[0] >= 0 && to[1] >= 0 && to[0] < w && to[1] < h)
        jumps.set(ev.y * w + ev.x, to[1] * w + to[0]);
    }
    const r = bfs(w, h, mask, blocked, px, py, goals.concat(more), round, jumps);
    more.forEach((m, j) => {
      const d = r.goalDist[goals.length + j];
      if (d >= 0 && (r.goalDist[m.i] < 0 || d + 1 < r.goalDist[m.i])) {
        r.goalDist[m.i] = d + 1;
        r.goalFrom[m.i] = r.goalFrom[goals.length + j];
      }
    });
    return r;
  }

  // a page that opens or leads somewhere: a transfer, a switch, or the event moving itself.
  // Not when it first asks for a thing (crops need a sickle): walk around those.
  function opens(list) {
    if (list.some(c => c.code === 111 && [8, 9, 10].includes(c.parameters[0]))) return false;
    return list.some(c => c.code === 201 || c.code === 121 || c.code === 123 ||
      (c.code === 205 && c.parameters[0] === 0));
  }

  function bfs(w, h, mask, blocked, px, py, goals, round, jumps) {
    const goalAt = new Map();
    goals.forEach((g, i) => {
      if (g.x < 0 || g.y < 0 || g.x >= w || g.y >= h) return;
      const k = g.y * w + g.x;
      if (!goalAt.has(k)) goalAt.set(k, []);
      goalAt.get(k).push(i);
      blocked[k] = 0;
    });
    const dist = new Int32Array(w * h).fill(-1);
    const from = new Int32Array(w * h).fill(-1);
    const goalDist = goals.map(() => -1);
    const goalFrom = goals.map(() => -1);
    const reach = (k, d, f) => (goalAt.get(k) || []).forEach(i => {
      if (goalDist[i] < 0) { goalDist[i] = d; goalFrom[i] = f; }
    });
    if (px < 0 || py < 0 || px >= w || py >= h) return { dist, from, goalDist, goalFrom, w };
    const start = py * w + px;
    dist[start] = 0;
    reach(start, 0, -1);
    const queue = [start];
    for (let qi = 0; qi < queue.length; qi++) {
      const a = queue[qi];
      const ax = a % w, ay = (a - ax) / w;
      for (const [d, dx, dy] of DIRS) {
        if (!(mask[a] & BIT[d])) continue;
        const [bx, by] = round(ax + dx, ay + dy);
        if (bx < 0 || by < 0 || bx >= w || by >= h) continue;
        const b = by * w + bx;
        if (dist[b] >= 0) continue;
        // a door or road out is the end of a walk: stepping on it takes you away
        if (goalAt.has(b)) { reach(b, dist[a] + 1, a); continue; }
        if (!(mask[b] & BIT[REVERSE[d]]) || blocked[b]) continue;
        dist[b] = dist[a] + 1;
        from[b] = a;
        // stairs: the step takes the player to where they land
        const j = jumps && jumps.get(b);
        if (j != null) {
          if (dist[j] >= 0) continue;
          dist[j] = dist[b] + 1;
          from[j] = b;
          if (goalAt.has(j)) { reach(j, dist[j], b); continue; }
          queue.push(j);
          continue;
        }
        queue.push(b);
      }
    }
    return { dist, from, goalDist, goalFrom, w };
  }

  // Walking on another map (from Guide.json): the tiles and who stands in the way now.
  const walkMasks = new Map();
  // a tile that can be walked out of (the walk data of that map)
  function onFoot(mapId, x, y) {
    const wk = $bgpGuide.walk && $bgpGuide.walk[mapId];
    const mask = maskOf(mapId);
    return !!(wk && mask && x >= 0 && y >= 0 && x < wk.w && y < wk.h && mask[y * wk.w + x]);
  }
  function maskOf(mapId) {
    if (walkMasks.has(mapId)) return walkMasks.get(mapId);
    const wk = $bgpGuide.walk && $bgpGuide.walk[mapId];
    let mask = null;
    if (wk) {
      mask = new Uint8Array(wk.w * wk.h);
      let i = 0;
      for (const [, v, n] of wk.r.matchAll(/([A-P])(\d*)/g)) {
        const val = v.charCodeAt(0) - 65, len = n ? Number(n) : 1;
        mask.fill(val, i, i + len);
        i += len;
      }
    }
    walkMasks.set(mapId, mask);
    return mask;
  }
  // (results kept until a switch, self switch or variable changes)
  let stateVersion = 0, walkCacheVersion = -1;
  const walkCache = new Map();
  for (const cls of [Game_Switches, Game_SelfSwitches, Game_Variables]) {
    const _onChange = cls.prototype.onChange;
    cls.prototype.onChange = function() {
      stateVersion++;
      _onChange.call(this);
    };
  }
  function walkOther(mapId, sx, sy, goals) {
    const wk = $bgpGuide.walk && $bgpGuide.walk[mapId];
    const mask = maskOf(mapId);
    if (!wk || !mask || sx < 0 || sy < 0 || sx >= wk.w || sy >= wk.h) return null;
    if (walkCacheVersion !== stateVersion) { walkCache.clear(); walkCacheVersion = stateVersion; }
    const key = `${mapId},${sx},${sy},${goals.map(g => g.x + ":" + g.y).join(";")}`;
    if (walkCache.has(key)) return walkCache.get(key);
    const { w, h } = wk;
    const blocked = new Uint8Array(w * h);
    for (const bl of wk.b) {
      let page = null;
      for (let i = bl.p.length - 1; i >= 0; i--) {
        if (conditionsMet(bl.p[i].c, mapId, bl.e)) { page = bl.p[i]; break; }
      }
      if (page && page.b && bl.x < w && bl.y < h) blocked[bl.y * w + bl.x] = 1;
    }
    const goalsIn = goals.map(g => ({ x: g.x, y: g.y }));
    // tiles shown by events (a repaired bridge) as they are now
    let m = mask;
    for (const te of wk.t || []) {
      let page = null;
      for (let i = te.p.length - 1; i >= 0; i--) {
        if (conditionsMet(te.p[i].c, mapId, te.e)) { page = te.p[i]; break; }
      }
      if (page && page.m != null) {
        if (m === mask) m = mask.slice();
        m[te.y * w + te.x] = page.m;
      }
    }
    const jumps = new Map();
    for (const je of wk.j || []) {
      for (let i = je.p.length - 1; i >= 0; i--) {
        if (conditionsMet(je.p[i].c, mapId, je.e)) {
          const to = je.p[i].to;
          if (to && to[0] >= 0 && to[1] >= 0 && to[0] < w && to[1] < h) jumps.set(je.y * w + je.x, to[1] * w + to[0]);
          break;
        }
      }
    }
    const r = bfs(w, h, m, blocked, sx, sy, goalsIn, (x, y) => [x, y], jumps);
    // nowhere to walk from the arrival tile (a quirk of the map): no walking knowledge
    const result = r.goalDist.some(d => d >= 0) || (m[sy * w + sx] & 15) ? r.goalDist : null;
    walkCache.set(key, result);
    return result;
  }

  //---------------------------------------------------------------------------
  // The way: fewest steps through the maps (doors as they are now)
  //---------------------------------------------------------------------------
  const HOP = 6; // a door costs a little more than a step, so the arrow prefers fewer maps
  const BOAT = 60; // out onto the lake by ship: only when walking is much longer
  const ROOM = 200; // a door to another part of the same map (see usableExits)
  const FAR = 400; // a goal the walk could not reach (passability quirks): still possible
  const manhattan = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);

  // where the player came from on the last transfer, and the tile they arrived on
  const _performTransfer = Game_Player.prototype.performTransfer;
  Game_Player.prototype.performTransfer = function() {
    const from = $gameMap.mapId(), moving = this.isTransferring();
    _performTransfer.call(this);
    if (moving) this._bgpArrived = { from, map: $gameMap.mapId(), x: this.x, y: this.y };
  };

  // where the player got into the small boat (to lead them back there to land)
  const _getOnVehicle = Game_Player.prototype.getOnVehicle;
  Game_Player.prototype.getOnVehicle = function() {
    const at = { map: $gameMap.mapId(), x: this.x, y: this.y };
    const r = _getOnVehicle.call(this);
    if (this.isInBoat()) this._bgpBoarded = at;
    return r;
  };

  // In the small boat with the objective on land: back to where the boat was boarded, over the water
  // (the ship lands by its landings; the boat is only taken out to something on the water)
  function landWay(b) {
    const w = $gameMap.width(), h = $gameMap.height();
    const px = $gamePlayer.x, py = $gamePlayer.y;
    const from = new Int32Array(w * h).fill(-2);
    const q = [py * w + px];
    from[q[0]] = -1;
    let end = -1;
    for (let i = 0; i < q.length && end < 0; i++) {
      const k = q[i], x = k % w, y = Math.floor(k / w);
      if (manhattan(x, y, b.x, b.y) === 1) { end = k; break; }
      for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        const nx = $gameMap.roundX(x + dx), ny = $gameMap.roundY(y + dy);
        if (!$gameMap.isValid(nx, ny) || !$gameMap.isBoatPassable(nx, ny)) continue;
        const nk = ny * w + nx;
        if (from[nk] !== -2) continue;
        from[nk] = k;
        q.push(nk);
      }
    }
    const tiles = [];
    for (let k = end; k >= 0; k = from[k]) tiles.unshift({ x: k % w, y: Math.floor(k / w) });
    if (!tiles.length) tiles.push({ x: px, y: py });
    tiles.push({ x: b.x, y: b.y });
    return { goal: { x: b.x, y: b.y }, tiles, event: 0, isTarget: false, land: true };
  }

  function findWay(step) {
    const here = $gameMap.mapId();
    const px = $gamePlayer.x, py = $gamePlayer.y;
    // (water: the objective is on the lake, reached by boat)
    const target = { map: step.map, x: step.x, y: step.y, e: step.ev, water: !!step.water };
    if (step.evs && here === target.map) {
      // the nearest of them that is still there, on foot (some are only reached after chopping another)
      const evs = freeEvents(step).map(id => $gameMap.event(id)).filter(Boolean);
      const d = walkFrom(px, py, evs.map(ev => ({ x: ev.x, y: ev.y }))).goalDist;
      let bestD = Infinity;
      evs.forEach((ev, i) => {
        const c = d[i] >= 0 ? d[i] : FAR + manhattan(px, py, ev.x, ev.y);
        if (c < bestD) { bestD = c; target.e = ev.eventId(); }
      });
    }
    if (target.e && here === target.map) {
      const ev = $gameMap.event(target.e);
      if (ev) { target.x = ev.x; target.y = ev.y; }
    }
    if (here === target.map && target.x == null) return null; // already there
    const boarded = $gamePlayer.isInBoat() && $gamePlayer._bgpBoarded;
    if (boarded && boarded.map === here && !(here === target.map && target.water)) return landWay(boarded);

    // goals on this map: its usable exits, and the objective if it is here
    const exitsHere = usableExits(here);
    const goals = exitsHere.map(x => ({ x: x.x, y: x.y }));
    if (here === target.map) goals.push({ x: target.x, y: target.y });
    // the ship waiting at the shore of this map: walk to it, get on, and sail to a landing
    // (or the small boat, Capernaum's Map043: only out to the objective on the water, not to landings)
    const inShip = $gamePlayer.isInShip();
    const sailing = inShip || $gamePlayer.isInBoat();
    const ship = [$gameMap.ship(), $gameMap.boat()].find(v => v && v._mapId === here);
    const isShip = !!ship && ship === $gameMap.ship();
    const shipAt = !sailing && ship ? goals.length : -1;
    if (shipAt >= 0) goals.push({ x: ship.x, y: ship.y });
    const walk = walkFrom(px, py, goals);
    // on the ship: only the landings on the water can be reached (straight across the lake)
    // (a door under the player's feet, as after arriving through it, takes a step off and back)
    const targetAt = here === target.map ? exitsHere.length : -1;
    const afloatGoal = i => (inShip && exitsHere[i] && exitsHere[i].w) || (i === targetAt && target.water);
    const costHere = i => (sailing ? (afloatGoal(i) ? 0 : FAR) + manhattan(px, py, goals[i].x, goals[i].y)
      : walk.goalDist[i] >= 0 ? Math.max(walk.goalDist[i], 2) : FAR + manhattan(px, py, goals[i].x, goals[i].y));

    // Dijkstra over (map, x, y) arrival points; "first" remembers the goal on this map
    const best = new Map();
    const open = [];
    const push = (cost, map, x, y, first, from, v) => {
      const key = `${map},${x},${y}`;
      if (best.has(key) && best.get(key) <= cost) return;
      best.set(key, cost);
      open.push({ cost, map, x, y, first, from, v });
    };
    let done = null;
    if (targetAt >= 0) done = { cost: costHere(targetAt), first: targetAt };
    // the door the player has just arrived on and not stepped off yet, when it only leads back where
    // they came from: a way on only if there is no other (Capernaum's boat to the lake and back)
    const back = i => {
      const ex = exitsHere[i], a = $gamePlayer._bgpArrived;
      return a && a.map === here && a.x === px && a.y === py && ex.x === px && ex.y === py &&
        ex.to.every(t => t[0] === a.from) ? FAR : 0;
    };
    exitsHere.forEach((ex, i) => ex.to.forEach(t => push(costHere(i) + ex.cost + back(i), t[0], t[1], t[2], i, here, ex.v)));
    if (shipAt >= 0 && walk.goalDist[shipAt] >= 0) {
      const toShip = Math.max(walk.goalDist[shipAt], 2) + BOAT;
      if (isShip) exitsHere.forEach(ex => {
        if (ex.w) ex.to.forEach(t => push(toShip + manhattan(ship.x, ship.y, ex.x, ex.y) + ex.cost, t[0], t[1], t[2], shipAt, here, ex.v));
      });
      if (targetAt >= 0 && target.water) {
        const c = toShip + manhattan(ship.x, ship.y, target.x, target.y);
        if (c < done.cost) done = { cost: c, first: shipAt };
      }
    }
    let guard = 0;
    while (open.length && guard++ < 5000) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (open[i].cost < open[bi].cost) bi = i;
      const n = open.splice(bi, 1)[0];
      if (done && n.cost >= done.cost) break;
      if (best.get(`${n.map},${n.x},${n.y}`) < n.cost) continue;
      const isTargetMap = n.map === target.map;
      const all = usableExits(n.map);
      // arriving on a landing on the water: on the ship, only the other landings can be reached
      // (not on a pier, where the ship is boarded: the port of Tiberias, Map079)
      // (or put on the ship out on the water by the door itself: Genesaret's boat, Map055)
      const afloat = (n.v || all.some(ex => ex.w && ex.x === n.x && ex.y === n.y)) && !onFoot(n.map, n.x, n.y);
      // a door you arrive on that only leads back where you came from is a bounce, not a way on
      // (on the objective's map too: the objective may be on a part reached through other maps)
      const exs = all.filter(ex =>
        !(ex.x === n.x && ex.y === n.y && ex.to.every(t => t[0] === n.from)));
      const gs = exs.map(ex => ({ x: ex.x, y: ex.y }));
      if (isTargetMap && target.x != null) gs.push({ x: target.x, y: target.y });
      const d = gs.length ? walkOther(n.map, n.x, n.y, gs) : null;
      // walked steps; a place the walk cannot reach costs a lot (it may still be possible)
      const cost = i => (afloat ? ((exs[i] && exs[i].w) || (isTargetMap && i === exs.length && target.water) ? 0 : FAR) + manhattan(n.x, n.y, gs[i].x, gs[i].y)
        : !d ? manhattan(n.x, n.y, gs[i].x, gs[i].y)
        : d[i] >= 0 ? d[i] : FAR + manhattan(n.x, n.y, gs[i].x, gs[i].y));
      if (isTargetMap) {
        const c = n.cost + (target.x == null ? 0 : cost(gs.length - 1));
        if (!done || c < done.cost) done = { cost: c, first: n.first };
        if (target.x == null) continue;
      }
      exs.forEach((ex, i) => {
        const c = cost(i);
        for (const t of ex.to) push(n.cost + c + ex.cost, t[0], t[1], t[2], n.first, n.map, ex.v);
      });
    }
    if (!done) return null;
    const g = done.first;
    // the tiles from the player to that goal
    const path = [];
    if (walk.goalDist[g] >= 0) {
      let k = walk.goalFrom[g];
      while (k >= 0) { path.push(k); k = walk.from[k]; }
      path.reverse();
    }
    const tiles = path.map(k => ({ x: k % walk.w, y: Math.floor(k / walk.w) }));
    tiles.push({ x: goals[g].x, y: goals[g].y });
    const isTarget = g === targetAt;
    const event = isTarget ? target.e : exitsHere[g] && exitsHere[g].e;
    return { goal: goals[g], tiles, event, isTarget, ship: g === shipAt };
  }

  //---------------------------------------------------------------------------
  // The arrow
  //---------------------------------------------------------------------------
  function arrowBitmap() {
    const s = 56;
    const b = new Bitmap(s, s);
    const ctx = b.context;
    ctx.save();
    ctx.translate(s / 2, s / 2);
    // pointing right; rotated by the sprite
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-2, -18);
    ctx.lineTo(-2, -8);
    ctx.lineTo(-20, -8);
    ctx.lineTo(-20, 8);
    ctx.lineTo(-2, 8);
    ctx.lineTo(-2, 18);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(40, 24, 0, 0.9)";
    ctx.stroke();
    const grad = ctx.createLinearGradient(0, -18, 0, 18);
    grad.addColorStop(0, "#fff3a8");
    grad.addColorStop(1, "#ffb300");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();
    b._baseTexture.update();
    return b;
  }

  function Sprite_BgpGuide() { this.initialize(...arguments); }
  Sprite_BgpGuide.prototype = Object.create(Sprite.prototype);
  Sprite_BgpGuide.prototype.constructor = Sprite_BgpGuide;

  Sprite_BgpGuide.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this, arrowBitmap());
    this.anchor.set(0.5, 0.5);
    this.opacity = 0;
    this._way = null;
    this._tick = 0;
    this._lastKey = "";
    this._shown = false;
  };

  Sprite_BgpGuide.prototype.update = function() {
    Sprite.prototype.update.call(this);
    this._tick++;
    const show = ConfigManager.bgpGuide !== false && !!$bgpGuide && !$gameMap.isEventRunning() &&
      !$gameMessage.isBusy() && !$gamePlayer.isTransferring();
    if (show) this.refreshWay();
    const placed = show && this._way && this.place();
    const goal = placed ? 255 : 0;
    this.opacity += Math.sign(goal - this.opacity) * Math.min(Math.abs(goal - this.opacity), placed ? 24 : 48);
    this.visible = this.opacity > 0;
  };

  // The way is found again when the player moves to another tile, and every half second.
  Sprite_BgpGuide.prototype.refreshWay = function() {
    const key = `${$gameMap.mapId()},${$gamePlayer.x},${$gamePlayer.y}`;
    if (key === this._lastKey && this._tick % 30 !== 0) return;
    this._lastKey = key;
    const step = currentStep();
    try {
      this._way = step ? findWay(step) : null;
    } catch (e) {
      console.warn("BGP_Guide", e);
      this._way = null;
    }
    if (this._way) this._way.aim = aimIndex(this._way.tiles);
  };

  // The tile of the way the edge arrow points to: the farthest one the way reaches going roughly
  // straight (every tile up to it near the straight line: a couple of tiles, or a fifth of the
  // distance), so bends and zigzags through streets do not turn the arrow, and a way that goes
  // roughly straight points at the objective itself. A real detour (a bridge, a gate) is followed.
  const BEND = 2.5, BEND_PART = 0.2;
  function aimIndex(tiles) {
    if (tiles.length < 2) return tiles.length - 1;
    const x0 = tiles[0].x, y0 = tiles[0].y;
    const rel = tiles.map(t => ({ x: $gameMap.deltaX(t.x, x0), y: $gameMap.deltaY(t.y, y0) }));
    const off = (p, b) => { // distance from p to the segment from the player to b
      const l2 = b.x * b.x + b.y * b.y;
      const u = l2 ? Math.max(0, Math.min(1, (p.x * b.x + p.y * b.y) / l2)) : 0;
      return Math.hypot(p.x - b.x * u, p.y - b.y * u);
    };
    let k = 1;
    for (let j = 2; j < rel.length; j++) {
      let ok = true;
      const tol = Math.max(BEND, BEND_PART * Math.hypot(rel[j].x, rel[j].y));
      for (let i = 1; i < j && ok; i++) ok = off(rel[i], rel[j]) <= tol;
      if (!ok) break;
      k = j;
    }
    return k;
  }

  const tileScreen = (x, y) => {
    const tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
    return { x: ($gameMap.adjustX(x) + 0.5) * tw, y: ($gameMap.adjustY(y) + 0.5) * th };
  };

  // Moves the arrow toward where it should be (smoothly, so it does not jump).
  Sprite_BgpGuide.prototype.moveTo = function(x, y, rotation, scale) {
    if (this.opacity === 0) {
      this.x = x; this.y = y; this.rotation = rotation;
    } else {
      this.x += (x - this.x) * 0.3;
      this.y += (y - this.y) * 0.3;
      let d = rotation - this.rotation;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      this.rotation += d * 0.3;
    }
    this.scale.set(scale, scale);
    return true;
  };

  const TURN = Math.PI / 12; // the edge arrow keeps its direction until the way turns more than this
  const angleDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

  Sprite_BgpGuide.prototype.place = function() {
    const way = this._way;
    const W = Graphics.width, H = Graphics.height;
    const th = $gameMap.tileHeight();
    const m = 44; // distance from the edge of the screen
    const top = m + missionBottom(); // below the mission line
    const inside = p => p.x >= m && p.x <= W - m && p.y >= top && p.y <= H - m;
    const bob = Math.sin(this._tick / 9) * 6;
    // near: the door or the person is on screen -> float above it, pointing down
    let goal = tileScreen(way.goal.x, way.goal.y);
    const ev = way.event && $gameMap.event(way.event);
    if (ev) goal = { x: ev.screenX(), y: ev.screenY() - th / 2 };
    if (inside(goal)) { this._angle = null; return this.moveTo(goal.x, Math.max(30, goal.y - th / 2 - 30 - bob), Math.PI / 2, 1); }
    // far: on the edge of the screen, pointing along the way (around walls, not through them)
    const from = { x: $gamePlayer.screenX(), y: $gamePlayer.screenY() - th / 2 };
    const t0 = way.tiles[way.aim != null ? way.aim : way.tiles.length - 1];
    const aim = t0 ? tileScreen(t0.x, t0.y) : goal;
    if (aim.x === from.x && aim.y === from.y) return false;
    // calm: small changes keep the direction; a real turn is followed slowly
    const want = Math.atan2(aim.y - from.y, aim.x - from.x);
    if (this._angle == null || this.opacity === 0) this._angle = this._want = want;
    if (Math.abs(angleDiff(want, this._want)) > TURN) this._want = want;
    this._angle += angleDiff(this._want, this._angle) * 0.1;
    const dx = Math.cos(this._angle), dy = Math.sin(this._angle);
    // where the line from the player toward "aim" meets the border
    const tx = dx > 0 ? (W - m - from.x) / dx : dx < 0 ? (m - from.x) / dx : Infinity;
    const ty = dy > 0 ? (H - m - from.y) / dy : dy < 0 ? (top - from.y) / dy : Infinity;
    const t = Math.max(0, Math.min(tx, ty));
    const x = Math.max(m, Math.min(W - m, from.x + dx * t));
    const y = Math.max(top, Math.min(H - m, from.y + dy * t));
    return this.moveTo(x, y, this._angle, 1 + Math.sin(this._tick / 8) * 0.08);
  };

  //---------------------------------------------------------------------------
  // The mission line: the current objective in words, at the top of the screen
  //---------------------------------------------------------------------------
  const MISSION_H = 38, MISSION_TOP = 8;
  let missionSprite = null;
  const missionBottom = () => (missionSprite && missionSprite.visible ? MISSION_TOP + MISSION_H : 0);

  function missionText(step) {
    const all = ($bgpGuide && $bgpGuide.missions) || {};
    const code = window.BGP_Translate ? BGP_Translate.currentLanguage() : "en";
    const id = step.text || step.id; // (objectives that share a text)
    return (all[code] && all[code][id]) || (all.en && all.en[id]) || "";
  }

  function Sprite_BgpMission() { this.initialize(...arguments); }
  Sprite_BgpMission.prototype = Object.create(Sprite.prototype);
  Sprite_BgpMission.prototype.constructor = Sprite_BgpMission;

  Sprite_BgpMission.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this, new Bitmap(16, MISSION_H));
    this.anchor.set(0.5, 0);
    this.opacity = 0;
    this.visible = false;
    this._text = "";
    this._wanted = "";
    this._tick = 0;
  };

  Sprite_BgpMission.prototype.update = function() {
    Sprite.prototype.update.call(this);
    this._tick++;
    const show = ConfigManager.bgpMission !== false && !!$bgpGuide && !$gameMap.isEventRunning() &&
      !$gameMessage.isBusy() && !$gamePlayer.isTransferring();
    if (show && (this._tick % 15 === 1 || !this._wanted)) {
      const step = currentStep();
      this._wanted = step ? missionText(step) : "";
    }
    // a new mission: the old one fades out, then the new one comes in
    if (this._wanted !== this._text && this.opacity === 0) {
      this._text = this._wanted;
      this.redraw();
    }
    const goal = show && this._text && this._wanted === this._text ? 255 : 0;
    this.opacity += Math.sign(goal - this.opacity) * Math.min(Math.abs(goal - this.opacity), 20);
    this.x = Graphics.width / 2;
    this.y = MISSION_TOP - (255 - this.opacity) / 255 * 12;
    this.visible = this.opacity > 0;
  };

  Sprite_BgpMission.prototype.redraw = function() {
    const size = 21, pad = 16, mark = 18;
    const b = this.bitmap;
    b.fontFace = $gameSystem.mainFontFace();
    b.fontSize = size;
    b.fontBold = false;
    const tw = Math.ceil(b.measureTextWidth(this._text));
    const w = Math.min(Graphics.width - 120, tw + pad * 2 + mark + 8);
    b.resize(w, MISSION_H);
    this.setFrame(0, 0, w, MISSION_H);
    b.clear();
    const ctx = b.context, r = MISSION_H / 2;
    ctx.save();
    ctx.fillStyle = "rgba(10, 8, 20, 0.62)";
    ctx.beginPath();
    ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.arc(w - r, r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(r, MISSION_H); ctx.arc(r, r, r, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 214, 102, 0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // a small gold diamond, like the arrow's colour
    const rtl = window.BGP_Translate && BGP_Translate.currentLanguage() === "ar"; // diamond on the right
    const cx = rtl ? w - (pad + mark / 2 - 2) : pad + mark / 2 - 2, cy = r;
    ctx.fillStyle = "#ffd666";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx, cy + 7); ctx.lineTo(cx - 6, cy);
    ctx.fill();
    ctx.restore();
    b.baseTexture.update();
    b.textColor = "#ffffff";
    b.outlineColor = "rgba(0, 0, 0, 0.6)";
    b.outlineWidth = 3;
    const x = pad + mark + 2;
    if (rtl) b.drawText("\u202B" + this._text, pad - 4, 0, w - x - pad + 4, MISSION_H, "right"); // (full stop on the left)
    else b.drawText(this._text, x, 0, w - x - pad + 4, MISSION_H, "left");
  };

  const _Scene_Map_createWindowLayer = Scene_Map.prototype.createWindowLayer;
  Scene_Map.prototype.createWindowLayer = function() {
    // under the windows (messages, menus), above the map
    missionSprite = new Sprite_BgpMission();
    this.addChild(missionSprite);
    _Scene_Map_createWindowLayer.call(this);
  };

  const _Spriteset_Map_createUpperLayer = Spriteset_Map.prototype.createUpperLayer;
  Spriteset_Map.prototype.createUpperLayer = function() {
    _Spriteset_Map_createUpperLayer.call(this);
    this._bgpGuide = new Sprite_BgpGuide();
    this.addChild(this._bgpGuide);
  };

  window.BGP_Guide = { currentStep, missionText, findWay, usableExits, walkOther, walkFrom };
})();
