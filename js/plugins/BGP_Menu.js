//=============================================================================
// BGP_Menu.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Simple game menu: Items, Settings, Save, Quit; the party by name; one list of items.
 * @author Bible Games Project
 *
 * @help
 * Needs BGP_Translate and BGP_Frontend (above it in the plugin list); uses BGP_Guide
 * for the current mission when it is there.
 *
 * - The menu (Escape, right click, the menu button): four big buttons on the left
 *   (Items, Settings, Save, Quit) and, on the right, who is in the party (face and
 *   name only: no life, marks or levels), where you are, the current mission and the
 *   money.
 * - Items: everything you carry in one list (no Field / Battle / ... tabs), with its
 *   description below. Things that can be used from here (the map of Israel) show a
 *   "Use" label; the rest can only be looked at, so tapping them makes no noise and
 *   nothing is spent by mistake.
 * - Quit asks first, then goes back to the title screen.
 */

(() => {
  "use strict";

  //---------------------------------------------------------------------------
  // Texts
  //---------------------------------------------------------------------------
  const KEYS = ["use", "nothing", "quitAsk", "here"];
  const TEXTS = {
    en: ["Use", "You are not carrying anything yet.", "Go back to the title screen? Anything you have not saved will be lost.", "Location"],
    es: ["Usar", "Todavía no llevas nada.", "¿Volver a la pantalla de título? Se perderá lo que no hayas guardado.", "Lugar"],
    ca: ["Fer servir", "Encara no portes res.", "Tornar a la pantalla de títol? Es perdrà el que no hagis desat.", "Lloc"],
    fr: ["Utiliser", "Tu ne portes encore rien.", "Revenir à l'écran titre ? Ce qui n'est pas sauvegardé sera perdu.", "Lieu"],
    de: ["Benutzen", "Du trägst noch nichts bei dir.", "Zurück zum Titelbildschirm? Was nicht gespeichert ist, geht verloren.", "Ort"],
    it: ["Usa", "Non porti ancora niente.", "Tornare alla schermata del titolo? Ciò che non hai salvato andrà perso.", "Luogo"],
    "pt-BR": ["Usar", "Você ainda não carrega nada.", "Voltar à tela de título? O que não foi salvo será perdido.", "Lugar"],
    pl: ["Użyj", "Nie masz jeszcze niczego przy sobie.", "Wrócić do ekranu tytułowego? Niezapisane postępy przepadną.", "Miejsce"],
    ru: ["Использовать", "У тебя пока ничего нет.", "Вернуться на титульный экран? Всё несохранённое будет потеряно.", "Место"],
    ja: ["使う", "まだ何も持っていません。", "タイトル画面に戻りますか？セーブしていない進行は失われます。", "場所"],
    ko: ["사용", "아직 가진 것이 없습니다.", "타이틀 화면으로 돌아갈까요? 저장하지 않은 진행은 사라집니다.", "장소"],
    tr: ["Kullan", "Henüz yanında hiçbir şey yok.", "Başlık ekranına dönülsün mü? Kaydedilmeyenler kaybolur.", "Yer"],
    ar: ["استخدام", "لا تحمل شيئًا بعد.", "العودة إلى شاشة العنوان؟ سيضيع كل ما لم تحفظه.", "المكان"],
    "zh-Hans": ["使用", "你还没有携带任何东西。", "返回标题画面吗？未保存的进度将会丢失。", "地点"],
  };
  const current = () => (window.BGP_Translate ? BGP_Translate.currentLanguage() : "en");
  const T = key => {
    const t = TEXTS[current()] || TEXTS.en;
    return t[KEYS.indexOf(key)] || TEXTS.en[KEYS.indexOf(key)];
  };
  const F = key => (window.BGP_Frontend ? BGP_Frontend.L(key) : key);
  const isRtl = () => current() === "ar";
  // (as the engine does in messages: without it, a full stop at the end of Arabic text
  // shows on the wrong side)
  const bidi = s => (isRtl() && s ? "\u202B" + s : s);

  const CREAM = "#f3e6c8", GOLD = "#f0c75e", SOFT = "#cfc6b4";
  const ICONS = { item: 208, options: 83, save: 189, gameEnd: 187, place: 191, mission: 190, gold: 314 };

  //---------------------------------------------------------------------------
  // Drawing helpers
  //---------------------------------------------------------------------------
  function roundRect(bitmap, x, y, w, h, r, color) {
    const c = bitmap.context;
    c.save();
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    c.fill();
    c.restore();
    bitmap._baseTexture.update();
  }

  function heading(text, y) {
    const w = Graphics.boxWidth, size = 40;
    const sprite = new Sprite(new Bitmap(w, size + 24));
    const b = sprite.bitmap;
    b.fontFace = $gameSystem.mainFontFace();
    b.fontSize = size;
    b.textColor = CREAM;
    b.outlineColor = "rgba(0, 0, 0, 0.8)";
    b.outlineWidth = 6;
    b.drawText(text, 0, 0, w, size + 24, "center");
    sprite.x = (Graphics.width - w) / 2;
    sprite.y = (Graphics.height - Graphics.boxHeight) / 2 + y;
    return sprite;
  }

  // Splits a text into lines that fit (between words; inside words for CJK).
  function wrap(win, text, width) {
    const fits = s => win.textWidth(s) <= width;
    if (fits(text)) return [text];
    const tokens = [];
    for (const w of text.split(/(?<=\s)/)) {
      if (fits(w)) tokens.push(w);
      else tokens.push(...Array.from(w));
    }
    const lines = [];
    let line = "";
    for (const t of tokens) {
      if (line && !fits((line + t).trimEnd())) { lines.push(line.trimEnd()); line = t.trimStart(); }
      else line += t;
    }
    if (line) lines.push(line.trimEnd());
    return lines;
  }

  //---------------------------------------------------------------------------
  // The menu
  //---------------------------------------------------------------------------
  let lastCommand = "item";
  const _Window_MenuCommand_initCommandPosition = Window_MenuCommand.initCommandPosition;
  Window_MenuCommand.initCommandPosition = function() {
    _Window_MenuCommand_initCommandPosition.call(this);
    lastCommand = "item";
  };

  function Window_BgpMenuCommand() { this.initialize(...arguments); }
  Window_BgpMenuCommand.prototype = Object.create(Window_Command.prototype);
  Window_BgpMenuCommand.prototype.constructor = Window_BgpMenuCommand;
  Window_BgpMenuCommand.ROW = 84;
  Window_BgpMenuCommand.prototype.itemHeight = function() { return Window_BgpMenuCommand.ROW; };
  Window_BgpMenuCommand.prototype.makeCommandList = function() {
    this.addCommand(TextManager.item, "item", $gameParty.exists());
    this.addCommand(F("settings"), "options");
    this.addCommand(TextManager.save, "save", $gameSystem.isSaveEnabled());
    this.addCommand(TextManager.gameEnd, "gameEnd");
  };
  Window_BgpMenuCommand.prototype.drawItem = function(index) {
    const rect = this.itemLineRect(index);
    const icon = ICONS[this.commandSymbol(index)];
    const iw = ImageManager.iconWidth, gap = 18;
    this.resetTextColor();
    this.changePaintOpacity(this.isCommandEnabled(index));
    this.contents.fontSize = 30;
    const iy = rect.y + (rect.height - ImageManager.iconHeight) / 2;
    if (isRtl()) {
      this.drawIcon(icon, rect.x + rect.width - iw - 6, iy);
      this.drawText(this.commandName(index), rect.x, rect.y, rect.width - iw - gap - 6, "right");
    } else {
      this.drawIcon(icon, rect.x + 6, iy);
      this.drawText(this.commandName(index), rect.x + iw + gap + 6, rect.y, rect.width - iw - gap - 6);
    }
    this.contents.fontSize = $gameSystem.mainFontSize();
    this.changePaintOpacity(true);
  };

  // Who is in the party, where, what to do next, and the money.
  function Window_BgpMenuInfo() { this.initialize(...arguments); }
  Window_BgpMenuInfo.prototype = Object.create(Window_Base.prototype);
  Window_BgpMenuInfo.prototype.constructor = Window_BgpMenuInfo;
  Window_BgpMenuInfo.prototype.initialize = function(rect) {
    Window_Base.prototype.initialize.call(this, rect);
    this._pending = 0;
    this.refresh();
  };

  Window_BgpMenuInfo.prototype.infoLines = function() {
    const lines = [];
    const place = $gameMap.displayName();
    if (place) lines.push({ icon: ICONS.place, text: bidi(place) });
    if (window.BGP_Guide && BGP_Guide.missionText) {
      const step = BGP_Guide.currentStep();
      const text = step ? BGP_Guide.missionText(step) : "";
      if (text) lines.push({ icon: ICONS.mission, text: bidi(text), color: GOLD });
    }
    lines.push({ icon: ICONS.gold, text: bidi($gameParty.gold() + " " + TextManager.currencyUnit) });
    return lines;
  };

  Window_BgpMenuInfo.prototype.refresh = function() {
    this.contents.clear();
    const members = $gameParty.members();
    const lines = this.infoLines();
    const iw = ImageManager.iconWidth;
    // the text lines first, from the bottom up, so the party gets what is left
    const textW = this.innerWidth - iw - 14;
    this.contents.fontSize = 24;
    const rows = [];
    for (const l of lines) {
      const parts = wrap(this, l.text, textW).slice(0, 2);
      rows.push({ ...l, parts });
    }
    const textH = rows.reduce((s, r) => s + r.parts.length * 32 + 8, 0);
    const partyH = this.innerHeight - textH - 22;
    this.drawParty(members, 0, 0, this.innerWidth, partyH);
    // a thin line between the party and the rest
    const ly = partyH + 8;
    this.contents.fillRect(8, ly, this.innerWidth - 16, 2, "rgba(243, 230, 200, 0.25)");
    let y = ly + 12;
    for (const r of rows) {
      const ix = isRtl() ? this.innerWidth - iw : 0;
      this.drawIcon(r.icon, ix, y + (r.parts.length > 1 ? 16 : 0));
      this.changeTextColor(r.color || CREAM);
      for (const p of r.parts) {
        this.drawText(p, isRtl() ? 0 : iw + 14, y - 2, textW, isRtl() ? "right" : "left");
        y += 32;
      }
      y += 8;
    }
    this.resetTextColor();
    this.contents.fontSize = $gameSystem.mainFontSize();
  };

  // Faces in a row (two rows for a big party), each with its name below.
  Window_BgpMenuInfo.prototype.drawParty = function(members, x, y, w, h) {
    const n = members.length;
    if (!n) return;
    const twoRows = n > 6;
    const cols = twoRows ? Math.ceil(n / 2) : n, rowsN = twoRows ? 2 : 1;
    const gap = 14, nameH = n > 3 ? 34 : 40;
    const size = Math.max(48, Math.min(144, Math.floor((w - (cols - 1) * gap) / cols) - 8,
      Math.floor(h / rowsN) - nameH - 8));
    const cellW = Math.min(Math.floor((w - (cols - 1) * gap) / cols), size + 120);
    const cellH = size + nameH + 8;
    const top = y + Math.max(0, Math.floor((h - rowsN * cellH) / 2));
    members.forEach((actor, i) => {
      const row = Math.floor(i / cols), col = i % cols;
      const inRow = row === rowsN - 1 ? n - row * cols : cols;
      const rowW = inRow * cellW + (inRow - 1) * gap;
      let cx = x + Math.floor((w - rowW) / 2) + col * (cellW + gap);
      if (isRtl()) cx = x + w - (cx - x) - cellW;
      const cy = top + row * cellH;
      const fx = cx + Math.floor((cellW - size) / 2);
      roundRect(this.contents, fx - 4, cy - 4, size + 8, size + 8, 10, "rgba(0, 0, 0, 0.35)");
      this.drawPortrait(actor, fx, cy, size);
      this.contents.fontSize = n > 3 ? 20 : 26;
      this.changeTextColor(CREAM);
      this.drawText(actor.name(), cx - 6, cy + size + 4, cellW + 12, "center");
    });
    this.resetTextColor();
  };

  // The face; for those without one, the figure seen from the front.
  Window_BgpMenuInfo.prototype.drawPortrait = function(actor, x, y, size) {
    const faceName = actor.faceName(), charName = actor.characterName();
    const ctx = this.contents.context;
    if (faceName) {
      const bitmap = ImageManager.loadFace(faceName);
      if (!bitmap.isReady()) return this.later(bitmap);
      const pw = ImageManager.faceWidth, ph = ImageManager.faceHeight, i = actor.faceIndex();
      this.contents.blt(bitmap, (i % 4) * pw, Math.floor(i / 4) * ph, pw, ph, x, y, size, size);
    } else if (charName) {
      const bitmap = ImageManager.loadCharacter(charName);
      if (!bitmap.isReady()) return this.later(bitmap);
      const big = ImageManager.isBigCharacter(charName);
      const pw = bitmap.width / (big ? 3 : 12), ph = bitmap.height / (big ? 4 : 8);
      const n = actor.characterIndex();
      const sx = ((big ? 0 : (n % 4) * 3) + 1) * pw, sy = (big ? 0 : Math.floor(n / 4) * 4) * ph;
      const scale = Math.min(size / pw, size / ph, 3);
      const dw = Math.round(pw * scale), dh = Math.round(ph * scale);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      this.contents.blt(bitmap, sx, sy, pw, ph, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      ctx.restore();
    } else {
      const name = actor.name();
      this.contents.fontSize = Math.floor(size * 0.5);
      this.changeTextColor(SOFT);
      this.drawText(name ? Array.from(name)[0] : "?", x, y + size / 2 - this.lineHeight() / 2, size, "center");
    }
  };
  Window_BgpMenuInfo.prototype.later = function(bitmap) {
    if (bitmap._bgpWaiting) return;
    bitmap._bgpWaiting = true;
    bitmap.addLoadListener(() => { bitmap._bgpWaiting = false; if (!this._destroyed) this.refresh(); });
  };
  Window_BgpMenuInfo.prototype.destroy = function(options) {
    this._destroyed = true;
    Window_Base.prototype.destroy.call(this, options);
  };

  // Quit: asks first.
  function Window_BgpQuit() { this.initialize(...arguments); }
  Window_BgpQuit.prototype = Object.create(Window_Command.prototype);
  Window_BgpQuit.prototype.constructor = Window_BgpQuit;
  Window_BgpQuit.prototype.initialize = function(rect, question) {
    this._question = question;
    Window_Command.prototype.initialize.call(this, rect);
  };
  Window_BgpQuit.prototype.questionHeight = function() { return this._questionLines * 34 + 20; };
  Window_BgpQuit.prototype.makeCommandList = function() {
    this.addCommand(TextManager.toTitle, "toTitle");
    this.addCommand(TextManager.cancel, "cancel");
  };
  Window_BgpQuit.prototype.itemHeight = function() { return 60; };
  Window_BgpQuit.prototype.maxCols = function() { return 2; };
  Window_BgpQuit.prototype.itemRect = function(index) {
    const rect = Window_Command.prototype.itemRect.call(this, index);
    rect.y += this.questionHeight();
    return rect;
  };
  Window_BgpQuit.prototype.refresh = function() {
    this.contents.fontSize = 24;
    this._lines = wrap(this, this._question, this.innerWidth - 16).map(bidi);
    this._questionLines = this._lines.length;
    this.contents.fontSize = $gameSystem.mainFontSize();
    Window_Command.prototype.refresh.call(this);
    this.contents.fontSize = 24;
    this.changeTextColor(CREAM);
    this._lines.forEach((l, i) => this.drawText(l, 8, 6 + i * 34, this.innerWidth - 16, "center"));
    this.resetTextColor();
    this.contents.fontSize = $gameSystem.mainFontSize();
  };
  Window_BgpQuit.prototype.itemTextAlign = function() { return "center"; };

  function Scene_BgpMenu() { this.initialize(...arguments); }
  Scene_BgpMenu.prototype = Object.create(Scene_MenuBase.prototype);
  Scene_BgpMenu.prototype.constructor = Scene_BgpMenu;
  Scene_BgpMenu.prototype.helpAreaHeight = function() { return 0; };
  Scene_BgpMenu.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    const rows = 4, pad = $gameSystem.windowPadding();
    const cw = 360, iw = 700, gap = 24;
    const h = Math.max(rows * Window_BgpMenuCommand.ROW + pad * 2, 380);
    const x0 = Math.floor((Graphics.boxWidth - cw - gap - iw) / 2);
    const y0 = Math.floor((Graphics.boxHeight - h) / 2) + 16;
    const cy = y0 + Math.floor((h - rows * Window_BgpMenuCommand.ROW - pad * 2) / 2);
    const commandX = isRtl() ? x0 + iw + gap : x0, infoX = isRtl() ? x0 : x0 + cw + gap;
    this._commandWindow = new Window_BgpMenuCommand(
      new Rectangle(commandX, cy, cw, rows * Window_BgpMenuCommand.ROW + pad * 2));
    this._commandWindow.setHandler("item", () => this.open(Scene_Item));
    this._commandWindow.setHandler("options", () => this.open(Scene_Options));
    this._commandWindow.setHandler("save", () => this.open(Scene_Save));
    this._commandWindow.setHandler("gameEnd", this.askQuit.bind(this));
    this._commandWindow.setHandler("cancel", this.popScene.bind(this));
    this._commandWindow.selectSymbol(lastCommand);
    if (this._commandWindow.index() < 0) this._commandWindow.select(0);
    this.addWindow(this._commandWindow);
    this._infoWindow = new Window_BgpMenuInfo(new Rectangle(infoX, y0, iw, h));
    this.addWindow(this._infoWindow);
    // the question before quitting, hidden until then
    const qw = 640;
    this._quitWindow = new Window_BgpQuit(new Rectangle((Graphics.boxWidth - qw) / 2, 0, qw, 200), T("quitAsk"));
    const qh = this._quitWindow.questionHeight() + 60 + pad * 2;
    this._quitWindow.move((Graphics.boxWidth - qw) / 2, (Graphics.boxHeight - qh) / 2, qw, qh);
    this._quitWindow.createContents();
    this._quitWindow.refresh();
    this._quitWindow.setHandler("toTitle", this.toTitle.bind(this));
    this._quitWindow.setHandler("cancel", this.cancelQuit.bind(this));
    this._quitWindow.deactivate();
    this._quitWindow.backOpacity = 240;
    this._quitWindow.openness = 0;
    this.addWindow(this._quitWindow);
  };
  Scene_BgpMenu.prototype.open = function(sceneClass) {
    lastCommand = this._commandWindow.currentSymbol();
    SceneManager.push(sceneClass);
  };
  Scene_BgpMenu.prototype.askQuit = function() {
    lastCommand = "gameEnd";
    this._quitWindow.select(1);
    this._quitWindow.open();
    this._quitWindow.activate();
  };
  Scene_BgpMenu.prototype.cancelQuit = function() {
    this._quitWindow.close();
    this._quitWindow.deactivate();
    this._commandWindow.activate();
  };
  Scene_BgpMenu.prototype.toTitle = function() {
    this.fadeOutAll();
    SceneManager.goto(Scene_Title);
    Window_MenuCommand.initCommandPosition();
  };
  // the corner button closes the question first
  const _createCancelButton = Scene_MenuBase.prototype.createCancelButton;
  Scene_BgpMenu.prototype.createCancelButton = function() {
    _createCancelButton.call(this);
    if (this._cancelButton) {
      this._cancelButton.setClickHandler(() => {
        if (this._quitWindow && this._quitWindow.active) this._quitWindow.processCancel();
        else this.popScene();
      });
    }
  };

  window.Scene_Menu = Scene_BgpMenu;

  //---------------------------------------------------------------------------
  // Items: one list
  //---------------------------------------------------------------------------
  const isUsable = item =>
    DataManager.isItem(item) && item.effects.some(e => e.code === Game_Action.EFFECT_COMMON_EVENT) &&
    $gameParty.canUse(item);

  function Window_BgpItems() { this.initialize(...arguments); }
  Window_BgpItems.prototype = Object.create(Window_Selectable.prototype);
  Window_BgpItems.prototype.constructor = Window_BgpItems;
  Window_BgpItems.prototype.initialize = function(rect) {
    Window_Selectable.prototype.initialize.call(this, rect);
    this._data = [];
    this.refresh();
  };
  Window_BgpItems.prototype.maxCols = function() { return 2; };
  Window_BgpItems.prototype.colSpacing = function() { return 16; };
  Window_BgpItems.prototype.itemHeight = function() { return 60; };
  Window_BgpItems.prototype.maxItems = function() { return this._data.length; };
  // right to left: the first column on the right
  Window_BgpItems.prototype.itemRect = function(index) {
    const rect = Window_Selectable.prototype.itemRect.call(this, index);
    if (isRtl()) rect.x = this.innerWidth - rect.x - rect.width;
    return rect;
  };
  Window_BgpItems.prototype.item = function() { return this._data[this.index()] || null; };
  Window_BgpItems.prototype.isCurrentItemEnabled = function() { return isUsable(this.item()); };
  Window_BgpItems.prototype.makeItemList = function() {
    this._data = $gameParty.allItems().filter(item => item && item.name && !/^\s*-{2,}/.test(item.name));
  };
  Window_BgpItems.prototype.refresh = function() {
    this.makeItemList();
    Window_Selectable.prototype.refresh.call(this);
    if (!this._data.length) {
      this.contents.fontSize = 26;
      this.changeTextColor(SOFT);
      this.drawText(bidi(T("nothing")), 0, this.innerHeight / 2 - 30, this.innerWidth, "center");
      this.resetTextColor();
      this.contents.fontSize = $gameSystem.mainFontSize();
    }
  };
  Window_BgpItems.prototype.drawItem = function(index) {
    const item = this._data[index];
    if (!item) return;
    const rect = this.itemLineRect(index);
    const iw = ImageManager.iconWidth, iy = rect.y + (rect.height - ImageManager.iconHeight) / 2;
    const count = $gameParty.numItems(item);
    const usable = isUsable(item);
    this.contents.fontSize = 22;
    const badgeW = usable ? Math.max(72, this.textWidth(T("use")) + 28) : 0;
    const countW = count > 1 ? this.textWidth("×" + count) + 10 : 0;
    const right = badgeW + countW + (badgeW || countW ? 8 : 0);
    const rtl = isRtl();
    // the "Use" label, then the number when there is more than one
    if (usable) {
      const bx = rtl ? rect.x : rect.x + rect.width - badgeW, by = rect.y + (rect.height - 34) / 2;
      roundRect(this.contents, bx, by, badgeW, 34, 17, "#3fa66b");
      this.changeTextColor("#f5f1e6");
      this.drawText(T("use"), bx, by - 1, badgeW, "center");
    }
    if (count > 1) {
      this.changeTextColor(SOFT);
      const cx = rtl ? rect.x + badgeW + (badgeW ? 8 : 0) : rect.x + rect.width - badgeW - (badgeW ? 8 : 0) - countW;
      this.drawText("×" + count, cx, rect.y, countW, rtl ? "left" : "right");
    }
    this.contents.fontSize = 26;
    this.changeTextColor(CREAM);
    if (rtl) {
      this.drawIcon(item.iconIndex, rect.x + rect.width - iw - 4, iy);
      this.drawText(item.name, rect.x + right, rect.y, rect.width - right - iw - 16, "right");
    } else {
      this.drawIcon(item.iconIndex, rect.x + 4, iy);
      this.drawText(item.name, rect.x + iw + 16, rect.y, rect.width - right - iw - 16);
    }
    this.resetTextColor();
    this.contents.fontSize = $gameSystem.mainFontSize();
  };
  // Things that cannot be used are only looked at: no buzz, nothing happens.
  Window_BgpItems.prototype.processOk = function() {
    if (this.isCurrentItemEnabled()) Window_Selectable.prototype.processOk.call(this);
  };
  Window_BgpItems.prototype.updateHelp = function() {
    const item = this.item();
    this._helpWindow.setText(item ? item.description : "");
  };

  // The description below the list, wrapped to fit.
  function Window_BgpItemHelp() { this.initialize(...arguments); }
  Window_BgpItemHelp.prototype = Object.create(Window_Help.prototype);
  Window_BgpItemHelp.prototype.constructor = Window_BgpItemHelp;
  Window_BgpItemHelp.prototype.refresh = function() {
    this.contents.clear();
    this.contents.fontSize = 24;
    const text = String(this._text || "").replace(/\\[A-Za-z]+\[[^\]]*\]/g, "");
    const lines = [];
    for (const para of text.split("\n")) lines.push(...wrap(this, para, this.innerWidth - 8).map(bidi));
    const shown = lines.slice(0, Math.floor(this.innerHeight / 32));
    const top = Math.floor((this.innerHeight - shown.length * 32) / 2) - 2;
    this.changeTextColor(CREAM);
    shown.forEach((l, i) => this.drawText(l, 4, top + i * 32, this.innerWidth - 8, isRtl() ? "right" : "left"));
    this.resetTextColor();
    this.contents.fontSize = $gameSystem.mainFontSize();
  };

  function Scene_BgpItems() { this.initialize(...arguments); }
  Scene_BgpItems.prototype = Object.create(Scene_MenuBase.prototype);
  Scene_BgpItems.prototype.constructor = Scene_BgpItems;
  Scene_BgpItems.prototype.helpAreaHeight = function() { return 0; };
  Scene_BgpItems.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    const ww = 1080, x = (Graphics.boxWidth - ww) / 2;
    const top = 84, helpH = 120, bottom = 16, gap = 10;
    const listH = Graphics.boxHeight - top - helpH - gap - bottom;
    this._helpWindow = new Window_BgpItemHelp(new Rectangle(x, top + listH + gap, ww, helpH));
    this.addWindow(this._helpWindow);
    this._itemWindow = new Window_BgpItems(new Rectangle(x, top, ww, listH));
    this._itemWindow.setHelpWindow(this._helpWindow);
    this._itemWindow.setHandler("ok", this.onUse.bind(this));
    this._itemWindow.setHandler("cancel", this.popScene.bind(this));
    this.addWindow(this._itemWindow);
    if (this._itemWindow.maxItems()) this._itemWindow.select(0);
    this._itemWindow.activate();
    this.addChild(heading(TextManager.item, 20));
  };
  Scene_BgpItems.prototype.onUse = function() {
    const item = this._itemWindow.item();
    const user = $gameParty.movableMembers()[0] || $gameParty.leader();
    if (item && user && isUsable(item)) {
      SoundManager.playUseItem();
      const action = new Game_Action(user);
      action.setItemObject(item);
      user.useItem(item);
      action.applyGlobal();
      this._itemWindow.refresh();
    }
    if ($gameTemp.isCommonEventReserved()) SceneManager.goto(Scene_Map);
    else this._itemWindow.activate();
  };

  window.Scene_Item = Scene_BgpItems;

  // (the shop uses the same look: BGP_Shop)
  window.BGP_Menu = { Scene_BgpMenu, Scene_BgpItems, Window_BgpItemHelp, wrap, roundRect, heading };
})();
