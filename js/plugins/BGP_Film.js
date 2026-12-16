//=============================================================================
// BGP_Film.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Hidden filming mode for the short videos (only with ?film=1 in the address).
 * @author Bible Games Project
 *
 * @help
 * Players never see this: it does nothing unless the game is opened with ?film=1,
 * which only the video recorder (video/ in the repository) does. Then the game:
 * - waits for the recorder: it runs one frame at a time (a virtual clock), so the
 *   video is smooth however slow the computer is;
 * - is silent, never saves and never autosaves;
 * - takes the screen size the recorder asks for (portrait for staged scenes);
 * - gives window.BGP_Film to set scenes up: start on a map, place and move people
 *   and things, add new ones, animations, balloons, camera with zoom, hide the
 *   interface, show a real message box.
 * See video/README.md.
 */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("film") !== "1") return;

  const F = { active: true, size: [540, 960], frozen: false, clean: false, camera: null, actors: {} };
  window.BGP_Film = F;

  // The screen size: what the recorder asks for, not the window's shape (BGP_Frontend asks here)
  window.BGP_FilmSize = () => F.size.slice();

  // Silent, no saving
  Scene_Base.prototype.isAutosaveEnabled = () => false;
  ConfigManager.save = () => {};
  DataManager.saveGame = () => Promise.resolve(0);
  const _AudioManager_updateBufferParameters = AudioManager.updateBufferParameters;
  AudioManager.updateBufferParameters = function(buffer, configVolume, audio) {
    _AudioManager_updateBufferParameters.call(this, buffer, 0, audio);
  };
  SceneManager.isGameActive = () => true;
  ConfigManager.bgpLanguage = "en"; // the videos are in English
  const _ConfigManager_applyData = ConfigManager.applyData;
  ConfigManager.applyData = function(config) {
    _ConfigManager_applyData.call(this, config);
    this.bgpLanguage = "en";
  };

  //---------------------------------------------------------------------------
  // The virtual clock: the recorder calls step(n) for n game frames (1/60 s each)
  //---------------------------------------------------------------------------
  const _startGameLoop = Graphics.startGameLoop;
  Graphics.startGameLoop = function() {
    if (!F.frozen) _startGameLoop.call(this);
  };
  F.freeze = () => {
    F.frozen = true;
    Graphics.stopGameLoop();
  };
  F.step = (n = 1) => {
    for (let i = 0; i < n; i++) SceneManager.updateMain();
    if (Graphics._app && Graphics._app.stage) Graphics._app.render();
    return Graphics.frameCount;
  };
  // Ready to film: the map is on screen and every picture is loaded
  F.ready = () => {
    const s = SceneManager._scene;
    return !!(s && s.constructor === Scene_Map && s.isStarted() && !SceneManager.isSceneChanging() &&
      !$gamePlayer.isTransferring() && ImageManager.isReady() && s._spriteset);
  };

  //---------------------------------------------------------------------------
  // Setting the stage
  //---------------------------------------------------------------------------
  // A new game on a map (switches/variables only in this throwaway game: nothing is saved)
  F.newGame = (mapId, x, y, opts = {}) => {
    if (opts.size) F.size = opts.size.slice();
    F.viewScale = 0;
    sharp();
    DataManager.setupNewGame();
    for (const [id, v] of Object.entries(opts.switches || {})) $gameSwitches.setValue(+id, !!v);
    for (const [id, v] of Object.entries(opts.variables || {})) $gameVariables.setValue(+id, v);
    F.actors = {};
    F.camera = null;
    $gameMap.disableNameDisplay();
    $gamePlayer.reserveTransfer(mapId, x, y, opts.dir || 2, 2);
    SceneManager.goto(Scene_Map);
  };
  // Another screen size (the map is made again for it). scale: how big it is drawn in the
  // window (more than fits = its sides are cut, e.g. to make a landscape message box bigger)
  F.resize = (w, h, scale) => {
    F.size = [w, h];
    F.viewScale = scale || 0;
    Graphics.resize(w, h);
    sharp();
    if (SceneManager._scene && SceneManager._scene.constructor === Scene_Map) SceneManager.goto(Scene_Map);
  };
  // Pixel art stays sharp when it is drawn bigger: the characters, and the whole picture
  // when the screen is portrait (no windows there to blur)
  const _loadCharacter = ImageManager.loadCharacter;
  ImageManager.loadCharacter = function(filename) {
    const bitmap = _loadCharacter.call(this, filename);
    bitmap.smooth = false;
    return bitmap;
  };
  function sharp() {
    if (Graphics._canvas) Graphics._canvas.style.imageRendering = F.size[1] > F.size[0] ? "pixelated" : "auto";
  }
  const _updateRealScale = Graphics._updateRealScale;
  Graphics._updateRealScale = function() {
    _updateRealScale.call(this);
    if (F.viewScale) this._realScale = F.viewScale;
  };
  // (centred even when bigger than the window: margin auto would stick it to the left)
  const _centerElement = Graphics._centerElement;
  Graphics._centerElement = function(element) {
    _centerElement.call(this, element);
    if (!F.viewScale) return;
    element.style.margin = "0";
    element.style.right = element.style.bottom = "";
    element.style.left = (window.innerWidth - element.width * this._realScale) / 2 + "px";
    element.style.top = (window.innerHeight - element.height * this._realScale) / 2 + "px";
  };
  // Clean picture: no windows, mission line, guide arrow, buttons. "messages": only the
  // message boxes stay (real gameplay without the rest).
  F.setClean = on => { F.clean = on === "messages" ? "messages" : !!on; };
  const _Scene_Map_update = Scene_Map.prototype.update;
  Scene_Map.prototype.update = function() {
    _Scene_Map_update.call(this);
    for (const child of this.children) {
      if (child === this._spriteset || child === this._fadeSprite) continue;
      child.visible = !F.clean || (F.clean === "messages" && child === this._windowLayer);
    }
    if (this._spriteset && this._spriteset._bgpGuide) this._spriteset._bgpGuide.visible = !F.clean;
  };
  Scene_Map.prototype.isMenuCalled = function() { return false; };

  // Who: "player", an event id, or the name given to spawn()
  F.who = who => {
    if (who === "player" || who == null) return $gamePlayer;
    if (typeof who === "number") return $gameMap.event(who);
    return F.actors[who] || null;
  };
  // Change someone: { x, y, dir, image: [name, index], visible, through, speed, pattern, step }
  F.set = (who, o = {}) => {
    const c = F.who(who);
    if (!c) throw new Error("BGP_Film: nobody called " + who);
    if (o.x != null) c.locate(o.x, o.y);
    if (o.dir) c.setDirection(o.dir);
    if (o.image) c.setImage(o.image[0], o.image[1] || 0);
    if (o.visible != null) c.setTransparent(!o.visible);
    if (o.through != null) c.setThrough(o.through);
    if (o.speed != null) c.setMoveSpeed(o.speed);
    if (o.pattern != null) c.setPattern(o.pattern);
    if (o.step != null) c.setStepAnime(o.step);
    if (o.opacity != null) c.setOpacity(o.opacity);
    if (o.fixed != null) c._directionFix = o.fixed;
    if (c === $gamePlayer && o.visible != null) $gamePlayer.followers().data().forEach(f => f.setTransparent(!o.visible));
    return c;
  };
  // Hide every event of the map except these ids (for an empty stage)
  F.hideEvents = (keep = []) => {
    for (const e of $gameMap.events()) if (!keep.includes(e.eventId())) e.setTransparent(true);
  };

  // New people and things, only on this stage
  function Game_FilmActor() { this.initialize(...arguments); }
  Game_FilmActor.prototype = Object.create(Game_Character.prototype);
  Game_FilmActor.prototype.constructor = Game_FilmActor;
  Game_FilmActor.prototype.initialize = function() {
    Game_Character.prototype.initialize.call(this);
    this.setThrough(true);
  };
  F.spawn = (name, image, index, x, y, dir = 2, o = {}) => {
    const c = new Game_FilmActor();
    c.setImage(image, index || 0);
    c.locate(x, y);
    c.setDirection(dir);
    F.actors[name] = c;
    const set = SceneManager._scene && SceneManager._scene._spriteset;
    if (set) addActorSprite(set, c);
    F.set(name, o);
    return c;
  };
  function addActorSprite(set, c) {
    const sprite = new Sprite_Character(c);
    set._characterSprites.push(sprite);
    set._tilemap.addChild(sprite);
  }
  // (a map made again keeps them)
  const _Spriteset_Map_createCharacters = Spriteset_Map.prototype.createCharacters;
  Spriteset_Map.prototype.createCharacters = function() {
    _Spriteset_Map_createCharacters.call(this);
    for (const c of Object.values(F.actors)) addActorSprite(this, c);
  };
  F.remove = name => {
    const c = F.actors[name];
    if (!c) return;
    delete F.actors[name];
    const set = SceneManager._scene && SceneManager._scene._spriteset;
    if (!set) return;
    const sprite = set._characterSprites.find(s => s._character === c);
    if (sprite) {
      set._characterSprites.splice(set._characterSprites.indexOf(sprite), 1);
      set._tilemap.removeChild(sprite);
    }
  };
  const _Game_Map_update = Game_Map.prototype.update;
  Game_Map.prototype.update = function(sceneActive) {
    if (F.camera) {
      F.camera.t++;
      applyCamera();
    }
    _Game_Map_update.call(this, sceneActive);
    for (const c of Object.values(F.actors)) c.update();
  };

  // Walking: a list of directions (2 down, 4 left, 6 right, 8 up, 1 3 7 9 diagonals),
  // or { to: [x, y] } (straight lines), with "wait" (frames), "turn", "jump" ([dx, dy]),
  // "balloon" (id, shown at that moment) and "script" (code run at that moment) entries
  F.walk = (who, steps, o = {}) => {
    const c = F.who(who);
    const list = [];
    const add = (code, parameters) => list.push(parameters ? { code, parameters } : { code });
    if (o.speed) add(Game_Character.ROUTE_CHANGE_SPEED, [o.speed]);
    let path = steps;
    if (steps && steps.to) {
      path = [];
      let [x, y] = [c.x, c.y];
      const [tx, ty] = steps.to;
      while (x !== tx || y !== ty) {
        const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
        const d = dx && dy && steps.diagonal ? { "-1,-1": 7, "1,-1": 9, "-1,1": 1, "1,1": 3 }[dx + "," + dy]
          : dx && Math.abs(tx - x) >= Math.abs(ty - y) ? (dx > 0 ? 6 : 4) : (dy > 0 ? 2 : 8);
        path.push(d);
        if (d === 6 || d === 4 || d === 7 || d === 9 || d === 1 || d === 3) x += dx;
        if (d === 2 || d === 8 || d === 7 || d === 9 || d === 1 || d === 3) y += dy;
      }
      if (steps.face) path.push({ turn: steps.face });
    }
    const codes = { 2: 1, 4: 2, 6: 3, 8: 4, 1: 5, 3: 6, 7: 7, 9: 8 };
    const turns = { 2: 16, 4: 17, 6: 18, 8: 19 };
    for (const s of path) {
      if (typeof s === "number") add(codes[s]);
      else if (s.wait) add(Game_Character.ROUTE_WAIT, [s.wait]);
      else if (s.turn) add(turns[s.turn]);
      else if (s.jump) add(Game_Character.ROUTE_JUMP, s.jump);
      else if (s.balloon) add(Game_Character.ROUTE_SCRIPT, ["$gameTemp.requestBalloon(this, " + Number(s.balloon) + ")"]);
      else if (s.script) add(Game_Character.ROUTE_SCRIPT, [s.script]);
    }
    add(Game_Character.ROUTE_END);
    c.forceMoveRoute({ list, repeat: false, skippable: true, wait: false });
    return path.length;
  };
  // Animation (database id) and balloon (1 ! 2 ? 3 music 4 heart 5 anger 6 sweat 7 frustration 8 ... 9 light bulb 10 Zzz)
  F.anim = (who, id) => $gameTemp.requestAnimation([F.who(who)], id);
  F.balloon = (who, id) => $gameTemp.requestBalloon(F.who(who), id);

  //---------------------------------------------------------------------------
  // Camera: centre on a point of the map (tiles, may be fractional) and zoom, over frames
  //---------------------------------------------------------------------------
  F.cam = (x, y, zoom = 1, frames = 0) => {
    const from = F.camera ? F.camNow() : { x: x, y: y, zoom: zoom };
    F.camera = { from, to: { x, y, zoom }, frames, t: 0 };
    if (!frames) F.camera.t = 0;
    applyCamera();
  };
  F.camNow = () => {
    const c = F.camera;
    if (!c) return null;
    const k = c.frames ? Math.min(1, c.t / c.frames) : 1;
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in and out
    const lerp = (a, b) => a + (b - a) * e;
    return { x: lerp(c.from.x, c.to.x), y: lerp(c.from.y, c.to.y), zoom: lerp(c.from.zoom, c.to.zoom) };
  };
  // Follow someone instead (the game's own scrolling)
  F.camFree = () => {
    F.camera = null;
    $gameScreen.setZoom(0, 0, 1);
  };
  function applyCamera() {
    const p = F.camNow();
    if (!p) return;
    const tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
    // the point (tile centre) at the middle of the screen; zoom around the middle
    $gameMap._displayX = p.x + 0.5 - Graphics.width / tw / 2;
    $gameMap._displayY = p.y + 0.5 - Graphics.height / th / 2;
    $gameMap._parallaxX = $gameMap._displayX;
    $gameMap._parallaxY = $gameMap._displayY;
    $gameScreen.setZoom(Graphics.width / 2, Graphics.height / 2, p.zoom);
  }
  const _Game_Player_updateScroll = Game_Player.prototype.updateScroll;
  Game_Player.prototype.updateScroll = function(lastX, lastY) {
    if (!F.camera) _Game_Player_updateScroll.call(this, lastX, lastY);
  };
  const _Game_Player_center = Game_Player.prototype.center;
  Game_Player.prototype.center = function(x, y) {
    if (!F.camera) return _Game_Player_center.call(this, x, y);
    applyCamera();
  };

  //---------------------------------------------------------------------------
  // Playing: keys held by the recorder (down, left, right, up, ok, cancel, shift)
  //---------------------------------------------------------------------------
  F.keys = {};
  F.hold = (keys = []) => {
    F.keys = {};
    for (const k of keys) F.keys[k] = true;
  };
  const _Input_update = Input.update;
  Input.update = function() {
    for (const k of Object.keys(this._currentState)) if (F._held && F._held[k] && !F.keys[k]) this._currentState[k] = false;
    for (const k of Object.keys(F.keys)) this._currentState[k] = true;
    F._held = Object.assign({}, F.keys);
    _Input_update.call(this);
  };
  // A press of one frame (to go on in a message box)
  F.press = key => {
    F.keys[key] = true;
    F._release = key;
  };
  const _updateMain = SceneManager.updateMain;
  SceneManager.updateMain = function() {
    _updateMain.call(this);
    if (F._release) {
      delete F.keys[F._release];
      F._release = null;
    }
  };
  // A real message box: face, its index, the speaker's name, the text (lines with \n)
  F.say = (face, index, name, text) => {
    $gameMessage.setFaceImage(face || "", index || 0);
    $gameMessage.setSpeakerName(name || "");
    for (const line of String(text).split("\n")) $gameMessage.add(line);
  };
})();
