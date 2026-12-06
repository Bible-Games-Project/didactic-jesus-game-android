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
 * talk, open and look (the same as Enter / Space). Both hide while a scene or a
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
  const padCenter = () => ({ x: MARGIN + PAD_R, y: Graphics.height - MARGIN - PAD_R });
  const buttonCenter = () => ({ x: Graphics.width - MARGIN - BUTTON_R - 10, y: Graphics.height - MARGIN - BUTTON_R - 10 });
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
    padId: null, padX: 0, padY: 0, // the joystick: finger and offset from the centre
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

  function setButton(down) {
    Input._currentState.ok = down;
  }
  function releaseAll() {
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
  function movePad(p) {
    const c = padCenter();
    let dx = p.x - c.x, dy = p.y - c.y;
    const d = Math.hypot(dx, dy);
    if (d > PAD_R) {
      dx *= PAD_R / d;
      dy *= PAD_R / d;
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

  // A speech bubble with three dots: talk, look, open
  function buttonBitmap() {
    return circleBitmap(BUTTON_R, (c, m, r) => {
      c.beginPath();
      c.arc(m, m, r, 0, Math.PI * 2);
      c.fillStyle = "rgba(20, 24, 32, 0.7)";
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = GOLD;
      c.stroke();
      const bw = r * 1.0, bh = r * 0.7, bx = m - bw / 2, by = m - bh / 2 - 6, rr = bh * 0.35;
      c.beginPath();
      c.moveTo(bx + rr, by);
      c.arcTo(bx + bw, by, bx + bw, by + bh, rr);
      c.arcTo(bx + bw, by + bh, bx, by + bh, rr);
      c.lineTo(m - 2, by + bh);
      c.lineTo(m - 16, by + bh + 16);
      c.lineTo(m - 14, by + bh);
      c.arcTo(bx, by + bh, bx, by, rr);
      c.arcTo(bx, by, bx + bw, by, rr);
      c.closePath();
      c.fillStyle = CREAM;
      c.fill();
      c.fillStyle = "#141820";
      for (let k = -1; k <= 1; k++) {
        c.beginPath();
        c.arc(m + k * bw * 0.26, by + bh / 2, 5, 0, Math.PI * 2);
        c.fill();
      }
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
    this._button = this.makePart(buttonBitmap());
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
    this._knob.move(p.x + state.padX, p.y + state.padY);
    const pressed = state.buttonId != null;
    this._button.scale.set(pressed ? 0.92 : 1);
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
