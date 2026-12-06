//=============================================================================
// BGP_Shop.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Simple shop: the list of goods works at once (no "Buy" button first), only name, price and how many you have.
 * @author Bible Games Project
 *
 * @help
 * Needs BGP_Menu (above it in the plugin list): it uses its look.
 *
 * Replaces the shop screen of the "Shop Processing" event command (the events are not
 * changed: the same goods, prices and "purchase only" setting):
 * - The goods can be chosen at once: no Buy / Sell / Exit row to press first.
 * - Two tabs at the top, Buy and Sell (Sell only when the shop buys too), switched by
 *   tapping them or with left / right, and the money.
 * - Each row: the thing, how many you have and the price. No battle data (max life,
 *   type, speed, hits...). The description below.
 * - Choosing one opens a small box: how many (- and + when more than one makes sense),
 *   the total, and Buy / Cancel.
 * - Tools, clothes and key items are bought once: when you already have one the row
 *   says so. Key items are not offered for sale.
 */

(() => {
  "use strict";

  const M = window.BGP_Menu;
  if (!M) return;

  //---------------------------------------------------------------------------
  // Texts
  //---------------------------------------------------------------------------
  const KEYS = ["nothingSell", "haveIt", "total"];
  const TEXTS = {
    en: ["You have nothing to sell.", "You have it", "Total"],
    es: ["No tienes nada para vender.", "Ya lo tienes", "Total"],
    ca: ["No tens res per vendre.", "Ja el tens", "Total"],
    fr: ["Tu n'as rien à vendre.", "Déjà à toi", "Total"],
    de: ["Du hast nichts zu verkaufen.", "Hast du schon", "Gesamt"],
    it: ["Non hai niente da vendere.", "Ce l'hai già", "Totale"],
    "pt-BR": ["Você não tem nada para vender.", "Você já tem", "Total"],
    pl: ["Nie masz nic do sprzedania.", "Już masz", "Razem"],
    ru: ["Тебе нечего продать.", "Уже есть", "Итого"],
    ja: ["売れる物を持っていません。", "持っています", "合計"],
    ko: ["팔 물건이 없습니다.", "이미 있음", "합계"],
    tr: ["Satacak bir şeyin yok.", "Sende var", "Toplam"],
    ar: ["ليس لديك شيء لتبيعه.", "لديك منه", "المجموع"],
    "zh-Hans": ["你没有可以卖的东西。", "已拥有", "合计"],
  };
  const current = () => (window.BGP_Translate ? BGP_Translate.currentLanguage() : "en");
  const T = key => {
    const t = TEXTS[current()] || TEXTS.en;
    return t[KEYS.indexOf(key)] || TEXTS.en[KEYS.indexOf(key)];
  };
  const isRtl = () => current() === "ar";
  const bidi = s => (isRtl() && s ? "\u202B" + s : s);

  const CREAM = "#f3e6c8", GOLD = "#f0c75e", SOFT = "#cfc6b4", GREEN = "#3fa66b", DARK = "#2a2116";
  const GOLD_ICON = 314;
  const money = n => n + " " + TextManager.currencyUnit;

  // Tools, clothes and key items: one is enough.
  const keepOne = item =>
    DataManager.isWeapon(item) || DataManager.isArmor(item) || (DataManager.isItem(item) && item.itypeId === 2);
  const owned = item => $gameParty.numItems(item);
  const hasOne = item => $gameParty.hasItem(item, true);
  const canSell = item =>
    item && Math.floor(item.price / 2) > 0 && item.name && !/^\s*-{2,}/.test(item.name) &&
    !(DataManager.isItem(item) && item.itypeId === 2);

  // How many can be bought or sold now.
  function maxCount(mode, item, price) {
    if (mode === "sell") return owned(item);
    const room = keepOne(item) ? (hasOne(item) ? 0 : 1) : $gameParty.maxItems(item) - owned(item);
    return price > 0 ? Math.max(0, Math.min(room, Math.floor($gameParty.gold() / price))) : Math.max(0, room);
  }

  // Where the touch is, inside a window's contents.
  function localTouch(win) {
    const p = win.worldTransform.applyInverse(new Point(TouchInput.x, TouchInput.y));
    return { x: p.x - win.padding, y: p.y - win.padding };
  }
  const inside = (p, r) => p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height;

  //---------------------------------------------------------------------------
  // Top bar: the Buy / Sell tabs and the money
  //---------------------------------------------------------------------------
  function Window_BgpShopBar() { this.initialize(...arguments); }
  Window_BgpShopBar.prototype = Object.create(Window_Base.prototype);
  Window_BgpShopBar.prototype.constructor = Window_BgpShopBar;
  Window_BgpShopBar.prototype.initialize = function(rect, modes) {
    Window_Base.prototype.initialize.call(this, rect);
    this._modes = modes;
    this._mode = modes[0];
    this.refresh();
  };
  Window_BgpShopBar.prototype.setMode = function(mode) {
    this._mode = mode;
    this.refresh();
  };
  Window_BgpShopBar.prototype.tabRect = function(i) {
    const w = 210, h = this.innerHeight - 4, gap = 12;
    const x = isRtl() ? this.innerWidth - (i + 1) * w - i * gap : i * (w + gap);
    return new Rectangle(x, 2, w, h);
  };
  Window_BgpShopBar.prototype.tabAt = function(p) {
    return this._modes.findIndex((m, i) => inside(p, this.tabRect(i)));
  };
  Window_BgpShopBar.prototype.refresh = function() {
    this.contents.clear();
    this.contents.fontSize = 26;
    this._modes.forEach((mode, i) => {
      const r = this.tabRect(i), on = mode === this._mode;
      M.roundRect(this.contents, r.x, r.y, r.width, r.height, r.height / 2, on ? GOLD : "rgba(0, 0, 0, 0.35)");
      this.changeTextColor(on ? DARK : CREAM);
      this.contents.outlineWidth = on ? 0 : 3;
      const text = mode === "buy" ? TextManager.buy : TextManager.sell;
      this.drawText(text, r.x, r.y + (r.height - this.lineHeight()) / 2, r.width, "center");
    });
    this.contents.outlineWidth = 3;
    // the money
    const text = bidi(money($gameParty.gold()));
    const tw = this.textWidth(text), iw = ImageManager.iconWidth;
    const iy = (this.innerHeight - ImageManager.iconHeight) / 2, ty = (this.innerHeight - this.lineHeight()) / 2;
    this.changeTextColor(CREAM);
    if (isRtl()) {
      this.drawText(text, 0, ty, tw + 4);
      this.drawIcon(GOLD_ICON, tw + 14, iy);
    } else {
      this.drawIcon(GOLD_ICON, this.innerWidth - tw - iw - 14, iy);
      this.drawText(text, this.innerWidth - tw - 4, ty, tw + 4, "right");
    }
    this.resetTextColor();
    this.contents.fontSize = $gameSystem.mainFontSize();
  };

  //---------------------------------------------------------------------------
  // The list: name, how many you have, price
  //---------------------------------------------------------------------------
  function Window_BgpShopList() { this.initialize(...arguments); }
  Window_BgpShopList.prototype = Object.create(Window_Selectable.prototype);
  Window_BgpShopList.prototype.constructor = Window_BgpShopList;
  Window_BgpShopList.prototype.initialize = function(rect, goods) {
    Window_Selectable.prototype.initialize.call(this, rect);
    this._goods = goods;
    this._mode = "buy";
    this._data = [];
    this.refresh();
  };
  Window_BgpShopList.prototype.setMode = function(mode) {
    this._mode = mode;
    this.refresh();
  };
  Window_BgpShopList.prototype.mode = function() { return this._mode; };
  Window_BgpShopList.prototype.itemHeight = function() { return 58; };
  Window_BgpShopList.prototype.maxItems = function() { return this._data.length; };
  Window_BgpShopList.prototype.entry = function() { return this._data[this.index()] || null; };
  Window_BgpShopList.prototype.item = function() { const e = this.entry(); return e ? e.item : null; };
  Window_BgpShopList.prototype.isEnabled = function(e) {
    return !!e && maxCount(this._mode, e.item, e.price) > 0;
  };
  Window_BgpShopList.prototype.isCurrentItemEnabled = function() { return this.isEnabled(this.entry()); };
  Window_BgpShopList.prototype.makeItemList = function() {
    if (this._mode === "buy") {
      const lists = [$dataItems, $dataWeapons, $dataArmors];
      this._data = [];
      for (const g of this._goods) {
        const item = lists[g[0]] && lists[g[0]][g[1]];
        if (item) this._data.push({ item, price: g[2] === 0 ? item.price : g[3] });
      }
    } else {
      this._data = $gameParty.allItems().filter(canSell).map(item => ({ item, price: Math.floor(item.price / 2) }));
    }
  };
  Window_BgpShopList.prototype.refresh = function() {
    this.makeItemList();
    Window_Selectable.prototype.refresh.call(this);
    if (!this._data.length) {
      this.contents.fontSize = 26;
      this.changeTextColor(SOFT);
      this.drawText(bidi(T("nothingSell")), 0, this.innerHeight / 2 - 30, this.innerWidth, "center");
      this.resetTextColor();
      this.contents.fontSize = $gameSystem.mainFontSize();
    }
  };
  Window_BgpShopList.prototype.drawItem = function(index) {
    const e = this._data[index];
    if (!e) return;
    const { item, price } = e;
    const rect = this.itemLineRect(index);
    const rtl = isRtl(), iw = ImageManager.iconWidth;
    const iy = rect.y + (rect.height - ImageManager.iconHeight) / 2;
    const enabled = this.isEnabled(e);
    // right side: the price, or "you have it" for what is bought once
    this.contents.fontSize = 24;
    const have = this._mode === "buy" && keepOne(item) && hasOne(item);
    const right = have ? T("haveIt") : money(price);
    const rightW = Math.max(150, this.textWidth(right) + 28);
    const count = owned(item);
    const countText = !have && count > 0 ? TextManager.possession + " " + count : "";
    const countW = countText ? this.textWidth(countText) + 24 : 0;
    const rx = rtl ? rect.x : rect.x + rect.width - rightW;
    if (have) {
      const by = rect.y + (rect.height - 34) / 2;
      M.roundRect(this.contents, rx, by, rightW, 34, 17, GREEN);
      this.changeTextColor("#f5f1e6");
      this.drawText(right, rx, by - 1, rightW, "center");
    } else {
      this.changePaintOpacity(enabled);
      this.changeTextColor(GOLD);
      this.drawText(bidi(right), rx, rect.y, rightW, rtl ? "left" : "right");
    }
    if (countText) {
      this.changePaintOpacity(true);
      this.changeTextColor(SOFT);
      const cx = rtl ? rect.x + rightW : rect.x + rect.width - rightW - countW;
      this.drawText(bidi(countText), cx, rect.y, countW, "center");
    }
    // the thing
    this.changePaintOpacity(enabled || have);
    this.contents.fontSize = 26;
    this.changeTextColor(CREAM);
    const nameW = rect.width - rightW - countW - iw - 20;
    if (rtl) {
      this.drawIcon(item.iconIndex, rect.x + rect.width - iw - 4, iy);
      this.drawText(item.name, rect.x + rightW + countW, rect.y, nameW, "right");
    } else {
      this.drawIcon(item.iconIndex, rect.x + 4, iy);
      this.drawText(item.name, rect.x + iw + 16, rect.y, nameW);
    }
    this.changePaintOpacity(true);
    this.resetTextColor();
    this.contents.fontSize = $gameSystem.mainFontSize();
  };
  Window_BgpShopList.prototype.updateHelp = function() {
    const item = this.item();
    this._helpWindow.setText(item ? item.description : "");
  };

  //---------------------------------------------------------------------------
  // How many: - / + , the total, Buy (or Sell) / Cancel
  //---------------------------------------------------------------------------
  function Window_BgpShopNumber() { this.initialize(...arguments); }
  Window_BgpShopNumber.prototype = Object.create(Window_Base.prototype);
  Window_BgpShopNumber.prototype.constructor = Window_BgpShopNumber;
  Window_BgpShopNumber.WIDTH = 600;
  Window_BgpShopNumber.prototype.initialize = function(rect) {
    Window_Base.prototype.initialize.call(this, rect);
    this.backOpacity = 240;
    this.openness = 0;
    this.deactivate();
    this._handlers = {};
  };
  Window_BgpShopNumber.prototype.setHandler = function(name, fn) { this._handlers[name] = fn; };
  Window_BgpShopNumber.prototype.setup = function(mode, item, price, max) {
    Object.assign(this, { _mode: mode, _item: item, _price: price, _max: max, _number: 1, _skip: 2 });
    const pad = this.padding;
    const h = 54 + (max > 1 ? 84 : 0) + 50 + 76 + pad * 2;
    this.move((Graphics.boxWidth - this.width) / 2, (Graphics.boxHeight - h) / 2, this.width, h);
    this.createContents();
    this.refresh();
    this.open();
    this.activate();
  };
  Window_BgpShopNumber.prototype.number = function() { return this._number; };
  Window_BgpShopNumber.prototype.multi = function() { return this._max > 1; };
  Window_BgpShopNumber.prototype.qtyY = function() { return 54; };
  Window_BgpShopNumber.prototype.totalY = function() { return 54 + (this.multi() ? 84 : 0); };
  Window_BgpShopNumber.prototype.buttonsY = function() { return this.totalY() + 50; };
  Window_BgpShopNumber.prototype.minusRect = function() {
    const cx = this.innerWidth / 2;
    return new Rectangle(cx - 160, this.qtyY() + 6, 64, 64);
  };
  Window_BgpShopNumber.prototype.plusRect = function() {
    const cx = this.innerWidth / 2;
    return new Rectangle(cx + 96, this.qtyY() + 6, 64, 64);
  };
  Window_BgpShopNumber.prototype.buttonRect = function(i) {
    const w = 230, gap = 24, x0 = (this.innerWidth - 2 * w - gap) / 2;
    const first = isRtl() ? 1 - i : i;
    return new Rectangle(x0 + first * (w + gap), this.buttonsY() + 6, w, 58);
  };
  Window_BgpShopNumber.prototype.refresh = function() {
    if (!this._item) return;
    const c = this.contents, w = this.innerWidth;
    c.clear();
    // the thing
    c.fontSize = 28;
    const name = this._item.name, iw = ImageManager.iconWidth;
    const nw = Math.min(this.textWidth(name), w - iw - 30);
    const nx = (w - nw - iw - 12) / 2;
    this.drawIcon(this._item.iconIndex, isRtl() ? nx + nw + 12 : nx, 8);
    this.changeTextColor(CREAM);
    this.drawText(name, isRtl() ? nx : nx + iw + 12, 4, nw + 4);
    // how many
    if (this.multi()) {
      for (const [r, sign, on] of [[this.minusRect(), "−", this._number > 1], [this.plusRect(), "+", this._number < this._max]]) {
        M.roundRect(c, r.x, r.y, r.width, r.height, r.width / 2, on ? "rgba(240, 199, 94, 0.9)" : "rgba(0, 0, 0, 0.35)");
        c.fontSize = 40;
        this.changeTextColor(on ? DARK : SOFT);
        c.outlineWidth = 0;
        this.drawText(sign, r.x, r.y + (r.height - this.lineHeight()) / 2 - 2, r.width, "center");
        c.outlineWidth = 3;
      }
      M.roundRect(c, w / 2 - 80, this.qtyY() + 8, 160, 60, 12, "rgba(0, 0, 0, 0.35)");
      c.fontSize = 36;
      this.changeTextColor(CREAM);
      this.drawText(String(this._number), w / 2 - 80, this.qtyY() + 8 + (60 - this.lineHeight()) / 2, 160, "center");
    }
    // the total
    c.fontSize = 28;
    this.changeTextColor(GOLD);
    const total = bidi(T("total") + ": " + money(this._number * this._price));
    this.drawText(total, 0, this.totalY() + 4, w, "center");
    // the buttons
    c.fontSize = 26;
    const labels = [this._mode === "buy" ? TextManager.buy : TextManager.sell, TextManager.cancel];
    labels.forEach((label, i) => {
      const r = this.buttonRect(i);
      M.roundRect(c, r.x, r.y, r.width, r.height, r.height / 2, i === 0 ? GREEN : "rgba(0, 0, 0, 0.4)");
      this.changeTextColor(i === 0 ? "#f5f1e6" : CREAM);
      this.drawText(label, r.x, r.y + (r.height - this.lineHeight()) / 2, r.width, "center");
    });
    this.resetTextColor();
    c.fontSize = $gameSystem.mainFontSize();
  };
  Window_BgpShopNumber.prototype.change = function(delta) {
    const n = Math.max(1, Math.min(this._max, this._number + delta));
    if (n !== this._number) {
      this._number = n;
      SoundManager.playCursor();
      this.refresh();
    }
  };
  Window_BgpShopNumber.prototype.call = function(name) {
    this.deactivate();
    this.close();
    if (this._handlers[name]) this._handlers[name]();
  };
  Window_BgpShopNumber.prototype.update = function() {
    Window_Base.prototype.update.call(this);
    if (!this.active || !this.isOpen()) return;
    // (the key or tap that opened the box must not also press a button in it)
    if (this._skip > 0) { this._skip--; return; }
    // (- is on the left and + on the right in every language)
    if (this.multi()) {
      if (Input.isRepeated("right")) this.change(1);
      if (Input.isRepeated("left")) this.change(-1);
      if (Input.isRepeated("up")) this.change(10);
      if (Input.isRepeated("down")) this.change(-10);
    }
    if (Input.isTriggered("ok")) return this.call("ok");
    if (Input.isTriggered("cancel") || TouchInput.isCancelled()) {
      SoundManager.playCancel();
      return this.call("cancel");
    }
    if (TouchInput.isTriggered() || TouchInput.isRepeated()) {
      const p = localTouch(this);
      if (this.multi() && inside(p, this.minusRect())) this.change(-1);
      else if (this.multi() && inside(p, this.plusRect())) this.change(1);
      else if (TouchInput.isTriggered()) {
        if (inside(p, this.buttonRect(0))) this.call("ok");
        else if (inside(p, this.buttonRect(1))) { SoundManager.playCancel(); this.call("cancel"); }
      }
    }
  };

  //---------------------------------------------------------------------------
  // The scene
  //---------------------------------------------------------------------------
  function Scene_BgpShop() { this.initialize(...arguments); }
  Scene_BgpShop.prototype = Object.create(Scene_MenuBase.prototype);
  Scene_BgpShop.prototype.constructor = Scene_BgpShop;
  Scene_BgpShop.prototype.prepare = function(goods, purchaseOnly) {
    this._goods = goods;
    this._purchaseOnly = purchaseOnly;
  };
  Scene_BgpShop.prototype.helpAreaHeight = function() { return 0; };
  Scene_BgpShop.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    const ww = 1080, x = (Graphics.boxWidth - ww) / 2;
    const barY = 14, barH = 72, top = barY + barH + 8, helpH = 120, bottom = 16, gap = 10;
    const listH = Graphics.boxHeight - top - helpH - gap - bottom;
    this._modes = this._purchaseOnly ? ["buy"] : ["buy", "sell"];
    this._indexes = { buy: 0, sell: 0 };
    // (narrower, so the back button in the corner stays free)
    this._barWindow = new Window_BgpShopBar(new Rectangle(x, barY, ww - 110, barH), this._modes);
    this.addWindow(this._barWindow);
    this._helpWindow = new M.Window_BgpItemHelp(new Rectangle(x, top + listH + gap, ww, helpH));
    this.addWindow(this._helpWindow);
    this._listWindow = new Window_BgpShopList(new Rectangle(x, top, ww, listH), this._goods || []);
    this._listWindow.setHelpWindow(this._helpWindow);
    this._listWindow.setHandler("ok", this.onChoose.bind(this));
    this._listWindow.setHandler("cancel", this.popScene.bind(this));
    // (Q / W, Page Up / Down: the list already makes the sound)
    this._listWindow.setHandler("pagedown", () => this.nextMode(1, true));
    this._listWindow.setHandler("pageup", () => this.nextMode(-1, true));
    this.addWindow(this._listWindow);
    this._numberWindow = new Window_BgpShopNumber(new Rectangle(0, 0, Window_BgpShopNumber.WIDTH, 300));
    this._numberWindow.setHandler("ok", this.onDone.bind(this));
    this._numberWindow.setHandler("cancel", this.onBack.bind(this));
    this.addWindow(this._numberWindow);
    this.setMode("buy");
  };
  Scene_BgpShop.prototype.setMode = function(mode) {
    const list = this._listWindow;
    if (list.mode() !== mode) this._indexes[list.mode()] = Math.max(0, list.index());
    this._barWindow.setMode(mode);
    list.setMode(mode);
    list.activate();
    list.select(list.maxItems() ? Math.min(this._indexes[mode], list.maxItems() - 1) : -1);
    if (!list.maxItems()) this._helpWindow.setText("");
  };
  Scene_BgpShop.prototype.nextMode = function(step, quiet) {
    const i = this._modes.indexOf(this._listWindow.mode());
    const next = this._modes[(i + step + this._modes.length) % this._modes.length];
    if (next !== this._listWindow.mode()) {
      if (!quiet) SoundManager.playCursor();
      this.setMode(next);
    } else {
      this._listWindow.activate();
    }
  };
  Scene_BgpShop.prototype.update = function() {
    Scene_MenuBase.prototype.update.call(this);
    if (!this._listWindow.active || this._modes.length < 2) return;
    if (Input.isTriggered("left")) this.nextMode(isRtl() ? 1 : -1);
    else if (Input.isTriggered("right")) this.nextMode(isRtl() ? -1 : 1);
    else if (TouchInput.isTriggered()) {
      const i = this._barWindow.tabAt(localTouch(this._barWindow));
      if (i >= 0 && this._modes[i] !== this._listWindow.mode()) {
        SoundManager.playCursor();
        this.setMode(this._modes[i]);
      }
    }
  };
  Scene_BgpShop.prototype.onChoose = function() {
    const e = this._listWindow.entry();
    const mode = this._listWindow.mode();
    this._numberWindow.setup(mode, e.item, e.price, maxCount(mode, e.item, e.price));
  };
  Scene_BgpShop.prototype.onDone = function() {
    const e = this._listWindow.entry(), n = this._numberWindow.number();
    if (this._listWindow.mode() === "buy") {
      $gameParty.loseGold(n * e.price);
      $gameParty.gainItem(e.item, n);
    } else {
      $gameParty.gainGold(n * e.price);
      $gameParty.loseItem(e.item, n);
    }
    SoundManager.playShop();
    this._barWindow.refresh();
    this._listWindow.refresh();
    const max = this._listWindow.maxItems();
    this._listWindow.select(max ? Math.min(this._listWindow.index(), max - 1) : -1);
    if (!max) this._helpWindow.setText("");
    this._listWindow.activate();
  };
  Scene_BgpShop.prototype.onBack = function() {
    this._listWindow.activate();
  };
  // the corner button closes the box first
  const _createCancelButton = Scene_MenuBase.prototype.createCancelButton;
  Scene_BgpShop.prototype.createCancelButton = function() {
    _createCancelButton.call(this);
    if (this._cancelButton) {
      this._cancelButton.setClickHandler(() => {
        if (this._numberWindow && this._numberWindow.active) {
          SoundManager.playCancel();
          this._numberWindow.call("cancel");
        } else {
          this.popScene();
        }
      });
    }
  };

  // The event command (and any plugin) still asks for Scene_Shop: it gets this one.
  // (Scene_Shop itself stays, so the checks other plugins make on it see no shop.)
  const _SceneManager_push = SceneManager.push;
  SceneManager.push = function(sceneClass) {
    _SceneManager_push.call(this, sceneClass === Scene_Shop ? Scene_BgpShop : sceneClass);
  };

  window.BGP_Shop = { Scene_BgpShop };
})();
