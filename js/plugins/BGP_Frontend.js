//=============================================================================
// BGP_Frontend.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc First language screen, title menu, settings, credits, full screen.
 * @author Bible Games Project
 *
 * @help
 * Needs BGP_Translate (above it in the plugin list).
 *
 * - The first time the game starts it asks for the language (the device's language
 *   is preselected). The choice is kept in the options file; the language menu at the
 *   start of a new game is then answered by itself (BGP_Translate).
 * - Title: New Game, Continue, Settings, Credits (+ Exit game on computers), in the chosen language.
 * - Settings (also from the game menu): language, autosave, full screen (browsers),
 *   volume, music and sounds, with bars that can be dragged.
 * - The screen is always filled: the game's world grows to the sides (or up and down)
 *   to match the screen, while windows and pictures keep their 1280x720 layout in the
 *   middle. On phones it is played sideways: upright, a "turn your device" notice shows.
 */

(() => {
  "use strict";

  //---------------------------------------------------------------------------
  // Texts
  //---------------------------------------------------------------------------
  const BASE_LANGUAGES = [
    { code: "en", name: "English" }, { code: "es", name: "Español" }, { code: "ca", name: "Català" },
  ];
  const KEYS = ["choose", "newGame", "continue", "settings", "credits", "language", "autosave",
    "fullscreen", "volume", "music", "sounds", "on", "off", "rotate", "thanks", "god", "family",
    "donors", "aGame", "madeWith", "plugins", "bible", "fonts", "textSpeed", "slow", "normal", "instant", "guide", "delete", "mission", "exit"];
  const TEXTS = {
    en: ["Choose your language", "New Game", "Continue", "Settings", "Credits", "Language", "Autosave",
      "Full screen", "Volume", "Music", "Sounds", "ON", "OFF", "Turn your device sideways to play",
      "Thanks", "To God.", "To my family and friends, especially my brother Pau.",
      "To all the donors and players.", "A game by %1", "Made with %1", "Plugins: %1",
      "Bible quotations: %1", "Fonts: %1",
      "Text speed", "Slow", "Normal", "Instant", "Guide arrow", "Delete", "Mission", "Exit game"],
    es: ["Elige tu idioma", "Nueva partida", "Continuar", "Ajustes", "Créditos", "Idioma", "Autoguardado",
      "Pantalla completa", "Volumen", "Música", "Sonidos", "SÍ", "NO", "Gira el dispositivo para jugar",
      "Agradecimientos", "A Dios.", "A mi familia y a mis amigos, especialmente a mi hermano Pau.",
      "A todos los donantes y jugadores.", "Un juego de %1", "Hecho con %1", "Plugins: %1",
      "Citas bíblicas: %1", "Tipografías: %1",
      "Velocidad del texto", "Lenta", "Normal", "Instantánea", "Flecha guía", "Borrar", "Misión", "Salir del juego"],
    ca: ["Tria el teu idioma", "Partida nova", "Continuar", "Configuració", "Crèdits", "Idioma",
      "Desament automàtic", "Pantalla completa", "Volum", "Música", "Sons", "SÍ", "NO",
      "Gira el dispositiu per jugar", "Agraïments", "A Déu.",
      "A la meva família i als meus amics, especialment al meu germà Pau.",
      "A tots els donants i jugadors.", "Un joc de %1", "Fet amb %1", "Connectors: %1",
      "Cites bíbliques: %1", "Tipografies: %1",
      "Velocitat del text", "Lenta", "Normal", "Instantània", "Fletxa guia", "Esborrar", "Missió", "Sortir del joc"],
    fr: ["Choisis ta langue", "Nouvelle partie", "Continuer", "Paramètres", "Crédits", "Langue",
      "Sauvegarde auto", "Plein écran", "Volume", "Musique", "Sons", "OUI", "NON",
      "Tourne ton appareil pour jouer", "Remerciements", "À Dieu.",
      "À ma famille et à mes amis, en particulier à mon frère Pau.",
      "À tous les donateurs et à tous les joueurs.", "Un jeu de %1", "Réalisé avec %1",
      "Plugins : %1", "Citations bibliques : %1", "Polices : %1",
      "Vitesse du texte", "Lente", "Normale", "Instantanée", "Flèche de guidage", "Effacer", "Mission", "Quitter le jeu"],
    de: ["Wähle deine Sprache", "Neues Spiel", "Fortsetzen", "Einstellungen", "Mitwirkende", "Sprache",
      "Automatisch speichern", "Vollbild", "Lautstärke", "Musik", "Geräusche", "AN", "AUS",
      "Dreh dein Gerät quer, um zu spielen", "Danksagung", "An Gott.",
      "An meine Familie und meine Freunde, besonders an meinen Bruder Pau.",
      "An alle Spender und Spieler.", "Ein Spiel von %1", "Erstellt mit %1", "Plugins: %1",
      "Bibelzitate: %1", "Schriftarten: %1",
      "Textgeschwindigkeit", "Langsam", "Normal", "Sofort", "Wegweiser-Pfeil", "Löschen", "Aufgabe", "Spiel beenden"],
    it: ["Scegli la tua lingua", "Nuova partita", "Continua", "Impostazioni", "Crediti", "Lingua",
      "Salvataggio automatico", "Schermo intero", "Volume", "Musica", "Suoni", "SÌ", "NO",
      "Gira il dispositivo per giocare", "Ringraziamenti", "A Dio.",
      "Alla mia famiglia e ai miei amici, specialmente a mio fratello Pau.",
      "A tutti i donatori e i giocatori.", "Un gioco di %1", "Realizzato con %1", "Plugin: %1",
      "Citazioni bibliche: %1", "Caratteri: %1",
      "Velocità del testo", "Lenta", "Normale", "Istantanea", "Freccia guida", "Cancella", "Missione", "Esci dal gioco"],
    "pt-BR": ["Escolha seu idioma", "Novo jogo", "Continuar", "Configurações", "Créditos", "Idioma",
      "Salvamento automático", "Tela cheia", "Volume", "Música", "Sons", "SIM", "NÃO",
      "Gire o aparelho para jogar", "Agradecimentos", "A Deus.",
      "À minha família e aos meus amigos, especialmente ao meu irmão Pau.",
      "A todos os doadores e jogadores.", "Um jogo de %1", "Feito com %1", "Plugins: %1",
      "Citações bíblicas: %1", "Fontes: %1",
      "Velocidade do texto", "Lenta", "Normal", "Instantânea", "Seta guia", "Apagar", "Missão", "Sair do jogo"],
    pl: ["Wybierz język", "Nowa gra", "Kontynuuj", "Ustawienia", "Twórcy", "Język", "Autozapis",
      "Pełny ekran", "Głośność", "Muzyka", "Dźwięki", "WŁ.", "WYŁ.",
      "Obróć urządzenie poziomo, aby grać", "Podziękowania", "Bogu.",
      "Mojej rodzinie i przyjaciołom, a zwłaszcza mojemu bratu Pau.",
      "Wszystkim darczyńcom i graczom.", "Gra autorstwa %1", "Stworzono w %1", "Wtyczki: %1",
      "Cytaty biblijne: %1", "Czcionki: %1",
      "Szybkość tekstu", "Wolno", "Normalnie", "Natychmiast", "Strzałka wskazówka", "Usuń", "Misja", "Wyjdź z gry"],
    ru: ["Выбери язык", "Новая игра", "Продолжить", "Настройки", "Авторы", "Язык", "Автосохранение",
      "Полный экран", "Громкость", "Музыка", "Звуки", "ВКЛ", "ВЫКЛ",
      "Поверни устройство горизонтально", "Благодарности", "Богу.",
      "Моей семье и друзьям, особенно моему брату Пау.", "Всем жертвователям и игрокам.",
      "Игра от %1", "Сделано на %1", "Плагины: %1", "Цитаты из Библии: %1", "Шрифты: %1",
      "Скорость текста", "Медленно", "Обычно", "Мгновенно", "Стрелка-подсказка", "Стереть", "Задание", "Выйти из игры"],
    ja: ["言語を選んでください", "はじめから", "つづきから", "設定", "クレジット", "言語", "オートセーブ",
      "全画面", "音量", "音楽", "効果音", "オン", "オフ", "端末を横向きにしてください", "感謝",
      "神さまに。", "家族と友人たち、とくに兄弟のパウに。", "寄付してくださった方々と、すべてのプレイヤーに。",
      "制作：%1", "%1で制作", "プラグイン：%1", "聖書の引用：%1", "フォント：%1",
      "文字の速さ", "おそい", "ふつう", "瞬間", "ガイド矢印", "消す", "ミッション", "ゲームを終了"],
    ko: ["언어를 선택하세요", "새 게임", "이어하기", "설정", "크레딧", "언어", "자동 저장", "전체 화면",
      "음량", "음악", "효과음", "켜기", "끄기", "기기를 가로로 돌려 주세요", "감사의 말", "하느님께.",
      "가족과 친구들, 특히 내 형제 파우에게.", "모든 후원자와 플레이어에게.", "제작: %1",
      "%1(으)로 제작", "플러그인: %1", "성경 인용: %1", "글꼴: %1",
      "텍스트 속도", "느리게", "보통", "즉시", "안내 화살표", "지우기", "미션", "게임 종료"],
    tr: ["Dilini seç", "Yeni oyun", "Devam et", "Ayarlar", "Emeği geçenler", "Dil", "Otomatik kayıt",
      "Tam ekran", "Ses düzeyi", "Müzik", "Sesler", "AÇIK", "KAPALI",
      "Oynamak için cihazını yan çevir", "Teşekkürler", "Tanrı'ya.",
      "Aileme ve arkadaşlarıma, özellikle kardeşim Pau'ya.", "Tüm bağışçılara ve oyunculara.",
      "Yapım: %1", "%1 ile yapıldı", "Eklentiler: %1", "Kutsal Kitap alıntıları: %1",
      "Yazı tipleri: %1",
      "Metin hızı", "Yavaş", "Normal", "Anında", "Yol gösteren ok", "Sil", "Görev", "Oyundan çık"],
    ar: ["اختر لغتك", "لعبة جديدة", "متابعة", "الإعدادات", "شكر وتقدير", "اللغة", "الحفظ التلقائي",
      "ملء الشاشة", "مستوى الصوت", "الموسيقى", "الأصوات", "تشغيل", "إيقاف", "أدِر جهازك أفقيًا لتلعب",
      "شكر", "إلى الله.", "إلى عائلتي وأصدقائي، وخاصة أخي باو.", "إلى جميع المتبرعين واللاعبين.",
      "لعبة من %1", "صُنعت باستخدام %1", "الإضافات: %1", "الاقتباسات من الكتاب المقدس: %1",
      "الخطوط: %1",
      "سرعة النص", "بطيئة", "عادية", "فورية", "سهم الإرشاد", "حذف", "المهمة", "الخروج من اللعبة"],
    "zh-Hans": ["选择语言", "新游戏", "继续", "设置", "制作人员", "语言", "自动存档", "全屏", "音量", "音乐",
      "音效", "开", "关", "请将设备横过来", "致谢", "感谢天主。", "感谢我的家人和朋友，特别是我的兄弟帕乌。",
      "感谢所有捐助者和玩家。", "制作：%1", "使用 %1 制作", "插件：%1", "圣经引文：%1", "字体：%1",
      "文字速度", "慢", "普通", "瞬间", "指引箭头", "删除", "任务", "退出游戏"],
  };
  const current = () => (window.BGP_Translate ? BGP_Translate.currentLanguage() : "en");
  const L = (key, arg, code) => {
    const t = TEXTS[code || current()] || TEXTS.en;
    const s = t[KEYS.indexOf(key)] || TEXTS.en[KEYS.indexOf(key)];
    return arg == null ? s : s.replace("%1", arg);
  };
  const allLanguages = () => BASE_LANGUAGES.concat(window.$bgpLanguages || []);
  const isRtl = code => (code || current()) === "ar";

  // The device's language, as one of the game's languages.
  function deviceLanguage() {
    const codes = allLanguages().map(l => l.code);
    for (const raw of navigator.languages || [navigator.language || "en"]) {
      const tag = String(raw).toLowerCase();
      const base = tag.split("-")[0];
      if (base === "pt" && codes.includes("pt-BR")) return "pt-BR";
      if (base === "zh" && codes.includes("zh-Hans")) return "zh-Hans";
      const hit = codes.find(c => c.toLowerCase() === tag || c.toLowerCase() === base);
      if (hit) return hit;
    }
    return "en";
  }

  //---------------------------------------------------------------------------
  // Options file: always run (the game has no walking option that matters) and
  // autosave on unless the player turned it off.
  //---------------------------------------------------------------------------
  const _ConfigManager_applyData = ConfigManager.applyData;
  ConfigManager.applyData = function(config) {
    _ConfigManager_applyData.call(this, config);
    this.alwaysDash = true;
    if (typeof config.autosave !== "boolean") this.autosave = true;
  };
  // The save plugin ignores the player's choice: respect it here.
  const _Scene_Base_isAutosaveEnabled = Scene_Base.prototype.isAutosaveEnabled;
  Scene_Base.prototype.isAutosaveEnabled = function() {
    return ConfigManager.autosave !== false && _Scene_Base_isAutosaveEnabled.call(this);
  };

  //---------------------------------------------------------------------------
  // Filling the screen
  //---------------------------------------------------------------------------
  let base = null; // the size the game was made for (1280x720)
  const isPhone = () => Utils.isMobileDevice();
  const isNative = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  // iPhone / iPad (app or browser; an iPad says it is a Mac with a touch screen)
  const isIOS = () =>
    (window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() === "ios") ||
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function fitSize() {
    if (window.BGP_FilmSize) return window.BGP_FilmSize(); // the video recorder's size (BGP_Film.js)
    let w = window.innerWidth || base.w, h = window.innerHeight || base.h;
    if (isPhone() && h > w) [w, h] = [h, w]; // it is played sideways
    const ratio = Math.min(Math.max(w / h, 4 / 3), isPhone() ? 2.8 : 2.4);
    return ratio >= base.w / base.h
      ? [Math.round((base.h * ratio) / 2) * 2, base.h]
      : [base.w, Math.round(base.w / ratio / 2) * 2];
  }

  Graphics._defaultStretchMode = () => true;
  // The whole window, on phones too: the engine leaves a tenth of the height unused on phones
  // (unless the game runs from file://), which left black bars at the sides on iPhone and in
  // the apps.
  Graphics._stretchWidth = () => window.innerWidth || document.documentElement.clientWidth;
  Graphics._stretchHeight = () => window.innerHeight || document.documentElement.clientHeight;
  Object.defineProperty(Graphics, "_stretchEnabled", { get: () => true, set: () => {}, configurable: true });

  const _Scene_Boot_resizeScreen = Scene_Boot.prototype.resizeScreen;
  Scene_Boot.prototype.resizeScreen = function() {
    const adv = $dataSystem.advanced;
    base = base || { w: adv.screenWidth, h: adv.screenHeight };
    [adv.screenWidth, adv.screenHeight] = fitSize();
    _Scene_Boot_resizeScreen.call(this);
  };

  function refit() {
    if (!base) return false;
    const [w, h] = fitSize();
    if (w === Graphics.width && h === Graphics.height) return false;
    Graphics.resize(w, h);
    return true;
  }
  // A new scene is laid out for the screen as it is now.
  const _Scene_Base_create = Scene_Base.prototype.create;
  Scene_Base.prototype.create = function() {
    if (!(this instanceof Scene_Boot)) refit();
    _Scene_Base_create.call(this);
  };
  // When the window changes shape (full screen, a desktop window resized), the title and
  // the map are made again for it.
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const scene = SceneManager._scene;
      if (!base || !scene || SceneManager.isSceneChanging() || scene._bgpBusy) return;
      const [w, h] = fitSize();
      if (Math.abs(w - Graphics.width) < 8 && Math.abs(h - Graphics.height) < 8) return;
      if (scene.constructor === Scene_Title || scene.constructor === Scene_Map) {
        SceneManager.goto(scene.constructor);
      }
    }, 300);
  });

  // Bigger conversations on small screens (phones): when the game is shown so small that
  // the text would be under ~19 screen pixels, the message box, its name and its choices
  // grow (text, lines and width together, so every line still fits as written).
  let textScale = 1;
  function updateTextScale() {
    if (!base || !Graphics.width) return;
    const shown = Math.min(window.innerWidth / Graphics.width, window.innerHeight / Graphics.height) || 1;
    const room = Graphics.boxWidth - 24 - 816;
    textScale = Math.max(1, Math.min(19 / (26 * shown), 1.5, 1 + Math.max(0, room) / 792));
  }
  const _bgpCreate = Scene_Base.prototype.create;
  Scene_Base.prototype.create = function() {
    _bgpCreate.call(this);
    updateTextScale();
  };
  for (const Win of [Window_Message, Window_NameBox, Window_ChoiceList]) {
    const _lineHeight = Win.prototype.lineHeight;
    Win.prototype.lineHeight = function() {
      return Math.round(_lineHeight.call(this) * textScale);
    };
    const _resetFontSettings = Win.prototype.resetFontSettings;
    Win.prototype.resetFontSettings = function() {
      _resetFontSettings.call(this);
      this.contents.fontSize = Math.round(this.contents.fontSize * textScale);
    };
  }
  // (the message plugin sizes the box with the screen's line height: use the box's own)
  const _Window_Message_updateDimensions = Window_Message.prototype.updateDimensions;
  if (_Window_Message_updateDimensions) {
    Window_Message.prototype.updateDimensions = function() {
      _Window_Message_updateDimensions.call(this);
      if (textScale > 1 && $gameSystem.getMessageWindowRows) {
        this.height = Math.min(Graphics.height, this.fittingHeight($gameSystem.getMessageWindowRows()));
      }
    };
  }
  const _Game_System_getMessageWindowWidth = Game_System.prototype.getMessageWindowWidth;
  if (_Game_System_getMessageWindowWidth) {
    Game_System.prototype.getMessageWindowWidth = function() {
      const w = _Game_System_getMessageWindowWidth.call(this);
      return Math.min(Graphics.boxWidth, Math.round(w + (w - 24) * (textScale - 1)));
    };
  }

  // Pictures are placed for 1280x720: keep that area in the middle.
  const _Spriteset_Base_createPictures = Spriteset_Base.prototype.createPictures;
  Spriteset_Base.prototype.createPictures = function() {
    _Spriteset_Base_createPictures.call(this);
    if (base) {
      this._pictureContainer.x = Math.floor((Graphics.width - base.w) / 2);
      this._pictureContainer.y = Math.floor((Graphics.height - base.h) / 2);
    }
  };

  //---------------------------------------------------------------------------
  // Phones and tablets: sideways and full screen
  //---------------------------------------------------------------------------
  let rotateBox = null;
  function updateRotateNotice() {
    const show = isPhone() && window.innerHeight > window.innerWidth;
    if (show && !rotateBox) {
      rotateBox = document.createElement("div");
      rotateBox.id = "bgpRotate";
      rotateBox.style.cssText =
        "position:fixed;inset:0;z-index:100;background:#0b0b10;color:#f3e6c8;display:flex;" +
        "flex-direction:column;align-items:center;justify-content:center;gap:28px;" +
        "font:600 22px sans-serif;text-align:center;padding:24px;";
      rotateBox.innerHTML =
        '<svg width="120" height="120" viewBox="0 0 120 120" style="animation:bgpTurn 2.4s ease-in-out infinite">' +
        '<rect x="38" y="14" width="44" height="92" rx="8" fill="none" stroke="#f3e6c8" stroke-width="5"/>' +
        '<circle cx="60" cy="94" r="4" fill="#f3e6c8"/></svg><div></div>' +
        "<style>@keyframes bgpTurn{0%,20%{transform:rotate(0)}50%,80%{transform:rotate(-90deg)}100%{transform:rotate(0)}}</style>";
      document.body.appendChild(rotateBox);
    }
    if (rotateBox) {
      rotateBox.style.display = show ? "flex" : "none";
      if (show) rotateBox.querySelector("div").textContent = L("rotate", null, langForNotice());
    }
  }
  const langForNotice = () => {
    try { return current(); } catch (e) { return deviceLanguage(); }
  };
  window.addEventListener("resize", updateRotateNotice);
  window.addEventListener("orientationchange", updateRotateNotice);
  window.addEventListener("load", updateRotateNotice);

  // On a phone (browser or app), the first touch puts the game in full screen, sideways.
  // Inside another page (e.g. a preview) it is left alone. The app's native files are
  // managed by the console, so this is done from here. Not on iPhone / iPad: the app is
  // already full screen there, and asking makes iOS show its own full-screen warnings.
  const lockLandscape = () => {
    try {
      const p = screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape");
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  };
  function goFullScreenOnPhone() {
    if (!isPhone() || isIOS() || window.self !== window.top) return;
    const el = document.documentElement;
    if (document.fullscreenElement || !el.requestFullscreen) return lockLandscape();
    try {
      el.requestFullscreen({ navigationUI: "hide" }).then(lockLandscape, lockLandscape);
    } catch (e) { lockLandscape(); }
  }
  document.addEventListener("touchend", goFullScreenOnPhone, { passive: true });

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

  function titleBackground(scene) {
    const sprite = new Sprite(ImageManager.loadTitle1($dataSystem.title1Name));
    scene.addChild(sprite);
    sprite.bitmap.addLoadListener(() => {
      scene.scaleSprite(sprite);
      scene.centerSprite(sprite);
    });
    const shade = new Sprite(new Bitmap(Graphics.width, Graphics.height));
    shade.bitmap.fillAll("rgba(8, 8, 16, 0.72)");
    scene.addChild(shade);
  }

  function textSprite(text, y, size, color, width) {
    const w = width || Graphics.boxWidth;
    const sprite = new Sprite(new Bitmap(w, size + 24));
    const b = sprite.bitmap;
    b.fontFace = $gameSystem.mainFontFace();
    b.fontSize = size;
    b.textColor = color || "#f3e6c8";
    b.outlineColor = "rgba(0, 0, 0, 0.8)";
    b.outlineWidth = 6;
    b.drawText(text, 0, 0, w, size + 24, "center");
    sprite.x = (Graphics.width - w) / 2;
    sprite.y = y;
    return sprite;
  }

  //---------------------------------------------------------------------------
  // Choosing the language (first start, and from the settings)
  //---------------------------------------------------------------------------
  function Window_BgpLanguages() { this.initialize(...arguments); }
  Window_BgpLanguages.prototype = Object.create(Window_Command.prototype);
  Window_BgpLanguages.prototype.constructor = Window_BgpLanguages;
  Window_BgpLanguages.prototype.maxCols = function() { return 2; };
  Window_BgpLanguages.prototype.itemHeight = function() { return 60; };
  Window_BgpLanguages.prototype.makeCommandList = function() {
    for (const l of allLanguages()) this.addCommand(l.name, l.code);
  };
  Window_BgpLanguages.prototype.itemTextAlign = function() { return "center"; };
  Window_BgpLanguages.prototype.drawItem = function(index) {
    const rect = this.itemLineRect(index);
    this.resetTextColor();
    this.contents.fontSize = 28;
    this.drawText(this.commandName(index), rect.x, rect.y, rect.width, "center");
    this.contents.fontSize = $gameSystem.mainFontSize();
  };

  function Scene_BgpLanguage() { this.initialize(...arguments); }
  Scene_BgpLanguage.prototype = Object.create(Scene_Base.prototype);
  Scene_BgpLanguage.prototype.constructor = Scene_BgpLanguage;
  Scene_BgpLanguage.prototype.prepare = function(fromSettings) { this._fromSettings = !!fromSettings; };
  Scene_BgpLanguage.prototype.create = function() {
    Scene_Base.prototype.create.call(this);
    titleBackground(this);
    this.createWindowLayer();
    const rows = Math.ceil(allLanguages().length / 2);
    const ww = 720, wh = rows * 60 + $gameSystem.windowPadding() * 2;
    const wy = Math.max(96, (Graphics.boxHeight - wh) / 2 + 40);
    this._list = new Window_BgpLanguages(new Rectangle((Graphics.boxWidth - ww) / 2, wy, ww, wh));
    this._list.setHandler("ok", this.onChoose.bind(this));
    if (this._fromSettings) this._list.setHandler("cancel", this.popScene.bind(this));
    const start = this._fromSettings ? current() : deviceLanguage();
    this._list.selectSymbol(start);
    if (this._list.index() < 0) this._list.select(0);
    this.addWindow(this._list);
    this._heading = new Sprite();
    this._heading.y = (Graphics.height - Graphics.boxHeight) / 2 + wy - 84;
    this.addChild(this._heading);
    this._shown = null;
  };
  Scene_BgpLanguage.prototype.start = function() {
    Scene_Base.prototype.start.call(this);
    this.startFadeIn(this.fadeSpeed(), false);
  };
  Scene_BgpLanguage.prototype.update = function() {
    Scene_Base.prototype.update.call(this);
    const code = this._list.currentSymbol();
    if (code && code !== this._shown) {
      // the heading speaks the language under the cursor
      this._shown = code;
      const s = textSprite(L("choose", null, code), 0, 40);
      this._heading.bitmap = s.bitmap;
      this._heading.x = s.x;
    }
    if (this._waiting && BGP_Translate.isPackReady()) {
      this._waiting = false;
      if (this._fromSettings) this.popScene();
      else {
        this.fadeOutAll();
        SceneManager.goto(Scene_Title);
      }
    }
  };
  Scene_BgpLanguage.prototype.onChoose = function() {
    BGP_Translate.setLanguage(this._list.currentSymbol());
    this._waiting = true;
    this._bgpBusy = true;
  };

  // The first time: the language before anything else.
  const _Scene_Boot_startNormalGame = Scene_Boot.prototype.startNormalGame;
  Scene_Boot.prototype.startNormalGame = function() {
    _Scene_Boot_startNormalGame.call(this);
    if (!ConfigManager.bgpLanguage) SceneManager.goto(Scene_BgpLanguage);
  };

  //---------------------------------------------------------------------------
  // Title: New Game, Continue, Settings, Credits (and Exit game on computers, NW.js)
  //---------------------------------------------------------------------------
  const canExit = () => Utils.isNwjs();
  Window_TitleCommand.prototype.makeCommandList = function() {
    this.addCommand(L("newGame"), "newGame");
    this.addCommand(L("continue"), "continue", this.isContinueEnabled());
    this.addCommand(L("settings"), "options");
    this.addCommand(L("credits"), "credits");
    if (canExit()) this.addCommand(L("exit"), "exit");
  };
  Scene_Title.prototype.commandWindowRect = function() {
    const ww = 340, wh = this.calcWindowHeight(canExit() ? 5 : 4, true);
    const wx = (Graphics.boxWidth - ww) / 2 + $dataSystem.titleCommandWindow.offsetX;
    const wy = Graphics.boxHeight - wh - 48 + $dataSystem.titleCommandWindow.offsetY;
    return new Rectangle(wx, wy, ww, wh);
  };
  // The two people on the title picture blink now and then, each on their own. The
  // frames (eyes 45% closed, 80% closed, closed) come from scripts/title-blink/make.mjs;
  // box = where one frame goes on the picture. Only on that picture.
  const TITLE_BLINK = {
    picture: "Portada Final (Mida portada Joc)",
    people: [
      { image: "TitleBlink_Jesus", box: [224, 247, 126, 49] },
      { image: "TitleBlink_Woman", box: [882, 326, 136, 47] },
    ],
    // one blink, in frames of 1/60 s: closes fast, opens a little slower
    steps: [1, 2, 3, 3, 2, 2, 1, 1],
  };
  function Sprite_BgpBlink() { this.initialize(...arguments); }
  Sprite_BgpBlink.prototype = Object.create(Sprite.prototype);
  Sprite_BgpBlink.prototype.constructor = Sprite_BgpBlink;
  Sprite_BgpBlink.prototype.initialize = function(person) {
    Sprite.prototype.initialize.call(this, ImageManager.loadSystem(person.image));
    this._box = person.box;
    this._step = -1;
    this._wait = 40 + Math.floor(Math.random() * 180);
    this.setFrame(0, 0, 0, 0);
  };
  Sprite_BgpBlink.prototype.update = function() {
    Sprite.prototype.update.call(this);
    const back = this.parent && this.parent.bitmap;
    if (!back || !back.isReady() || !this.bitmap.isReady()) return;
    const [x, y, w, h] = this._box;
    this.x = x - back.width * this.parent.anchor.x;
    this.y = y - back.height * this.parent.anchor.y;
    if (this._step < 0) {
      if (--this._wait > 0) return;
      this._step = 0;
    }
    const frame = TITLE_BLINK.steps[this._step++];
    if (frame) {
      this.setFrame(0, (frame - 1) * h, w, h);
      return;
    }
    // open again; sometimes a second blink right after, else wait 5 to 13 s
    this.setFrame(0, 0, 0, 0);
    this._step = -1;
    this._wait = Math.random() < 0.15 ? 10 + Math.floor(Math.random() * 8) : 300 + Math.floor(Math.random() * 480);
  };
  // The clouds of the title picture drift slowly to and fro, and the sea sparkles now
  // and then. Each sky box has an image of three layers stacked (sky without clouds,
  // sky with clouds, what stays in front) made by scripts/title-life/make.mjs.
  const TITLE_LIFE = {
    // move = how far they go each way (less than pad, the extra width of the clouds
    // row), period = seconds for one to-and-fro
    skies: [
      { image: "TitleSky_Left", box: [0, 0, 368, 250], pad: 24, move: 14, period: 100 },
      { image: "TitleSky_Right", box: [866, 0, 414, 262], pad: 24, move: 18, period: 130 },
    ],
    // where the sea is (x, y, w, h); sparkles go on its lighter blue pixels
    sea: [[440, 288, 420, 75], [1080, 306, 170, 42]],
    sparkles: 6,
  };
  function bgpPictureOffset(sprite) {
    const back = sprite.parent && sprite.parent.bitmap;
    if (!back || !back.isReady()) return null;
    return [back.width * sprite.parent.anchor.x, back.height * sprite.parent.anchor.y];
  }
  function Sprite_BgpSky() { this.initialize(...arguments); }
  Sprite_BgpSky.prototype = Object.create(Sprite.prototype);
  Sprite_BgpSky.prototype.constructor = Sprite_BgpSky;
  Sprite_BgpSky.prototype.initialize = function(sky) {
    Sprite.prototype.initialize.call(this);
    this._sky = sky;
    this._time = Math.random() * sky.period * 60;
    const bitmap = ImageManager.loadSystem(sky.image);
    const [, , w, h] = sky.box;
    this._layers = [0, 1, 2].map(i => {
      const layer = new Sprite(bitmap);
      layer.setFrame(0, i * h, i === 1 ? w + 2 * sky.pad : w, h);
      this.addChild(layer);
      return layer;
    });
    this._clip = new PIXI.Graphics();
    this._clip.beginFill(0xffffff).drawRect(0, 0, w, h).endFill();
    this.addChild(this._clip);
    this._layers[1].mask = this._clip;
    this.visible = false;
  };
  Sprite_BgpSky.prototype.update = function() {
    Sprite.prototype.update.call(this);
    const offset = bgpPictureOffset(this);
    if (!offset || !this._layers[0].bitmap.isReady()) return;
    this.visible = true;
    const [x, y] = this._sky.box;
    this.x = x - offset[0];
    this.y = y - offset[1];
    this._time++;
    this._layers[1].x = -this._sky.pad + this._sky.move * Math.sin((2 * Math.PI * this._time) / (this._sky.period * 60));
  };
  function Sprite_BgpSparkles() { this.initialize(...arguments); }
  Sprite_BgpSparkles.prototype = Object.create(Sprite.prototype);
  Sprite_BgpSparkles.prototype.constructor = Sprite_BgpSparkles;
  Sprite_BgpSparkles.prototype.initialize = function() {
    Sprite.prototype.initialize.call(this);
    this._points = null;
    this._star = Sprite_BgpSparkles.star();
    this._stars = [];
    for (let i = 0; i < TITLE_LIFE.sparkles; i++) {
      const s = new Sprite(this._star);
      s.anchor.set(0.5, 0.5);
      s.blendMode = PIXI.BLEND_MODES.ADD;
      s.opacity = 0;
      s._life = 0;
      s._wait = Math.floor(Math.random() * 120);
      this._stars.push(s);
      this.addChild(s);
    }
  };
  // a small four-pointed glint with a soft glow, drawn once
  Sprite_BgpSparkles.star = function() {
    const size = 24, c = size / 2;
    const bitmap = new Bitmap(size, size);
    const ctx = bitmap.context;
    const glow = ctx.createRadialGradient(c, c, 0, c, c, 6);
    glow.addColorStop(0, "rgba(255,255,255,0.9)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (const [dx, dy, len] of [[1, 0, 11], [0, 1, 9]]) {
      ctx.beginPath();
      ctx.moveTo(c - dx * len, c - dy * len);
      ctx.lineTo(c + dy * 1.2, c + dx * 1.2);
      ctx.lineTo(c + dx * len, c + dy * len);
      ctx.lineTo(c - dy * 1.2, c - dx * 1.2);
      ctx.closePath();
      ctx.fill();
    }
    bitmap.baseTexture.update();
    return bitmap;
  };
  // the lighter blue pixels of the sea, read once from the picture
  Sprite_BgpSparkles.prototype.findPoints = function(back) {
    const points = [];
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    for (const [x, y, w, h] of TITLE_LIFE.sea) {
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(back._image, x, y, w, h, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      for (let j = 0; j < h; j += 2) {
        for (let i = 0; i < w; i += 2) {
          const k = (j * w + i) * 4, r = data[k], g = data[k + 1], b = data[k + 2];
          if (b > 170 && b - r > 90 && g > 150 && g < b) points.push([x + i, y + j]);
        }
      }
    }
    return points;
  };
  Sprite_BgpSparkles.prototype.update = function() {
    Sprite.prototype.update.call(this);
    const offset = bgpPictureOffset(this);
    if (!offset) return;
    if (!this._points) {
      try {
        this._points = this.findPoints(this.parent.bitmap);
      } catch (e) {
        this._points = [];
      }
    }
    if (!this._points.length) return;
    this.x = -offset[0];
    this.y = -offset[1];
    for (const s of this._stars) {
      if (s._life <= 0) {
        if (--s._wait > 0) continue;
        const [px, py] = this._points[Math.floor(Math.random() * this._points.length)];
        s.x = px;
        s.y = py;
        s._full = 40 + Math.floor(Math.random() * 30);
        s._life = s._full;
        s._peak = 0.55 + Math.random() * 0.45;
        s.rotation = (Math.random() - 0.5) * 0.3;
      }
      // up in a quarter of its life, then slowly out
      const t = 1 - s._life / s._full;
      const a = t < 0.25 ? t / 0.25 : (1 - t) / 0.75;
      s.opacity = 255 * a * s._peak;
      s.scale.set(0.5 + 0.5 * a);
      if (--s._life <= 0) {
        s.opacity = 0;
        s._wait = 20 + Math.floor(Math.random() * 100);
      }
    }
  };
  const _Scene_Title_createBackground = Scene_Title.prototype.createBackground;
  Scene_Title.prototype.createBackground = function() {
    _Scene_Title_createBackground.call(this);
    if ($dataSystem.title1Name !== TITLE_BLINK.picture) return;
    for (const sky of TITLE_LIFE.skies) this._backSprite1.addChild(new Sprite_BgpSky(sky));
    this._backSprite1.addChild(new Sprite_BgpSparkles());
    for (const person of TITLE_BLINK.people) this._backSprite1.addChild(new Sprite_BgpBlink(person));
  };

  const _Scene_Title_createCommandWindow = Scene_Title.prototype.createCommandWindow;
  Scene_Title.prototype.createCommandWindow = function() {
    _Scene_Title_createCommandWindow.call(this);
    this._commandWindow.setHandler("credits", () => {
      this._commandWindow.close();
      SceneManager.push(Scene_BgpCredits);
    });
    this._commandWindow.setHandler("exit", () => {
      this._commandWindow.close();
      this.fadeOutAll();
      SceneManager.exit();
    });
  };

  //---------------------------------------------------------------------------
  // Settings (instead of the old options screen)
  //---------------------------------------------------------------------------
  const masterVolume = {
    get: () => (ConfigManager.masterVolume != null ? ConfigManager.masterVolume : 100),
    set: v => {
      if ("masterVolume" in ConfigManager) ConfigManager.masterVolume = v;
      WebAudio.setMasterVolume(v / 100);
      if (window.Video && Video.setVolume) Video.setVolume(v / 100);
    },
  };
  // On computers (NW.js: Steam) full screen is the window's own (nw.Window), on by default and
  // remembered (ConfigManager.bgpFullscreen); F4 and the Settings row switch it there too.
  const nwWindow = () => {
    try { return Utils.isNwjs() && window.nw && nw.Window && nw.Window.get ? nw.Window.get() : null; } catch (e) { return null; }
  };
  const canFullScreen = () => !!nwWindow() ||
    (!isNative() && !isPhone() && !isIOS() && !!document.fullscreenEnabled && window.self === window.top);
  const isFullScreenNow = () => { const w = nwWindow(); return w ? !!w.isFullscreen : !!document.fullscreenElement; };
  if (Utils.isNwjs()) {
    ConfigManager.bgpFullscreen = true;
    const _makeData = ConfigManager.makeData;
    ConfigManager.makeData = function() {
      const config = _makeData.call(this);
      config.bgpFullscreen = this.bgpFullscreen;
      return config;
    };
    const _applyData = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
      _applyData.call(this, config);
      this.bgpFullscreen = config.bgpFullscreen !== false;
    };
    const setWindowFull = on => {
      const w = nwWindow();
      if (!w) return false;
      try { if (on && !w.isFullscreen) w.enterFullscreen(); else if (!on && w.isFullscreen) w.leaveFullscreen(); } catch (e) { return false; }
      return true;
    };
    const _request = Graphics._requestFullScreen, _cancel = Graphics._cancelFullScreen, _isFull = Graphics._isFullScreen;
    Graphics._requestFullScreen = function() {
      ConfigManager.bgpFullscreen = true;
      if (!setWindowFull(true)) _request.call(this);
    };
    Graphics._cancelFullScreen = function() {
      ConfigManager.bgpFullscreen = false;
      if (!setWindowFull(false)) _cancel.call(this);
    };
    Graphics._isFullScreen = function() {
      const w = nwWindow();
      return w ? !!w.isFullscreen : _isFull.call(this);
    };
    // F4 / the Settings row: remember the choice at once
    const _switch = Graphics._switchFullScreen;
    Graphics._switchFullScreen = function() {
      _switch.call(this);
      ConfigManager.save();
    };
    // once the options file is read: the window as the player left it (full screen the first time)
    const _bootStart = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
      _bootStart.call(this);
      setWindowFull(ConfigManager.bgpFullscreen !== false);
    };
  }

  // Text speed (the message plugin: 1-10 = frames per letter 11 - n, above 10 instant).
  // Normal is the speed the game always had.
  const TEXT_SPEEDS = [[7, "slow"], [10, "normal"], [11, "instant"]];
  const nearestSpeed = v => {
    v = typeof v === "number" ? v : 10;
    return TEXT_SPEEDS.reduce((a, b) => (Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a))[0];
  };

  const settingsExtras = [];
  function settingsItems() {
    const items = [
      { key: "language", type: "link" },
      { key: "autosave", type: "toggle", get: () => !!ConfigManager.autosave, set: v => { ConfigManager.autosave = v; } },
    ];
    if (canFullScreen()) {
      items.push({
        key: "fullscreen", type: "toggle", get: isFullScreenNow,
        set: v => (v ? Graphics._requestFullScreen() : Graphics._cancelFullScreen()),
      });
    }
    items.push(
      { key: "textSpeed", type: "choice", values: TEXT_SPEEDS,
        get: () => nearestSpeed(ConfigManager.textSpeed), set: v => { ConfigManager.textSpeed = v; } },
    );
    if (window.BGP_Guide) {
      items.push({ key: "guide", type: "toggle", get: () => ConfigManager.bgpGuide !== false,
        set: v => { ConfigManager.bgpGuide = v; } });
      items.push({ key: "mission", type: "toggle", get: () => ConfigManager.bgpMission !== false,
        set: v => { ConfigManager.bgpMission = v; } });
    }
    // Rows other plugins add (BGP_Touch): { key, label(), type, get, set, visible() }
    for (const extra of settingsExtras) if (!extra.visible || extra.visible()) items.push(extra);
    items.push(
      { key: "volume", type: "slider", get: masterVolume.get, set: masterVolume.set },
      { key: "music", type: "slider", get: () => ConfigManager.bgmVolume,
        set: v => { ConfigManager.bgmVolume = v; ConfigManager.meVolume = v; } },
      { key: "sounds", type: "slider", get: () => ConfigManager.seVolume,
        set: v => { ConfigManager.seVolume = v; ConfigManager.bgsVolume = v; } },
    );
    return items;
  }

  function Window_BgpSettings() { this.initialize(...arguments); }
  Window_BgpSettings.prototype = Object.create(Window_Selectable.prototype);
  Window_BgpSettings.prototype.constructor = Window_BgpSettings;
  Window_BgpSettings.prototype.initialize = function(rect) {
    this._items = settingsItems();
    Window_Selectable.prototype.initialize.call(this, rect);
    this._dragging = -1;
    this._tapped = -1;
    this.refresh();
    this.select(0);
    this.activate();
  };
  Window_BgpSettings.prototype.maxItems = function() { return this._items.length; };
  let settingsRowHeight = 72; // smaller when the rows would not fit on the screen
  Window_BgpSettings.prototype.itemHeight = function() { return settingsRowHeight; };
  Window_BgpSettings.prototype.item = function(i) { return this._items[i]; };
  Window_BgpSettings.prototype.isHoverEnabled = function() { return this._dragging < 0; };

  // Where a row's value is drawn (the bar of a slider)
  Window_BgpSettings.prototype.valueArea = function(index) {
    const rect = this.itemLineRect(index);
    const w = Math.floor(rect.width * 0.5);
    return isRtl()
      ? { x: rect.x, y: rect.y, w, h: rect.height, labelX: rect.x + w, labelW: rect.width - w }
      : { x: rect.x + rect.width - w, y: rect.y, w, h: rect.height, labelX: rect.x, labelW: rect.width - w };
  };
  Window_BgpSettings.prototype.barArea = function(index) {
    const a = this.valueArea(index);
    return { x: a.x + 8, w: a.w - 100, y: a.y + a.h / 2 };
  };

  Window_BgpSettings.prototype.drawItem = function(index) {
    const item = this.item(index);
    const a = this.valueArea(index);
    const b = this.contents;
    this.resetTextColor();
    b.fontSize = 28;
    this.drawText(item.label ? item.label() : L(item.key), a.labelX, a.y, a.labelW, isRtl() ? "right" : "left");
    b.fontSize = 26;
    if (item.type === "link") {
      const name = (allLanguages().find(l => l.code === current()) || BASE_LANGUAGES[0]).name;
      this.changeTextColor(ColorManager.systemColor());
      this.drawText(isRtl() ? "‹  " + name : name + "  ›", a.x, a.y, a.w, isRtl() ? "left" : "right");
    } else if (item.type === "choice") {
      const label = L(item.values.find(x => x[0] === item.get())[1]);
      this.changeTextColor(ColorManager.systemColor());
      this.drawText("‹  " + label + "  ›", a.x, a.y, a.w, isRtl() ? "left" : "right");
    } else if (item.type === "toggle") {
      const on = item.get();
      const pw = 84, ph = 40, px = isRtl() ? a.x : a.x + a.w - pw, py = a.y + (a.h - ph) / 2;
      roundRect(b, px, py, pw, ph, ph / 2, on ? "#3fa66b" : "#4a4a55");
      b.drawCircle(on ? px + pw - ph / 2 : px + ph / 2, py + ph / 2, ph / 2 - 5, "#f5f1e6");
      this.changeTextColor(on ? "#9fe3b8" : "#a0a0aa");
      const tx = isRtl() ? px + pw + 12 : a.x, tw = a.w - pw - 12;
      this.drawText(on ? L("on") : L("off"), tx, a.y, tw, isRtl() ? "left" : "right");
    } else {
      const v = item.get();
      const bar = this.barArea(index);
      roundRect(b, bar.x, bar.y - 6, bar.w, 12, 6, "#3a3a46");
      if (v > 0) roundRect(b, bar.x, bar.y - 6, Math.max(12, (bar.w * v) / 100), 12, 6, "#e8b64c");
      b.drawCircle(bar.x + (bar.w * v) / 100, bar.y, 15, "#f5f1e6");
      this.resetTextColor();
      this.drawText(v + "%", bar.x + bar.w + 8, a.y, 84, "right");
    }
    this.resetTextColor();
    b.fontSize = $gameSystem.mainFontSize();
  };

  Window_BgpSettings.prototype.change = function(index, value) {
    const item = this.item(index);
    if (item.type === "toggle") {
      item.set(value);
      this.playCursorSound();
      // full screen answers a moment later
      if (item.key === "fullscreen") setTimeout(() => this.redrawItem(index), 400);
    } else if (item.type === "choice") {
      item.set(value);
      this.playCursorSound();
    } else if (item.type === "slider") {
      const v = Math.max(0, Math.min(100, Math.round(value)));
      if (v === item.get()) return;
      item.set(v);
    }
    this.redrawItem(index);
  };
  Window_BgpSettings.prototype.activateItem = function(index) {
    const item = this.item(index);
    if (item.type === "link") {
      this.playOkSound();
      this.callHandler("language");
    } else if (item.type === "toggle") this.change(index, !item.get());
    else if (item.type === "choice") this.cycle(index, 1, true);
  };
  // Next or previous value (a tap goes round; the arrow keys stop at the ends).
  Window_BgpSettings.prototype.cycle = function(index, dir, wrap) {
    const item = this.item(index), n = item.values.length;
    let i = item.values.findIndex(x => x[0] === item.get()) + dir;
    if (wrap) i = (i + n) % n; else if (i < 0 || i >= n) return;
    this.change(index, item.values[i][0]);
  };
  Window_BgpSettings.prototype.processOk = function() {
    if (this.index() >= 0) this.activateItem(this.index());
  };
  Window_BgpSettings.prototype.cursorRight = function() { this.step(isRtl() ? -1 : 1); };
  Window_BgpSettings.prototype.cursorLeft = function() { this.step(isRtl() ? 1 : -1); };
  Window_BgpSettings.prototype.step = function(dir) {
    const item = this.item(this.index());
    if (!item) return;
    if (item.type === "slider") {
      this.change(this.index(), Math.round((item.get() + dir * 10) / 10) * 10);
      if (item.key === "sounds") this.playCursorSound();
    } else if (item.type === "toggle") this.change(this.index(), dir > 0);
    else if (item.type === "choice") this.cycle(this.index(), dir, false);
  };

  // One tap does it; the bars follow the finger.
  Window_BgpSettings.prototype.touchX = function() {
    const p = this.worldTransform.applyInverse(new Point(TouchInput.x, TouchInput.y));
    return p.x - this.padding + this.origin.x;
  };
  Window_BgpSettings.prototype.dragTo = function(index) {
    const bar = this.barArea(index);
    this.change(index, ((this.touchX() - bar.x) / bar.w) * 100);
  };
  Window_BgpSettings.prototype.processTouch = function() {
    if (!this.isOpenAndActive()) return;
    if (TouchInput.isTriggered()) {
      const hit = this.hitIndex();
      if (hit >= 0) {
        this.select(hit);
        if (this.item(hit).type === "slider") {
          this._dragging = hit;
          this.dragTo(hit);
        } else this._tapped = hit;
      }
    } else if (this._dragging >= 0 && TouchInput.isPressed()) {
      if (TouchInput.isMoved()) this.dragTo(this._dragging);
    } else if (this.isHoverEnabled() && TouchInput.isHovered()) {
      this.onTouchSelect(false);
    }
    if (TouchInput.isReleased()) {
      if (this._dragging >= 0 && this.item(this._dragging).key === "sounds") this.playCursorSound();
      if (this._tapped >= 0 && this.hitIndex() === this._tapped) this.activateItem(this._tapped);
      this._dragging = -1;
      this._tapped = -1;
    }
    if (TouchInput.isCancelled()) this.processCancel();
  };

  function Scene_BgpSettings() { this.initialize(...arguments); }
  Scene_BgpSettings.prototype = Object.create(Scene_MenuBase.prototype);
  Scene_BgpSettings.prototype.constructor = Scene_BgpSettings;
  Scene_BgpSettings.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    const items = settingsItems().length;
    const pad = $gameSystem.windowPadding();
    settingsRowHeight = Math.min(72, Math.floor((Graphics.boxHeight - 80 - 8 - pad * 2) / items));
    const ww = 820, wh = items * settingsRowHeight + pad * 2;
    const wy = Math.max(80, (Graphics.boxHeight - wh) / 2 + 30);
    this._window = new Window_BgpSettings(new Rectangle((Graphics.boxWidth - ww) / 2, wy, ww, wh));
    this._window.setHandler("cancel", this.popScene.bind(this));
    this._window.setHandler("language", () => {
      SceneManager.push(Scene_BgpLanguage);
      SceneManager.prepareNextScene(true);
    });
    this.addWindow(this._window);
    const top = (Graphics.height - Graphics.boxHeight) / 2;
    this.addChild(textSprite(L("settings"), top + wy - 76, 40));
  };
  Scene_BgpSettings.prototype.helpAreaHeight = function() { return 0; };
  Scene_BgpSettings.prototype.terminate = function() {
    Scene_MenuBase.prototype.terminate.call(this);
    ConfigManager.save();
  };
  // The title and the game menu open this one.
  window.Scene_Options = Scene_BgpSettings;
  // VisuMZ_1_OptionsCore refreshes "its" options screen after full screen / stretch changes and
  // calls methods this screen does not have ("reading bind"): only keep its saved values.
  for (const name of ["_fullScreenOptionsCore", "_stretchScreenOptionsCore"]) {
    if (typeof Graphics[name] !== "function") continue;
    Graphics[name] = function() {
      if ("fullScreen" in ConfigManager) ConfigManager.fullScreen = !!this._isFullScreen();
      if ("stretchScreen" in ConfigManager) ConfigManager.stretchScreen = !!this._stretchEnabled;
    };
  }

  //---------------------------------------------------------------------------
  // Credits
  //---------------------------------------------------------------------------
  function Scene_BgpCredits() { this.initialize(...arguments); }
  Scene_BgpCredits.prototype = Object.create(Scene_MenuBase.prototype);
  Scene_BgpCredits.prototype.constructor = Scene_BgpCredits;
  Scene_BgpCredits.prototype.createBackground = function() { titleBackground(this); };
  Scene_BgpCredits.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    const gold = "#f0c75e", light = "#f3e6c8", soft = "#cfc6b4";
    const lines = [
      ["DIDACTIC JESUS GAME", 52, gold, 70],
      [L("aGame", "Bible Games Project"), 28, light, 70],
      [L("thanks"), 36, gold, 52],
      [L("god"), 28, light, 42],
      [L("family"), 28, light, 42],
      [L("donors"), 28, light, 40],
      ["Josep Serrano · Diamond Kalley", 26, gold, 80],
      // Kept on purpose: the VisuStella and CGMZ terms and the Spanish Bible's licence ask for credit
      [L("plugins", "VisuStella MZ · Casper Gaming (CGMZ)"), 20, soft, 30],
      [L("bible", "Berean Standard Bible · Santa Biblia libre para el mundo"), 20, soft, 30],
    ];
    const total = lines.reduce((s, l) => s + l[3], 0);
    let y = (Graphics.height - total) / 2;
    for (const [text, size, color, step] of lines) {
      this.addChild(textSprite(text, y, size, color, Math.min(Graphics.width, 1240)));
      y += step;
    }
  };
  Scene_BgpCredits.prototype.update = function() {
    Scene_MenuBase.prototype.update.call(this);
    if (Input.isTriggered("cancel") || Input.isTriggered("ok") || TouchInput.isCancelled() ||
        (TouchInput.isClicked() && !(this._cancelButton && this._cancelButton.isBeingTouched()))) {
      SoundManager.playCancel();
      this.popScene();
    }
  };

  //---------------------------------------------------------------------------
  // Name input: a clear "delete" key next to the name (only the corner back button did
  // it before, and nobody guessed), Backspace on keyboards, and page keys that show
  // what they open (accented letters / plain letters) instead of "Page".
  //---------------------------------------------------------------------------
  const DELETE_KEY = { width: 136, height: 60, gap: 14 };

  function Sprite_BgpDeleteKey() { this.initialize(...arguments); }
  Sprite_BgpDeleteKey.prototype = Object.create(Sprite_Clickable.prototype);
  Sprite_BgpDeleteKey.prototype.constructor = Sprite_BgpDeleteKey;
  Sprite_BgpDeleteKey.prototype.initialize = function(onPress) {
    Sprite_Clickable.prototype.initialize.call(this);
    this._onPress = onPress;
    this.bitmap = this.makeBitmap();
  };
  Sprite_BgpDeleteKey.prototype.makeBitmap = function() {
    const { width: w, height: h } = DELETE_KEY;
    const b = new Bitmap(w, h);
    const c = b.context;
    const round = (x, y, rw, rh, r) => {
      c.beginPath();
      c.moveTo(x + r, y); c.arcTo(x + rw, y, x + rw, y + rh, r); c.arcTo(x + rw, y + rh, x, y + rh, r);
      c.arcTo(x, y + rh, x, y, r); c.arcTo(x, y, x + rw, y, r); c.closePath();
    };
    c.save();
    round(2, 2, w - 4, h - 4, 10);
    c.fillStyle = "rgba(20, 24, 32, 0.92)"; c.fill();
    c.lineWidth = 3; c.strokeStyle = "#d9b44a"; c.stroke();
    // The backspace sign: a tag pointing left with an x inside.
    const gx = isRtl() ? w - 50 : 12, gy = h / 2, gw = 38, gh = 28;
    c.beginPath();
    c.moveTo(gx, gy); c.lineTo(gx + 11, gy - gh / 2); c.lineTo(gx + gw, gy - gh / 2);
    c.lineTo(gx + gw, gy + gh / 2); c.lineTo(gx + 11, gy + gh / 2); c.closePath();
    c.fillStyle = "#ffffff"; c.fill();
    const cx = gx + 24, d = 6;
    c.beginPath(); c.moveTo(cx - d, gy - d); c.lineTo(cx + d, gy + d); c.moveTo(cx + d, gy - d); c.lineTo(cx - d, gy + d);
    c.lineWidth = 3.5; c.lineCap = "round"; c.strokeStyle = "#141820"; c.stroke();
    c.restore();
    b._baseTexture.update();
    b.fontFace = $gameSystem.mainFontFace();
    b.fontSize = 22;
    const tx = isRtl() ? 8 : 56;
    b.drawText(L("delete"), tx, 0, w - 64, h, "center");
    return b;
  };
  Sprite_BgpDeleteKey.prototype.onPress = function() { this._onPress(); };
  Sprite_BgpDeleteKey.prototype.update = function() {
    Sprite_Clickable.prototype.update.call(this);
    // Keeps deleting while held down.
    if (this._pressed && !TouchInput.isTriggered() && TouchInput.isRepeated() && this.isBeingTouched()) {
      this._onPress();
    }
    this.setColorTone(this._pressed ? [-60, -60, -60, 0] : this._hovered ? [30, 30, 30, 0] : [0, 0, 0, 0]);
  };

  // The name moves left to leave room for the key.
  const _Window_NameEdit_left = Window_NameEdit.prototype.left;
  Window_NameEdit.prototype.left = function() {
    if (!this._bgpDeleteKey) return _Window_NameEdit_left.call(this);
    const nameWidth = (this._maxLength + 1) * this.charWidth();
    const right = this.innerWidth - DELETE_KEY.width - DELETE_KEY.gap;
    const center = (this.faceWidth() + right) / 2;
    return Math.max(this.faceWidth(), Math.min(center - nameWidth / 2, right - nameWidth));
  };

  const _Scene_Name_create = Scene_Name.prototype.create;
  Scene_Name.prototype.create = function() {
    _Scene_Name_create.call(this);
    const edit = this._editWindow, input = this._inputWindow;
    const key = new Sprite_BgpDeleteKey(() => {
      if (input.active) input.processBack();
    });
    key.x = edit.width - edit.padding - DELETE_KEY.width - 4;
    key.y = Math.floor((edit.height - DELETE_KEY.height) / 2);
    edit._bgpDeleteKey = key;
    edit.refresh();
    edit.addChild(key);
    // The corner back button also deleted letters: the new key replaces it.
    if (this._cancelButton) this._cancelButton.visible = false;
  };

  Input.keyMapper[8] = "bgpBackspace";
  // Computer keyboards: WASD walk too (two at once: diagonal, as with the arrows). W was
  // "next page" (Q/W): that moves to E, so Q/E switch tabs (the shop's Buy/Sell).
  Object.assign(Input.keyMapper, { 87: "up", 65: "left", 83: "down", 68: "right", 69: "pagedown" });
  const _Window_NameInput_processHandling = Window_NameInput.prototype.processHandling;
  Window_NameInput.prototype.processHandling = function() {
    _Window_NameInput_processHandling.call(this);
    if (this.isOpen() && this.active && Input.isRepeated("bgpBackspace")) this.processBack();
  };

  const _Window_NameInput_drawItem = Window_NameInput.prototype.drawItem;
  Window_NameInput.prototype.drawItem = function(index) {
    if (this.table()[this._page][index] !== "Page" || $gameSystem.isJapanese()) {
      return _Window_NameInput_drawItem.call(this, index);
    }
    const rect = this.itemLineRect(index);
    this.resetTextColor();
    this.drawText(this._page === 0 ? "ÁÀÜ" : "ABC", rect.x, rect.y, rect.width, "center");
  };

  //---------------------------------------------------------------------------
  // Long answers (the teacher's quizzes): the choice window keeps inside the screen and
  // answers too long for one line go on two or three lines instead of being cut.
  //---------------------------------------------------------------------------
  const CHOICE_MARGIN = 24, CHOICE_MAX_LINES = 3;
  const _Window_ChoiceList_windowWidth = Window_ChoiceList.prototype.windowWidth;
  Window_ChoiceList.prototype.windowWidth = function() {
    return Math.min(_Window_ChoiceList_windowWidth.call(this), Graphics.width - CHOICE_MARGIN);
  };
  Window_ChoiceList.prototype.bgpMaxTextWidth = function() {
    return Graphics.width - CHOICE_MARGIN - this.padding * 2 - this.colSpacing() - this.itemPadding() * 2;
  };
  // Splits a text into lines that fit in a width (between words; inside a word only when
  // it alone is too long, as in Chinese or Japanese). Text codes stay whole.
  Window_ChoiceList.prototype.bgpWrap = function(text, width) {
    const fits = s => this.textSizeEx(s).width <= width;
    if (fits(text)) return [text];
    const words = text.split(/(?<=\s)/);
    const tokens = [];
    for (const w of words) {
      if (fits(w)) tokens.push(w);
      else tokens.push(...(w.match(/\\[A-Za-z]+\[[^\]]*\]|\\.|[\s\S]/gu) || [w]));
    }
    const lines = [];
    let line = "";
    for (const t of tokens) {
      if (line && !fits((line + t).trimEnd())) { lines.push(line.trimEnd()); line = t.trimStart(); }
      else line += t;
    }
    if (line) lines.push(line.trimEnd());
    return lines;
  };
  const _Window_ChoiceList_makeCommandList = Window_ChoiceList.prototype.makeCommandList;
  Window_ChoiceList.prototype.makeCommandList = function() {
    _Window_ChoiceList_makeCommandList.call(this);
    this._bgpLines = 1;
    const width = this.bgpMaxTextWidth();
    for (const c of this._list) {
      this._bgpLines = Math.max(this._bgpLines, this.bgpWrap(c.name, width).length);
    }
    this._bgpLines = Math.min(this._bgpLines, CHOICE_MAX_LINES);
  };
  const _Window_ChoiceList_itemHeight = Window_ChoiceList.prototype.itemHeight;
  Window_ChoiceList.prototype.itemHeight = function() {
    const lines = this._bgpLines || 1;
    return _Window_ChoiceList_itemHeight.call(this) + (lines - 1) * this.lineHeight();
  };
  const _Window_ChoiceList_drawItem = Window_ChoiceList.prototype.drawItem;
  Window_ChoiceList.prototype.drawItem = function(index) {
    if (!(this._bgpLines > 1)) return _Window_ChoiceList_drawItem.call(this, index);
    const rect = this.itemRectWithPadding(index);
    const lines = this.bgpWrap(this.commandName(index), rect.width);
    while (lines.length > this._bgpLines) lines.splice(-2, 2, lines[lines.length - 2] + " " + lines[lines.length - 1]);
    const lh = this.lineHeight();
    const top = rect.y + Math.floor((rect.height - lines.length * lh) / 2);
    this.resetTextColor();
    this.changePaintOpacity(this.isCommandEnabled(index));
    lines.forEach((line, i) => this.drawTextEx(line, rect.x, top + i * lh, rect.width));
    this.changePaintOpacity(true);
  };

  //---------------------------------------------------------------------------
  // Game Over buttons in Spanish and Catalan (the other languages: i18n/ui.txt)
  //---------------------------------------------------------------------------
  const GAME_OVER = {
    es: { Continue: "Continuar", "To Title": "Volver al título" },
    ca: { Continue: "Continuar", "To Title": "Tornar al títol" },
  };
  const _Bitmap_drawText = Bitmap.prototype.drawText;
  Bitmap.prototype.drawText = function(text, ...rest) {
    if ((text === "Continue" || text === "To Title") && SceneManager._scene instanceof Scene_Gameover) {
      const t = GAME_OVER[current()];
      if (t) text = t[text];
    }
    return _Bitmap_drawText.call(this, text, ...rest);
  };

  window.BGP_Frontend = {
    deviceLanguage, fitSize, L, isNative, titleBackground, textSprite, settingsExtras,
    Scene_BgpLanguage, Scene_BgpSettings, Scene_BgpCredits,
  };
})();
