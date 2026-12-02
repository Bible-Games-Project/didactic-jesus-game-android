//=============================================================================
// BGP_Translate.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc More languages: swaps the English text at display time.
 * @author Bible Games Project
 *
 * @help
 * The game keeps English, Spanish and Catalan in its events (switches 562, 563,
 * 564). This plugin adds more languages without touching events or switches:
 *
 * - The first language menu (English / Español / Català) also lists every
 *   language in data/i18n/languages.json. Choosing one turns on the English
 *   switch, as English does, and remembers the language in the save.
 * - While such a language is on, every English message, choice, speaker name
 *   and database text found in data/i18n/<code>.json is shown translated.
 *   Messages are laid out again to fit the window (4 lines per box, as many
 *   boxes as needed); "||" in a translation starts a new box.
 *
 * The translation files are made by scripts/i18n/pack.mjs from i18n/<code>/.
 */

(() => {
  "use strict";

  const BASE_CHOICES = ["English", "Español", "Català"];
  const NO_SPACES = /^(ja|zh)/; // wrap anywhere, not only at spaces
  const NO_LINE_START = "、。，．,.!?！？：；:;)）]］」』】〉》…ー〜ぁぃぅぇぉっゃゅょァィゥェォッャュョ";

  window.$bgpLanguages = null; // [{code, name}]
  let pack = null;             // translations of the current language
  let packCode = null;
  let loading = null;          // code being loaded
  let failed = null;           // code whose file could not be loaded
  const listCache = new Map(); // code -> WeakMap(list -> translated list)

  const norm = s => String(s).replace(/\u200B/g, "").replace(/\s+/g, " ").trim();
  const lang = () => ($gameSystem && $gameSystem._bgpLang) || null;
  const active = () => !!(lang() && pack && packCode === lang());

  //---------------------------------------------------------------------------
  // Loading
  //---------------------------------------------------------------------------
  function loadJson(src, onLoad, onError) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", "data/i18n/" + src);
    xhr.overrideMimeType("application/json");
    xhr.onload = () => {
      let data = null;
      try { data = xhr.status < 400 ? JSON.parse(xhr.responseText) : null; } catch (e) { data = null; }
      return data ? onLoad(data) : onError();
    };
    xhr.onerror = onError;
    xhr.send();
  }

  function loadLanguages() {
    loadJson("languages.json", data => { window.$bgpLanguages = data; }, () => { window.$bgpLanguages = []; });
    for (const code of BASE_CODES) {
      loadJson("base-" + code + ".json", data => { basePacks[code] = data; }, () => { basePacks[code] = {}; });
    }
  }
  // English, Spanish and Catalan: the database writes names and menu terms "English (Español)";
  // data/i18n/base-<code>.json (scripts/i18n/pack-base.mjs) has them in one language only.
  const BASE_CODES = ["en", "es", "ca"];
  const basePacks = {};
  const basePacksReady = () => BASE_CODES.every(c => basePacks[c]);

  function requestPack(code) {
    if (!code || packCode === code || loading === code) return;
    loading = code;
    loadJson(code + ".json", data => {
      if (loading !== code) return;
      pack = data; packCode = code; loading = null;
      translateDatabase();
    }, () => { loading = null; failed = code; });
  }

  const isPackReady = () => !lang() || packCode === lang() || failed === lang();

  const _Scene_Boot_create = Scene_Boot.prototype.create;
  Scene_Boot.prototype.create = function() {
    _Scene_Boot_create.call(this);
    loadLanguages();
  };
  // The last language chosen (in the options file) is used on the title screen too.
  // bgpLang: the extra language (null for English, Spanish and Catalan).
  // bgpLanguage: the language chosen on the first screen (any code, "en", "es", "ca"…).
  ConfigManager.bgpLang = null;
  ConfigManager.bgpLanguage = null;
  const _ConfigManager_makeData = ConfigManager.makeData;
  ConfigManager.makeData = function() {
    const config = _ConfigManager_makeData.call(this);
    config.bgpLang = this.bgpLang;
    config.bgpLanguage = this.bgpLanguage;
    return config;
  };
  const _ConfigManager_applyData = ConfigManager.applyData;
  ConfigManager.applyData = function(config) {
    _ConfigManager_applyData.call(this, config);
    this.bgpLang = typeof config.bgpLang === "string" ? config.bgpLang : null;
    this.bgpLanguage = typeof config.bgpLanguage === "string" ? config.bgpLanguage : this.bgpLang;
  };
  const offered = code => !!code && (window.$bgpLanguages || []).some(l => l.code === code);
  function remember(code) {
    if (ConfigManager.bgpLang === code) return;
    ConfigManager.bgpLang = code;
    ConfigManager.save();
  }

  const _Scene_Boot_isReady = Scene_Boot.prototype.isReady;
  Scene_Boot.prototype.isReady = function() {
    if (!_Scene_Boot_isReady.call(this) || window.$bgpLanguages === null || !basePacksReady()) return false;
    const code = ConfigManager.bgpLang;
    if (!offered(code)) return true;
    requestPack(code);
    return packCode === code || failed === code;
  };

  function useLanguage(code) {
    $gameSystem._bgpLang = code || null;
    if (!code || packCode === code) translateDatabase(); else requestPack(code);
  }

  // A saved game remembers its language: load its translations before the map.
  const _DataManager_extractSaveContents = DataManager.extractSaveContents;
  DataManager.extractSaveContents = function(contents) {
    _DataManager_extractSaveContents.call(this, contents);
    useLanguage(lang());
  };
  const _DataManager_setupNewGame = DataManager.setupNewGame;
  DataManager.setupNewGame = function() {
    _DataManager_setupNewGame.call(this);
    useLanguage(offered(ConfigManager.bgpLang) ? ConfigManager.bgpLang : null);
  };
  const _Scene_Map_isReady = Scene_Map.prototype.isReady;
  Scene_Map.prototype.isReady = function() {
    return _Scene_Map_isReady.call(this) && isPackReady();
  };

  //---------------------------------------------------------------------------
  // The language menu
  //---------------------------------------------------------------------------
  const isBaseMenu = choices => choices.length === 3 && choices.every((c, i) => c === BASE_CHOICES[i]);

  const _Game_Interpreter_command102 = Game_Interpreter.prototype.command102;
  Game_Interpreter.prototype.command102 = function(params) {
    const extra = window.$bgpLanguages || [];
    // (the message plugin passes copies of the choices: look at the command itself)
    const cmd = this._list && this._list[this._index];
    const isMenu = cmd && cmd.code === 102 && cmd.parameters[0]._bgpMenu;
    if (!isMenu || !extra.length) return _Game_Interpreter_command102.call(this, params);
    // The language was chosen on the first screen: answer the menu without showing it.
    const chosen = menuIndex(ConfigManager.bgpLanguage);
    const result = chosen < 0 ? _Game_Interpreter_command102.call(this, params) : true;
    const callback = chosen < 0 ? $gameMessage._choiceCallback : n => { this._branch[this._indent] = n; };
    const answer = n => {
      const code = n >= 3 ? extra[n - 3].code : null;
      if (code !== lang()) {
        useLanguage(code);
        this._bgpRetranslate = true;
      }
      remember(code);
      if (n >= 3) n = 0; // the English branch
      if (callback) callback(n);
    };
    if (chosen < 0) $gameMessage._choiceCallback = answer; else answer(chosen);
    return result;
  };
  // Position of a language in the menu (English, Español, Català, then the extra ones), or -1.
  function menuIndex(code) {
    if (!code) return -1;
    const base = ["en", "es", "ca"].indexOf(code);
    if (base >= 0) return base;
    const i = (window.$bgpLanguages || []).findIndex(l => l.code === code);
    return i < 0 ? -1 : 3 + i;
  }

  // Choosing a language (first screen, settings). In a game already under way the
  // language switches change as the menu at the start would have set them.
  function setLanguage(code) {
    const extra = offered(code) ? code : null;
    ConfigManager.bgpLanguage = code;
    ConfigManager.bgpLang = extra;
    ConfigManager.save();
    if ($gameSwitches && [562, 563, 564].some(id => $gameSwitches.value(id))) {
      $gameSwitches.setValue(562, code !== "es" && code !== "ca");
      $gameSwitches.setValue(563, code === "es");
      $gameSwitches.setValue(564, code === "ca");
    }
    useLanguage(extra);
  }
  // The language the player sees: the game's own if one is under way, else the chosen one.
  function currentLanguage() {
    if ($gameSwitches && [562, 563, 564].some(id => $gameSwitches.value(id))) {
      return lang() || ($gameSwitches.value(563) ? "es" : $gameSwitches.value(564) ? "ca" : "en");
    }
    return ConfigManager.bgpLanguage || "en";
  }

  // The message plugin reads the choices from the event list itself, so the list gets them.
  const menuCache = new WeakMap();
  function withLanguageMenu(list) {
    const extra = window.$bgpLanguages || [];
    if (!list || !extra.length || !list.some(c => c.code === 102 && isBaseMenu(c.parameters[0]))) return list;
    if (!menuCache.has(list)) {
      menuCache.set(list, list.map(c => {
        if (c.code !== 102 || !isBaseMenu(c.parameters[0])) return c;
        const choices = BASE_CHOICES.concat(extra.map(l => l.name));
        choices._bgpMenu = true;
        const p = c.parameters.slice();
        p[0] = choices;
        p[1] = -1; // no cancel
        return { code: 102, indent: c.indent, parameters: p };
      }));
    }
    return menuCache.get(list);
  }

  // After a language is chosen, the rest of the running event is shown in it.
  const _Game_Interpreter_updateWait = Game_Interpreter.prototype.updateWait;
  Game_Interpreter.prototype.updateWait = function() {
    if (this._bgpRetranslate) {
      if (!isPackReady()) return true;
      this._bgpRetranslate = false;
      if (this._bgpSource) {
        const t = translatedList(this._bgpSource);
        const map = t.indexMap;
        this._index = this._list.indexMap ? map[this._list.indexMap.indexOf(this._index)] ?? this._index : map[this._index] ?? this._index;
        this._list = t;
      }
    }
    return _Game_Interpreter_updateWait.call(this);
  };

  //---------------------------------------------------------------------------
  // Event commands
  //---------------------------------------------------------------------------
  const _Game_Interpreter_setup = Game_Interpreter.prototype.setup;
  Game_Interpreter.prototype.setup = function(list, eventId) {
    list = withLanguageMenu(list);
    _Game_Interpreter_setup.call(this, list, eventId);
    this._bgpSource = list;
    if (list && active()) this._list = translatedList(list);
  };

  function translatedList(list) {
    if (!active()) {
      const plain = list.slice();
      plain.indexMap = list.map((_, i) => i);
      return plain;
    }
    if (!listCache.has(packCode)) listCache.set(packCode, new WeakMap());
    const cache = listCache.get(packCode);
    if (!cache.has(list)) cache.set(list, buildList(list));
    return cache.get(list);
  }

  const tr = (table, s) => {
    if (!pack || !pack[table] || s == null) return s;
    const t = pack[table][norm(s)];
    return t != null ? t : s;
  };

  function buildList(list) {
    const out = [];
    const indexMap = new Array(list.length);
    let i = 0;
    while (i < list.length) {
      const c = list[i];
      if (c.code === 101) {
        const key = JSON.stringify(c.parameters);
        const boxes = [];
        let j = i;
        while (j < list.length && list[j].code === 101 && JSON.stringify(list[j].parameters) === key && list[j].indent === c.indent) {
          const lines = [];
          indexMap[j] = out.length;
          j++;
          while (j < list.length && list[j].code === 401) { indexMap[j] = out.length; lines.push(list[j++].parameters[0]); }
          boxes.push(lines);
        }
        const text = boxes.map(b => norm(b.join(" "))).join(" || ");
        const t = pack.runs && pack.runs[norm(text)];
        const params = c.parameters.slice();
        if (params[4]) params[4] = tr("names", params[4]);
        const start = out.length;
        if (t != null) {
          for (const box of layout(t, !!params[0])) {
            out.push({ code: 101, indent: c.indent, parameters: params });
            for (const line of box) out.push({ code: 401, indent: c.indent, parameters: [line] });
          }
        } else {
          for (const box of boxes) {
            out.push({ code: 101, indent: c.indent, parameters: params });
            for (const line of box) out.push({ code: 401, indent: c.indent, parameters: [line] });
          }
        }
        for (let k = i; k < j; k++) if (indexMap[k] !== undefined) indexMap[k] = start;
        i = j;
        continue;
      }
      indexMap[i] = out.length;
      if (c.code === 102 && !c.parameters[0]._bgpMenu) {
        const p = c.parameters.slice();
        p[0] = p[0].map(s => tr("choices", s));
        out.push({ code: c.code, indent: c.indent, parameters: p });
      } else if (c.code === 402 && !BASE_CHOICES.includes(c.parameters[1])) {
        out.push({ code: c.code, indent: c.indent, parameters: [c.parameters[0], tr("choices", c.parameters[1])] });
      } else out.push(c);
      i++;
    }
    out.indexMap = indexMap;
    return out;
  }

  //---------------------------------------------------------------------------
  // Laying a translated message out in boxes
  //---------------------------------------------------------------------------
  // "{boy|girl}" in a translation: the form for the player's gender (switch 415 = girl).
  const GENDER = /\{([^{}|\\]*)\|([^{}\\]*)\}/g;
  const isGirl = () => !!($gameSwitches && $gameSwitches.value(415));
  const _Window_Base_convertEscapeCharacters = Window_Base.prototype.convertEscapeCharacters;
  Window_Base.prototype.convertEscapeCharacters = function(text) {
    if (text && text.includes("{")) text = text.replace(GENDER, (_, boy, girl) => (isGirl() ? girl : boy));
    return _Window_Base_convertEscapeCharacters.call(this, text);
  };

  let measurer = null;
  function textWidth(s) {
    s = s.replace(GENDER, (_, a, b) => (a.length > b.length ? a : b));
    if (!measurer) measurer = new Bitmap(1, 1);
    measurer.fontFace = $gameSystem.mainFontFace();
    measurer.fontSize = $gameSystem.mainFontSize();
    let icons = 0;
    const plain = s.replace(/\\I\[\d+\]/gi, () => { icons++; return ""; })
      .replace(/\\[A-Za-z]+\[[^\]]*\]/g, "").replace(/\\[.|!<>^{}$]/g, "");
    return measurer.measureTextWidth(plain) + icons * (ImageManager.iconWidth + 4);
  }
  let maxCache = {};
  function maxWidth(hasFace) {
    const k = hasFace ? "f" : "n";
    if (maxCache[k] == null) maxCache[k] = textWidth("M".repeat(hasFace ? 44 : 56));
    return maxCache[k];
  }

  function tokens(text) {
    const parts = [];
    const re = /\\[A-Za-z]+\[[^\]]*\]|\\[.|!<>^{}$]|[\u3000-\u9fff\uff00-\uffef]|[^\s\\\u3000-\u9fff\uff00-\uffef]+|\\|\s+/g;
    let m;
    while ((m = re.exec(text))) parts.push(m[0]);
    return parts;
  }

  function layout(text, hasFace) {
    const max = maxWidth(hasFace);
    const cjk = NO_SPACES.test(packCode || "");
    const boxes = [];
    let colour = "";
    for (const segment of String(text).split("||")) {
      const lines = [];
      // "¶" starts a new line (lists)
      for (const paragraph of segment.split("\u00B6")) {
      const words = cjk ? tokens(paragraph.trim()) : paragraph.trim().split(/\s+/).filter(Boolean);
      let line = "";
      for (const w of words) {
        const sep = cjk || !line ? "" : " ";
        if (cjk && /^\s+$/.test(w)) { if (line) line += " "; continue; }
        const cand = line + sep + w;
        if (line && textWidth(cand) > max) {
          if (cjk && NO_LINE_START.includes(w)) {
            // keep the punctuation with the previous character
            const last = Array.from(line).pop();
            lines.push(line.slice(0, line.length - last.length));
            line = last + w;
          } else {
            lines.push(line.trimEnd());
            line = w;
          }
        } else line = cand;
      }
      if (line.trim()) lines.push(line.trim());
      }
      for (let k = 0; k < lines.length; k += 4) {
        const box = lines.slice(k, k + 4);
        if (colour && !/^\\C\[\d+\]/i.test(box[0])) box[0] = colour + box[0];
        boxes.push(box);
        for (const l of box) {
          const codes = l.match(/\\C\[\d+\]/gi);
          if (codes) colour = /\\C\[0\]/i.test(codes[codes.length - 1]) ? "" : codes[codes.length - 1];
        }
      }
    }
    return boxes.length ? boxes : [[""]];
  }

  //---------------------------------------------------------------------------
  // Database and system terms
  //---------------------------------------------------------------------------
  let originals = null;
  const DB = () => [
    [$dataActors, ["name", "nickname", "profile"]],
    [$dataClasses, ["name"]],
    [$dataSkills, ["name", "description", "message1", "message2"]],
    [$dataItems, ["name", "description"]],
    [$dataWeapons, ["name", "description"]],
    [$dataArmors, ["name", "description"]],
    [$dataEnemies, ["name"]],
    [$dataStates, ["name", "message1", "message2", "message3", "message4"]],
  ];

  function snapshot() {
    if (originals) return;
    originals = {
      db: DB().map(([arr, keys]) => arr.map(o => o && Object.fromEntries(keys.map(k => [k, o[k]])))),
      terms: JSON.parse(JSON.stringify($dataSystem.terms)),
      title: $dataSystem.gameTitle,
      currency: $dataSystem.currencyUnit,
      equipTypes: $dataSystem.equipTypes.slice(),
    };
  }

  // Party members keep their own copy of the name: follow the database unless an event renamed them.
  let shown = {};
  function syncActors() {
    if (!$gameActors || !originals) return;
    const now = {};
    $gameActors._data.forEach((a, id) => {
      if (!a) return;
      const db = a.actor(), prev = shown[id];
      for (const k of ["name", "nickname", "profile"]) {
        const own = "_" + k, orig = originals.db[0][id] && originals.db[0][id][k];
        const before = orig != null && BASE_CODES.map(c => basePacks[c] && basePacks[c].db && basePacks[c].db[norm(orig)]);
        if (a[own] === orig || (prev && a[own] === prev[k]) || (before && before.includes(a[own]))) a[own] = db[k];
      }
      now[id] = { name: db.name, nickname: db.nickname, profile: db.profile };
    });
    shown = now;
  }

  function restoreDatabase() {
    if (!originals) return;
    DB().forEach(([arr], i) => arr.forEach((o, j) => { if (o) Object.assign(o, originals.db[i][j]); }));
    $dataSystem.terms = JSON.parse(JSON.stringify(originals.terms));
    $dataSystem.gameTitle = originals.title;
    $dataSystem.currencyUnit = originals.currency;
    $dataSystem.equipTypes = originals.equipTypes.slice();
    syncActors();
  }

  // The texts of the database and the interface: the extra language's pack, or for English,
  // Spanish and Catalan their base pack (following the language switches during a game).
  function textPack() {
    if (active()) return pack;
    if (lang()) return null; // still loading
    return basePacks[currentLanguage()] || null;
  }
  const textKey = () => (active() ? packCode : lang() ? "" : currentLanguage());
  const trDb = s => { const p = textPack(), t = p && p.db && s != null ? p.db[norm(s)] : null; return t != null ? t : s; };
  let appliedKey = null;
  function refreshDatabase() {
    if ($dataSystem && textKey() !== appliedKey) translateDatabase();
  }

  function translateDatabase() {
    snapshot();
    restoreDatabase();
    appliedKey = textKey();
    if (!textPack()) return;
    const t = s => (typeof s === "string" && s ? trDb(s).replace(/\\n(?!\[)/g, "\n") : s);
    DB().forEach(([arr, keys]) => arr.forEach(o => { if (o) for (const k of keys) o[k] = t(o[k]); }));
    const terms = $dataSystem.terms;
    for (const k of ["basic", "commands", "params"]) terms[k] = terms[k].map(t);
    for (const k of Object.keys(terms.messages)) terms.messages[k] = t(terms.messages[k]);
    $dataSystem.currencyUnit = uiText($dataSystem.currencyUnit);
    $dataSystem.equipTypes = $dataSystem.equipTypes.map(uiText);
    syncActors();
  }

  //---------------------------------------------------------------------------
  // Interface texts from plugin settings (options, saving, items…): i18n/ui.txt
  //---------------------------------------------------------------------------
  // They are swapped where they are drawn and measured, so the windows keep their layout.
  let uiPatterns = null, uiPatternsOf = null;
  function uiText(s) {
    const pack = textPack();
    if (!pack || !pack.ui || typeof s !== "string" || !s) return s;
    const key = s.trim();
    if (!key || key.length > 60) return s;
    let t = pack.ui[key];
    if (t == null) {
      if (uiPatternsOf !== pack) {
        uiPatternsOf = pack;
        uiPatterns = Object.keys(pack.ui).filter(k => k.includes("%1")).map(k => {
          const esc = k.split("%1").map(p => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
          return [new RegExp("^" + esc.join("(\\S.*?)") + "$"), pack.ui[k]];
        });
      }
      for (const [re, to] of uiPatterns) {
        const m = key.match(re);
        if (m) { t = to.replace("%1", m[1]); break; }
      }
      if (t == null) return s;
    }
    return s.replace(key, t);
  }
  const _Bitmap_drawText = Bitmap.prototype.drawText;
  // (some plugins leave the alignment out: the canvas then keeps the last one, which puts
  // right-to-left text in the wrong place)
  Bitmap.prototype.drawText = function(text, x, y, maxWidth, lineHeight, align) {
    return _Bitmap_drawText.call(this, uiText(text), x, y, maxWidth, lineHeight, align || "left");
  };
  const _Bitmap_measureTextWidth = Bitmap.prototype.measureTextWidth;
  Bitmap.prototype.measureTextWidth = function(text) {
    return _Bitmap_measureTextWidth.call(this, uiText(text));
  };

  // Arabic in menus: the engine right-aligns it in the width it is given, which in some
  // plugin windows is not the cell (labels overlap their values or float mid-row). Outside
  // messages, choices and help, start it where a left-to-right label would start.
  const RTL_WINDOWS = () => [Window_Message, Window_ChoiceList, Window_Help, Window_ScrollText];
  const _Window_Base_createTextState = Window_Base.prototype.createTextState;
  Window_Base.prototype.createTextState = function(text, x, y, width) {
    const state = _Window_Base_createTextState.call(this, text, x, y, width);
    if (state.rtl && !this._bgpMeasuring && !RTL_WINDOWS().some(c => this instanceof c)) {
      this._bgpMeasuring = true;
      const w = this.textSizeEx(text).width;
      this._bgpMeasuring = false;
      state.x = state.startX = x + (width > 0 ? Math.min(w, width) : w);
    }
    return state;
  };

  // (and the engine draws an icon in right-to-left text as if it were left-to-right)
  const _Window_Base_processDrawIcon = Window_Base.prototype.processDrawIcon;
  Window_Base.prototype.processDrawIcon = function(iconIndex, textState) {
    if (!textState.rtl) return _Window_Base_processDrawIcon.call(this, iconIndex, textState);
    textState.x -= ImageManager.iconWidth + 4;
    if (textState.drawing) this.drawIcon(iconIndex, textState.x + 2, textState.y + 2);
  };

  const _Game_Map_displayName = Game_Map.prototype.displayName;
  Game_Map.prototype.displayName = function() {
    const name = _Game_Map_displayName.call(this);
    return name ? trDb(name) : name;
  };

  // Pictures with the place names drawn in each language: img/pictures/<name>_<code>.png
  // (made by scripts/i18n/map-labels/). Spanish and Catalan follow their switches.
  const LOCALIZED_PICTURES = {
    "Mapa Israel Png": ["es", "ca", "fr", "de", "it", "pt-BR", "pl", "ru", "ja", "ko", "tr", "ar", "zh-Hans"],
  };
  const pictureLang = () => {
    if (lang()) return lang();
    if (!$gameSwitches || $gameSwitches.value(562)) return null;
    return $gameSwitches.value(563) ? "es" : $gameSwitches.value(564) ? "ca" : null;
  };
  const _ImageManager_loadPicture = ImageManager.loadPicture;
  ImageManager.loadPicture = function(filename) {
    const code = filename && LOCALIZED_PICTURES[filename] ? pictureLang() : null;
    if (code && LOCALIZED_PICTURES[filename].includes(code)) filename += "_" + code;
    return _ImageManager_loadPicture.call(this, filename);
  };

  // Game Over: a plain dark screen with the words, instead of the old picture (it had
  // English text and an advert in it).
  Scene_Gameover.prototype.createBackground = function() {
    const w = Graphics.width, h = Graphics.height, bitmap = new Bitmap(w, h);
    const ctx = bitmap.context, grad = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, w * 0.7);
    grad.addColorStop(0, "#2a0d0d");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    bitmap.fontFace = $gameSystem.mainFontFace();
    bitmap.fontBold = true;
    bitmap.fontSize = Math.round(Math.min(96, w / 9));
    bitmap.textColor = "#f3e6c8";
    bitmap.outlineColor = "rgba(120, 10, 10, 0.9)";
    bitmap.outlineWidth = 8;
    bitmap.drawText(uiText("Game Over"), 0, h * 0.4 - 60, w, 120, "center");
    this._backSprite = new Sprite(bitmap);
    this.addChild(this._backSprite);
  };

  // The language switches (menu at the start, settings) and each new scene bring the texts up to date.
  const _Game_Switches_setValue = Game_Switches.prototype.setValue;
  Game_Switches.prototype.setValue = function(switchId, value) {
    _Game_Switches_setValue.call(this, switchId, value);
    if (switchId >= 562 && switchId <= 564) refreshDatabase();
  };
  const _Scene_Base_start = Scene_Base.prototype.start;
  Scene_Base.prototype.start = function() {
    refreshDatabase();
    _Scene_Base_start.call(this);
  };

  // For checks from the browser console: BGP_Translate.layout("text", true)
  window.BGP_Translate = {
    layout, get pack() { return pack; }, get code() { return packCode; }, requestPack,
    setLanguage, currentLanguage, isPackReady, uiText, refreshDatabase,
  };
})();
