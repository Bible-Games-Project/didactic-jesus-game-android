//=============================================================================
// BGP_Touch.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Touch controls on phones and touch screens: a joystick and an action button.
 * @author Bible Games Project
 *
 * @help
 * Needs BGP_Frontend (above it in the plugin list) for the settings row.
 *
 * On phones and tablets (and on any screen as soon as it is touched) the map shows a
 * joystick at the bottom left to walk and an action button at the bottom right to
 * talk, open and look (the same as Enter / Space). A thumb put down beside the joystick
 * brings it there. Walking into a wall at a slant slides along it (the game walks in
 * eight directions and a slanting step stops at any corner). Both hide while a scene or a
 * message is under way, when the player cannot walk anyway; messages and choices are
 * still answered by tapping them. Tapping elsewhere on the map still walks there.
 * Settings → "Touch controls" turns them off (the row only shows on touch screens).
 */

(() => {
  "use strict";

  //---------------------------------------------------------------------------
  // Texts
  //---------------------------------------------------------------------------
  const LABEL = {
    en: "Touch controls", es: "Controles táctiles", ca: "Controls tàctils", fr: "Commandes tactiles",
    de: "Touch-Steuerung", it: "Controlli touch", "pt-BR": "Controles de toque", pl: "Sterowanie dotykowe",
    ru: "Сенсорное управление", ja: "タッチ操作", ko: "터치 조작", tr: "Dokunmatik kontroller",
    ar: "أزرار اللمس", "zh-Hans": "触屏操作",
  };
  const current = () => (window.BGP_Translate ? BGP_Translate.currentLanguage() : "en");

  //---------------------------------------------------------------------------
  // When they show
  //---------------------------------------------------------------------------
  const touchCapable = () => Utils.isMobileDevice() || navigator.maxTouchPoints > 0 || "ontouchstart" in window;
  let touchSeen = Utils.isMobileDevice();
  window.addEventListener("touchstart", () => { touchSeen = true; }, { capture: true, passive: true });

  ConfigManager.bgpTouch = true;
  const _ConfigManager_makeData = ConfigManager.makeData;
  ConfigManager.makeData = function() {
    const config = _ConfigManager_makeData.call(this);
    config.bgpTouch = this.bgpTouch;
    return config;
  };
  const _ConfigManager_applyData = ConfigManager.applyData;
  ConfigManager.applyData = function(config) {
    _ConfigManager_applyData.call(this, config);
    this.bgpTouch = config.bgpTouch !== false;
  };
  if (window.BGP_Frontend && BGP_Frontend.settingsExtras) {
    BGP_Frontend.settingsExtras.push({
      key: "touch", type: "toggle", visible: touchCapable,
      label: () => LABEL[current()] || LABEL.en,
      get: () => ConfigManager.bgpTouch !== false,
      set: v => { ConfigManager.bgpTouch = v; },
    });
  }

  const enabled = () => ConfigManager.bgpTouch !== false && touchSeen;
  const canWalk = () =>
    !$gameMap.isEventRunning() && !$gameMessage.isBusy() && !$gamePlayer.isTransferring() &&
    !SceneManager.isSceneChanging();

  //---------------------------------------------------------------------------
  // Layout (game pixels)
  //---------------------------------------------------------------------------
  const PAD_R = 96, KNOB_R = 42, BUTTON_R = 70, MARGIN = 44;
  // Phones with a notch or a home bar: the screen's unsafe edges (game px), read from CSS.
  let safeProbe = null;
  function safeEdges() {
    if (!safeProbe) {
      safeProbe = document.createElement("div");
      safeProbe.style.cssText =
        "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
        "padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);" +
        "padding-bottom:env(safe-area-inset-bottom,0px)";
      document.body.appendChild(safeProbe);
    }
    const cs = getComputedStyle(safeProbe), k = 1 / (Graphics._realScale || 1);
    return {
      left: (parseFloat(cs.paddingLeft) || 0) * k,
      right: (parseFloat(cs.paddingRight) || 0) * k,
      bottom: (parseFloat(cs.paddingBottom) || 0) * k,
    };
  }
  let safe = { left: 0, right: 0, bottom: 0 }, safeAt = -1;
  const edges = () => {
    if (Graphics.frameCount - safeAt > 60 || safeAt < 0) { safe = safeEdges(); safeAt = Graphics.frameCount; }
    return safe;
  };
  const padHome = () => ({
    x: Math.max(MARGIN, edges().left + 16) + PAD_R,
    y: Graphics.height - Math.max(MARGIN, edges().bottom + 16) - PAD_R,
  });
  let padAt = null; // where the thumb landed (the joystick's centre while it is held)
  // where it is drawn (kept on the screen; directions still count from where the thumb landed)
  const padCenter = () => (padAt ? clampPad(padAt) : padHome());
  const buttonCenter = () => ({
    x: Graphics.width - Math.max(MARGIN, edges().right + 16) - BUTTON_R - 10,
    y: Graphics.height - Math.max(MARGIN, edges().bottom + 16) - BUTTON_R - 10,
  });
  // Where a touch takes the joystick / the button (more than what is drawn: thumbs miss)
  const inPadZone = (x, y) => x < Graphics.width * 0.4 && y > Graphics.height * 0.4;
  const inButtonZone = (x, y) => {
    const c = buttonCenter();
    return Math.hypot(x - c.x, y - c.y) < BUTTON_R * 1.5;
  };

  //---------------------------------------------------------------------------
  // State and input
  //---------------------------------------------------------------------------
  const state = {
    shown: false, // the controls are on screen and take touches
    padId: null, padX: 0, padY: 0, // the joystick: finger and offset from the centre (game px)
    buttonId: null,
  };
  const stick = { x: 0, y: 0 }; // -1, 0, 1

  function updateStick() {
    const dx = state.padX, dy = state.padY;
    const dist = Math.hypot(dx, dy);
    if (state.padId == null || dist < PAD_R * 0.28) {
      stick.x = stick.y = 0;
      return;
    }
    // eight directions, 45 degrees each
    const sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
    const dirs = { 0: [1, 0], 1: [1, 1], 2: [0, 1], 3: [-1, 1], 4: [-1, 0], "-4": [-1, 0], "-3": [-1, -1], "-2": [0, -1], "-1": [1, -1] };
    [stick.x, stick.y] = dirs[sector];
  }

  const _Input_signX = Input._signX;
  Input._signX = function() { return _Input_signX.call(this) || (state.shown ? stick.x : 0); };
  const _Input_signY = Input._signY;
  Input._signY = function() { return _Input_signY.call(this) || (state.shown ? stick.y : 0); };

  // Walking with the joystick: the direction the thumb points to, or, when that way is
  // shut, the nearest one that is open (so a wall is slid along instead of stopping).
  // When nothing is open the player still turns that way (to talk to someone there).
  const _Game_Player_getInputDirection = Game_Player.prototype.getInputDirection;
  Game_Player.prototype.getInputDirection = function() {
    const keys = _Game_Player_getInputDirection.call(this);
    if (!state.shown || state.padId == null || (stick.x === 0 && stick.y === 0)) return keys;
    if (Input._signX() !== stick.x || Input._signY() !== stick.y) return keys; // a key is held too
    const dx = state.padX, dy = state.padY, ax = Math.abs(dx), ay = Math.abs(dy);
    const h = dx > 0 ? 6 : 4, v = dy > 0 ? 2 : 8;
    const main = ax >= ay ? h : v, side = ax >= ay ? v : h;
    const slant = Math.min(ax, ay) / Math.max(ax, ay); // 0 straight, 1 at 45 degrees
    const diagonal = { "4,8": 7, "6,8": 9, "4,2": 1, "6,2": 3 }[h + "," + v];
    const tries = slant > 0.41 ? [diagonal, main, side] : slant > 0.15 ? [main, side] : [main];
    const x = this.x, y = this.y;
    // (asked more than once per tile: what counts is the tile before this one)
    const now = { [h]: !this.canPass(x, y, h), [v]: !this.canPass(x, y, v), x, y };
    if (!lastBlocked || lastBlocked.now.x !== x || lastBlocked.now.y !== y) {
      lastBlocked = { was: lastBlocked && lastBlocked.now, now };
    }
    const was = lastBlocked.was;
    if (slant > 0.15) {
      if (slant > 0.41 && this.canPassDiagonally(x, y, h, v)) return diagonal;
      // Going slantwise along a wall: a door in it is walked into, not slid past
      for (const d of [side, main]) {
        if (touchDoorAt(this, x, y, d)) return d;
      }
      // ... and an opening in the wall we were sliding along is taken
      if (was) {
        for (const d of [side, main]) {
          if (was[d] && !now[d]) return d;
        }
      }
    }
    for (const d of tries) {
      if (d % 2 === 0 ? this.canPass(x, y, d) : this.canPassDiagonally(x, y, h, v)) return d;
    }
    return main;
  };

  let lastBlocked = null;
  // An event in front that starts when walked into (a door that can't be stepped on)
  function touchDoorAt(player, x, y, d) {
    if (player.canPass(x, y, d)) return false;
    const x2 = $gameMap.roundXWithDirection(x, d), y2 = $gameMap.roundYWithDirection(y, d);
    return $gameMap.eventsXy(x2, y2).some(e =>
      e.page() && !e._erased && (e._trigger === 1 || e._trigger === 2) && e.isNormalPriority() && !walkBlocked(e));
  }

  //---------------------------------------------------------------------------
  // Talking: walking into someone starts the talk the first time only
  //---------------------------------------------------------------------------
  // Most of the game's people start talking when walked into. With the joystick that made
  // the same talk start again and again (the thumb still pushing after it, or brushing past).
  // Once someone has talked, walking into them does nothing until they have something new to
  // say (another page of the event); the action button always talks, and pulses when a walk
  // into someone was let pass. Doors and invisible triggers are not changed.
  const talked = new Set();
  const talkKey = e => $gameMap.mapId() + ":" + e.eventId() + ":" + e._pageIndex;
  // (someone seen, standing where people stand, whose page shows text: not puzzles pushed by walking)
  const talks = new WeakMap();
  const isFigure = e => {
    if (!(e.characterName() || e.tileId()) || !e.isNormalPriority() || !e.page()) return false;
    const list = e.list();
    if (!talks.has(list)) talks.set(list, list.some(c => c.code === 101));
    return talks.get(list);
  };
  function walkBlocked(e) {
    return enabled() && isFigure(e) && talked.has(talkKey(e));
  }
  let hintAt = -999; // the frame a walk into someone was let pass (the button pulses)
  const _Game_Event_start = Game_Event.prototype.start;
  Game_Event.prototype.start = function() {
    _Game_Event_start.call(this);
    if (this._starting && isFigure(this)) talked.add(talkKey(this));
  };
  const _Game_Player_startMapEvent = Game_Player.prototype.startMapEvent;
  Game_Player.prototype.startMapEvent = function(x, y, triggers, normal) {
    if (triggers.includes(0) || !enabled()) return _Game_Player_startMapEvent.call(this, x, y, triggers, normal);
    if ($gameMap.isEventRunning()) return;
    for (const event of $gameMap.eventsXy(x, y)) {
      if (!event.isTriggerIn(triggers) || event.isNormalPriority() !== normal) continue;
      if (walkBlocked(event)) {
        if (Graphics.frameCount - hintAt > 60) hintAt = Graphics.frameCount;
      } else event.start();
    }
  };

  // Something the action button can start: an event with commands that do something
  // (not only comments), started by the button or by touch, standing where people stand.
  const doesSomething = new WeakMap();
  function startable(e) {
    if (!e.page() || e._erased || !e.isTriggerIn([0, 1, 2]) || !e.isNormalPriority()) return false;
    const list = e.list();
    if (!doesSomething.has(list)) doesSomething.set(list, list.some(c => c.code !== 0 && c.code !== 108 && c.code !== 408));
    return doesSomething.get(list);
  }
  const startableAt = (x, y) => $gameMap.eventsXy(x, y).some(startable);
  // someone behind a counter next to the player, that way (a shop, an inn)
  function acrossCounter(x, y, d) {
    const cx = $gameMap.roundXWithDirection(x, d), cy = $gameMap.roundYWithDirection(y, d);
    return $gameMap.isCounter(cx, cy) && startableAt($gameMap.roundXWithDirection(cx, d), $gameMap.roundYWithDirection(cy, d));
  }
  // Is there anything the button would start now? (in front, across a counter, beside, behind,
  // on a corner, or under the player)
  function somethingToDo(player) {
    if (player.isInVehicle()) return true;
    const x = player.x, y = player.y;
    for (const d of [2, 4, 6, 8]) if (acrossCounter(x, y, d)) return true;
    if ($gameMap.eventsXy(x, y).some(e => e.page() && !e._erased && e.isTriggerIn([0]) && !e.isNormalPriority() &&
        e.list().length > 1)) return true;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dy) && startableAt($gameMap.roundX(x + dx), $gameMap.roundY(y + dy))) return true;
      }
    }
    return false;
  }

  // The action button forgives: nothing in front, but something beside the player? Turn to it.
  const _Game_Player_triggerButtonAction = Game_Player.prototype.triggerButtonAction;
  Game_Player.prototype.triggerButtonAction = function() {
    if (_Game_Player_triggerButtonAction.call(this)) return true;
    if (state.buttonId == null || !Input.isTriggered("ok") || $gameMap.isEventRunning()) return false;
    const front = this.direction();
    const order = [];
    if (stick.x) order.push(stick.x > 0 ? 6 : 4);
    if (stick.y) order.push(stick.y > 0 ? 2 : 8);
    order.push(...[2, 4, 6, 8].filter(d => d !== 10 - front), 10 - front);
    for (const d of order) {
      if (d === front || this.isInVehicle()) continue;
      const x2 = $gameMap.roundXWithDirection(this.x, d), y2 = $gameMap.roundYWithDirection(this.y, d);
      if (!startableAt(x2, y2) && !acrossCounter(this.x, this.y, d)) continue;
      this.setDirection(d);
      this.checkEventTriggerThere([0, 1, 2]);
      if ($gameMap.setupStartingEvent()) return true;
      this.setDirection(front);
    }
    // ... or on a corner: turn to its side and start it
    const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]]
      .sort((a, b) => (b[0] === stick.x) + (b[1] === stick.y) - (a[0] === stick.x) - (a[1] === stick.y));
    for (const [dx, dy] of corners) {
      if (this.isInVehicle()) break;
      const e = $gameMap.eventsXy($gameMap.roundX(this.x + dx), $gameMap.roundY(this.y + dy)).find(startable);
      if (!e) continue;
      this.setDirection(dx > 0 ? 6 : 4);
      e.start();
      if ($gameMap.setupStartingEvent()) return true;
      this.setDirection(front);
    }
    return false;
  };

  function setButton(down) {
    Input._currentState.ok = down;
  }
  function releaseAll() {
    padAt = null;
    lastBlocked = null;
    state.padId = null;
    state.padX = state.padY = 0;
    updateStick();
    if (state.buttonId != null) setButton(false);
    state.buttonId = null;
  }

  const toGame = t => ({ x: Graphics.pageToCanvasX(t.pageX), y: Graphics.pageToCanvasY(t.pageY) });

  // Our touches are kept from the engine (which would walk to where the finger is).
  function onTouchStart(event) {
    if (!state.shown) return;
    let all = true;
    for (const t of event.changedTouches) {
      const p = toGame(t);
      if (state.buttonId == null && inButtonZone(p.x, p.y)) {
        state.buttonId = t.identifier;
        setButton(true);
      } else if (state.padId == null && inPadZone(p.x, p.y)) {
        state.padId = t.identifier;
        // the joystick comes to where the thumb lands, so it walks only where the thumb is
        // then dragged (landing on one side of it does not walk that way)
        padAt = { x: p.x, y: p.y };
        movePad(p);
      } else {
        all = false;
      }
    }
    if (all) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  function clampPad(p) { return {
    x: Math.max(PAD_R + 8, Math.min(Graphics.width - PAD_R - 8, p.x)),
    y: Math.max(PAD_R + 8, Math.min(Graphics.height - PAD_R - 8, p.y)),
  }; }
  function movePad(p) {
    let c = padAt || padHome();
    let dx = p.x - c.x, dy = p.y - c.y;
    const d = Math.hypot(dx, dy);
    if (d > PAD_R) {
      // dragged past its edge: the joystick follows the thumb (turning back is then quick)
      if (padAt) {
        padAt = { x: p.x - (dx * PAD_R) / d, y: p.y - (dy * PAD_R) / d };
        c = padAt;
        dx = p.x - c.x;
        dy = p.y - c.y;
      }
      const d2 = Math.hypot(dx, dy);
      if (d2 > PAD_R) {
        dx *= PAD_R / d2;
        dy *= PAD_R / d2;
      }
    }
    state.padX = dx;
    state.padY = dy;
    updateStick();
  }
  function onTouchMove(event) {
    let all = true;
    for (const t of event.changedTouches) {
      if (t.identifier === state.padId) movePad(toGame(t));
      else if (t.identifier !== state.buttonId) all = false;
    }
    if (all && (state.padId != null || state.buttonId != null)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  function onTouchEnd(event) {
    let all = true, mine = false;
    for (const t of event.changedTouches) {
      if (t.identifier === state.padId) {
        padAt = null;
        state.padId = null;
        state.padX = state.padY = 0;
        updateStick();
        mine = true;
      } else if (t.identifier === state.buttonId) {
        state.buttonId = null;
        setButton(false);
        mine = true;
      } else {
        all = false;
      }
    }
    if (all && mine) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  // A second finger on the map while the joystick is held is a tap, not "two fingers =
  // open the menu"; and the engine never sees our fingers.
  const ours = t => t.identifier === state.padId || t.identifier === state.buttonId;
  const _TouchInput_onTouchStart = TouchInput._onTouchStart;
  TouchInput._onTouchStart = function(event) {
    if (state.padId == null && state.buttonId == null) return _TouchInput_onTouchStart.call(this, event);
    const changed = Array.from(event.changedTouches).filter(t => !ours(t));
    if (!changed.length) return;
    _TouchInput_onTouchStart.call(this, {
      changedTouches: changed,
      touches: Array.from(event.touches).filter(t => !ours(t)),
      preventDefault: () => event.preventDefault(),
    });
  };

  const opts = { capture: true, passive: false };
  window.addEventListener("touchstart", onTouchStart, opts);
  window.addEventListener("touchmove", onTouchMove, opts);
  window.addEventListener("touchend", onTouchEnd, opts);
  window.addEventListener("touchcancel", onTouchEnd, opts);
  window.addEventListener("blur", releaseAll);

  //---------------------------------------------------------------------------
  // Drawing: dark glass with a gold ring, as the game's other buttons
  //---------------------------------------------------------------------------
  const GOLD = "#d9b44a", CREAM = "#f3e6c8";

  function circleBitmap(r, draw) {
    const size = r * 2 + 12;
    const b = new Bitmap(size, size);
    const c = b.context;
    c.save();
    draw(c, size / 2, r);
    c.restore();
    b._baseTexture.update();
    return b;
  }

  function padBitmap() {
    return circleBitmap(PAD_R, (c, m, r) => {
      c.beginPath();
      c.arc(m, m, r, 0, Math.PI * 2);
      c.fillStyle = "rgba(20, 24, 32, 0.45)";
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = GOLD;
      c.stroke();
      // four small arrows
      c.fillStyle = "rgba(243, 230, 200, 0.85)";
      for (let k = 0; k < 4; k++) {
        c.save();
        c.translate(m, m);
        c.rotate((k * Math.PI) / 2);
        c.beginPath();
        c.moveTo(0, -r + 12);
        c.lineTo(11, -r + 26);
        c.lineTo(-11, -r + 26);
        c.closePath();
        c.fill();
        c.restore();
      }
    });
  }

  function knobBitmap() {
    return circleBitmap(KNOB_R, (c, m, r) => {
      const g = c.createRadialGradient(m - r * 0.3, m - r * 0.3, r * 0.1, m, m, r);
      g.addColorStop(0, "rgba(90, 96, 112, 0.95)");
      g.addColorStop(1, "rgba(28, 32, 42, 0.95)");
      c.beginPath();
      c.arc(m, m, r, 0, Math.PI * 2);
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = GOLD;
      c.stroke();
    });
  }

  // An open hand: talk, look, open, take
  function buttonBitmap() {
    return circleBitmap(BUTTON_R, (c, m, r) => {
      c.beginPath();
      c.arc(m, m, r, 0, Math.PI * 2);
      c.fillStyle = "rgba(20, 24, 32, 0.7)";
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = GOLD;
      c.stroke();
      const u = r / 70; // drawn for a 70 px button
      const round = (x, y, w, h, rr) => {
        c.beginPath();
        c.moveTo(x + rr, y);
        c.arcTo(x + w, y, x + w, y + h, rr);
        c.arcTo(x + w, y + h, x, y + h, rr);
        c.arcTo(x, y + h, x, y, rr);
        c.arcTo(x, y, x + w, y, rr);
        c.closePath();
        c.fill();
      };
      c.fillStyle = CREAM;
      c.save();
      c.translate(m + 6 * u, m + 2 * u);
      // four fingers, the middle ones longer
      const fw = 9.5 * u, gap = 1.6 * u;
      [[-2, 30], [-1, 36], [0, 34], [1, 27]].forEach(([k, len]) => {
        round(k * (fw + gap) - 2 * u, -4 * u - len * u, fw, len * u + 10 * u, fw / 2);
      });
      // palm
      round(-2 * (fw + gap) - 2 * u, -6 * u, 4 * (fw + gap) - gap, 28 * u, 10 * u);
      // thumb, from the lower left of the palm slanting up and out
      c.translate(-19 * u, 16 * u);
      c.rotate(-0.6);
      round(-5 * u, -27 * u, 10 * u, 29 * u, 5 * u);
      c.restore();
    });
  }

  // A gold ring that spreads out from the button when something is in reach (seen around the thumb)
  function rippleBitmap() {
    return circleBitmap(BUTTON_R + 8, (c, m, r) => {
      c.beginPath();
      c.arc(m, m, r - 4, 0, Math.PI * 2);
      c.lineWidth = 9;
      c.strokeStyle = GOLD;
      c.shadowColor = GOLD;
      c.shadowBlur = 8;
      c.stroke();
    });
  }

  function Sprite_BgpTouch() { this.initialize(...arguments); }
  Sprite_BgpTouch.prototype = Object.create(Sprite.prototype);
  Sprite_BgpTouch.prototype.constructor = Sprite_BgpTouch;
  Sprite_BgpTouch.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this);
    this.opacity = 0;
    this._pad = this.makePart(padBitmap());
    this._knob = this.makePart(knobBitmap());
    this._ripples = [this.makePart(rippleBitmap()), this.makePart(rippleBitmap())];
    this._button = this.makePart(buttonBitmap());
    this._grow = 1;
    this.place();
  };
  Sprite_BgpTouch.prototype.makePart = function(bitmap) {
    const s = new Sprite(bitmap);
    s.anchor.set(0.5, 0.5);
    this.addChild(s);
    return s;
  };
  Sprite_BgpTouch.prototype.place = function() {
    const p = padCenter(), b = buttonCenter();
    this._pad.move(p.x, p.y);
    this._button.move(b.x, b.y);
    for (const r of this._ripples) r.move(b.x, b.y);
  };
  Sprite_BgpTouch.prototype.update = function() {
    Sprite.prototype.update.call(this);
    const show = enabled() && canWalk();
    state.shown = show;
    // (a thumb kept on the joystick through a conversation walks on afterwards)
    if (!show && state.buttonId != null) {
      state.buttonId = null;
      setButton(false);
    }
    this.opacity += show ? 24 : -40;
    this.visible = this.opacity > 0;
    const p = padCenter();
    this._pad.move(p.x, p.y);
    this._knob.move(p.x + state.padX, p.y + state.padY);
    const pressed = state.buttonId != null;
    // faded when there is nothing to start near the player (it still works)
    if (show && Graphics.frameCount % 6 === 0) this._useful = somethingToDo($gamePlayer);
    const target = pressed || this._useful ? 255 : 130;
    this._button.opacity += Math.sign(target - this._button.opacity) * Math.min(20, Math.abs(target - this._button.opacity));
    // a walk into someone who already talked: the button pulses (press it to talk again)
    const t = Graphics.frameCount - hintAt;
    const pulse = t >= 0 && t < 40 ? 1 + 0.12 * Math.sin((t / 40) * Math.PI * 2) * (1 - t / 40) : 1;
    if (t >= 0 && t < 40) this._button.opacity = 255;
    // in reach: the button grows a little and gold rings spread out from it
    this._grow += ((this._useful ? 1.14 : 1) - this._grow) * 0.2;
    this._button.scale.set(pressed ? 0.92 * this._grow : pulse * this._grow);
    this._ripples.forEach((r, i) => {
      const k = ((Graphics.frameCount + i * 45) % 90) / 90; // 0..1, two rings half a beat apart
      r.scale.set(this._grow * (1 + 0.6 * k));
      r.opacity = this._useful && !pressed ? 230 * (1 - k) : Math.max(0, r.opacity - 30);
    });
    this._button.setColorTone(pressed ? [-50, -50, -50, 0] : [0, 0, 0, 0]);
  };

  // Above the map and the guide arrow, below the windows
  const _Scene_Map_createDisplayObjects = Scene_Map.prototype.createDisplayObjects;
  Scene_Map.prototype.createDisplayObjects = function() {
    _Scene_Map_createDisplayObjects.call(this);
    this._bgpTouch = new Sprite_BgpTouch();
    const i = this.children.indexOf(this._windowLayer);
    if (i >= 0) this.addChildAt(this._bgpTouch, i);
    else this.addChild(this._bgpTouch);
  };
  const _Scene_Map_terminate = Scene_Map.prototype.terminate;
  Scene_Map.prototype.terminate = function() {
    _Scene_Map_terminate.call(this);
    state.shown = false;
    releaseAll();
  };

  window.BGP_Touch = { state, stick };
})();
