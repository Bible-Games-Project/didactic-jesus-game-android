//=============================================================================
// BGP_Demo.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Demo version: the game ends after the Annunciation at the well.
 * @author Bible Games Project
 *
 * @param demo
 * @text Demo version
 * @type boolean
 * @default false
 * @desc On in the demo builds (scripts/build.mjs sets it when BGP_DEMO=1).
 *
 * @param storeUrl
 * @text Full game link
 * @type string
 * @default https://play.google.com/store/apps/details?id=com.biblegamesproject.pro
 * @desc Where "Get the full game" leads (build: BGP_STORE_URL). Empty: no button.
 *
 * @help
 * Needs BGP_Translate and BGP_Frontend (above it in the plugin list).
 *
 * Off in the full game. On (plugin setting, or "?demo=1" in the page address to try
 * it in a browser):
 * - The game starts at session 1 only: the "Do you want to start at the beginning?"
 *   question of the first map (Map069) is answered "Yes" without showing it.
 * - When the angel Gabriel's announcement at the well (Map031 event 83) has ended,
 *   switch 160 is on: once no event is running any more, an end-of-demo screen
 *   invites the player to the full game and then goes back to the title.
 * Only reads switches, never changes them.
 */

(() => {
  "use strict";

  const params = PluginManager.parameters("BGP_Demo");
  const query = new URLSearchParams(window.location.search).get("demo");
  const DEMO = query != null ? query !== "0" : params.demo === "true";
  const STORE_URL = String(params.storeUrl || "").trim();
  const END_SWITCH = 160; // set by the Annunciation at the well, as it ends

  //---------------------------------------------------------------------------
  // Texts
  //---------------------------------------------------------------------------
  const KEYS = ["title", "body", "full", "back"];
  const TEXTS = {
    en: ["End of the demo",
      "The angel Gabriel has announced to Mary that she will be the mother of Jesus, the Son of God. The story goes on in the full game: the birth of Jesus in Bethlehem, his miracles and parables, his Passion and his Resurrection.",
      "Get the full game", "Back to the title"],
    es: ["Fin de la demo",
      "El ángel Gabriel ha anunciado a María que será la madre de Jesús, el Hijo de Dios. La historia continúa en el juego completo: el nacimiento de Jesús en Belén, sus milagros y parábolas, su Pasión y su Resurrección.",
      "Consigue el juego completo", "Volver al título"],
    ca: ["Fi de la demo",
      "L'àngel Gabriel ha anunciat a Maria que serà la mare de Jesús, el Fill de Déu. La història continua en el joc complet: el naixement de Jesús a Betlem, els seus miracles i paràboles, la seva Passió i la seva Resurrecció.",
      "Aconsegueix el joc complet", "Tornar al títol"],
    fr: ["Fin de la démo",
      "L'ange Gabriel a annoncé à Marie qu'elle sera la mère de Jésus, le Fils de Dieu. L'histoire continue dans le jeu complet : la naissance de Jésus à Bethléem, ses miracles et ses paraboles, sa Passion et sa Résurrection.",
      "Obtenir le jeu complet", "Retour à l'écran titre"],
    de: ["Ende der Demo",
      "Der Engel Gabriel hat Maria verkündet, dass sie die Mutter Jesu, des Sohnes Gottes, sein wird. Die Geschichte geht im vollständigen Spiel weiter: die Geburt Jesu in Betlehem, seine Wunder und Gleichnisse, sein Leiden und seine Auferstehung.",
      "Vollversion holen", "Zum Titelbildschirm"],
    it: ["Fine della demo",
      "L'angelo Gabriele ha annunciato a Maria che sarà la madre di Gesù, il Figlio di Dio. La storia continua nel gioco completo: la nascita di Gesù a Betlemme, i suoi miracoli e le sue parabole, la sua Passione e la sua Risurrezione.",
      "Ottieni il gioco completo", "Torna al titolo"],
    "pt-BR": ["Fim da demo",
      "O anjo Gabriel anunciou a Maria que ela será a mãe de Jesus, o Filho de Deus. A história continua no jogo completo: o nascimento de Jesus em Belém, seus milagres e parábolas, sua Paixão e sua Ressurreição.",
      "Obter o jogo completo", "Voltar ao título"],
    pl: ["Koniec wersji demo",
      "Anioł Gabriel zwiastował Maryi, że zostanie Matką Jezusa, Syna Bożego. Historia toczy się dalej w pełnej wersji gry: narodziny Jezusa w Betlejem, Jego cuda i przypowieści, Jego Męka i Zmartwychwstanie.",
      "Zdobądź pełną wersję", "Powrót do ekranu tytułowego"],
    ru: ["Конец демоверсии",
      "Ангел Гавриил возвестил Марии, что она станет Матерью Иисуса, Сына Божьего. История продолжается в полной версии игры: Рождество Иисуса в Вифлееме, Его чудеса и притчи, Его Страсти и Воскресение.",
      "Получить полную версию", "На титульный экран"],
    ja: ["体験版はここまでです",
      "天使ガブリエルはマリアに、神の子イエスの母となることを告げました。物語は製品版に続きます。ベツレヘムでのイエスの誕生、奇跡とたとえ話、受難と復活。",
      "製品版を入手", "タイトルへ戻る"],
    ko: ["데모는 여기까지입니다",
      "천사 가브리엘이 마리아에게 하느님의 아드님이신 예수님의 어머니가 될 것을 알렸습니다. 이야기는 정식 버전에서 계속됩니다. 베들레헴에서의 예수님 탄생, 기적과 비유, 수난과 부활.",
      "정식 버전 받기", "타이틀로 돌아가기"],
    tr: ["Demonun sonu",
      "Melek Cebrail, Meryem'e Tanrı'nın Oğlu İsa'nın annesi olacağını müjdeledi. Hikâye tam sürümde devam ediyor: İsa'nın Beytlehem'de doğuşu, mucizeleri ve benzetmeleri, çektiği acılar ve dirilişi.",
      "Tam sürümü edin", "Başlık ekranına dön"],
    ar: ["نهاية النسخة التجريبية",
      "بشّر الملاك جبرائيل مريم بأنها ستكون أمّ يسوع، ابن الله. تستمر القصة في اللعبة الكاملة: ميلاد يسوع في بيت لحم، ومعجزاته وأمثاله، وآلامه وقيامته.",
      "احصل على اللعبة الكاملة", "العودة إلى شاشة العنوان"],
    "zh-Hans": ["试玩版到此结束",
      "天使加俾额尔告诉玛利亚，她将成为天主之子耶稣的母亲。故事在完整版中继续：耶稣在白冷诞生，他的奇迹与比喻，他的受难与复活。",
      "获取完整版", "返回标题"],
  };
  const current = () => (window.BGP_Translate ? BGP_Translate.currentLanguage() : "en");
  const T = key => {
    const t = TEXTS[current()] || TEXTS.en;
    return t[KEYS.indexOf(key)] || TEXTS.en[KEYS.indexOf(key)];
  };
  const isRtl = () => current() === "ar";
  const bidi = s => (isRtl() && s ? "\u202B" + s : s);
  const noSpaces = () => ["ja", "zh-Hans"].includes(current());

  const CREAM = "#f3e6c8", GOLD = "#f0c75e";

  window.BGP_Demo = { isDemo: () => DEMO };
  if (!DEMO) return;

  //---------------------------------------------------------------------------
  // Session 1 only: the "start at the beginning?" question is answered Yes.
  //---------------------------------------------------------------------------
  const _Game_Interpreter_command101 = Game_Interpreter.prototype.command101;
  Game_Interpreter.prototype.command101 = function(params) {
    if ($gameMap.mapId() === 69 && this._eventId === 4 && !$gameMessage.isBusy()) {
      let j = this._index + 1;
      while (this._list[j] && this._list[j].code === 401) j++;
      const next = this._list[j];
      if (next && next.code === 102 && next.parameters[0].length === 2) {
        this._index = j; // past the question; the next command is the "Yes" branch
        this._branch[this._indent] = 0;
        return true;
      }
    }
    return _Game_Interpreter_command101.call(this, params);
  };

  //---------------------------------------------------------------------------
  // The end: once the Annunciation at the well is over
  //---------------------------------------------------------------------------
  const isOver = () =>
    $gameSwitches.value(END_SWITCH) && !$gameMap.isEventRunning() && !$gameMessage.isBusy() &&
    !$gamePlayer.isTransferring();

  const _Scene_Map_update = Scene_Map.prototype.update;
  Scene_Map.prototype.update = function() {
    _Scene_Map_update.call(this);
    if (!this._bgpDemoEnding && this.isActive() && !SceneManager.isSceneChanging() && isOver()) {
      this._bgpDemoEnding = true;
      this.fadeOutAll();
      SceneManager.goto(Scene_BgpDemoEnd);
    }
  };

  // Words in lines no wider than maxWidth (letter by letter in Japanese and Chinese).
  function wrap(bitmap, text, maxWidth) {
    const parts = noSpaces() ? Array.from(text) : text.split(" ");
    const glue = noSpaces() ? "" : " ";
    const lines = [];
    let line = "";
    for (const part of parts) {
      const tryLine = line ? line + glue + part : part;
      if (line && bitmap.measureTextWidth(tryLine) > maxWidth) {
        lines.push(line);
        line = part;
      } else {
        line = tryLine;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function Window_BgpDemoCommand() { this.initialize(...arguments); }
  Window_BgpDemoCommand.prototype = Object.create(Window_HorzCommand.prototype);
  Window_BgpDemoCommand.prototype.constructor = Window_BgpDemoCommand;
  Window_BgpDemoCommand.prototype.maxCols = function() { return this._list ? Math.max(1, this._list.length) : 2; };
  Window_BgpDemoCommand.prototype.itemHeight = function() { return 64; };
  Window_BgpDemoCommand.prototype.makeCommandList = function() {
    if (STORE_URL) this.addCommand(T("full"), "full");
    this.addCommand(T("back"), "back");
  };
  Window_BgpDemoCommand.prototype.itemTextAlign = function() { return "center"; };
  Window_BgpDemoCommand.prototype.drawItem = function(index) {
    const rect = this.itemLineRect(index);
    this.resetTextColor();
    this.contents.fontSize = 26;
    if (index === 0 && STORE_URL) this.changeTextColor(GOLD);
    this.drawText(this.commandName(index), rect.x, rect.y, rect.width, "center");
  };

  function Scene_BgpDemoEnd() { this.initialize(...arguments); }
  Scene_BgpDemoEnd.prototype = Object.create(Scene_Base.prototype);
  Scene_BgpDemoEnd.prototype.constructor = Scene_BgpDemoEnd;
  Scene_BgpDemoEnd.prototype.create = function() {
    Scene_Base.prototype.create.call(this);
    const F = window.BGP_Frontend;
    if (F && F.titleBackground) F.titleBackground(this);
    // (darker than the credits: the text is longer and must read well over the picture)
    const shade = new Sprite(new Bitmap(Graphics.width, Graphics.height));
    shade.bitmap.fillAll("rgba(8, 8, 16, 0.6)");
    this.addChild(shade);
    const width = Math.min(Graphics.width - 80, 1040);
    const body = new Sprite(new Bitmap(width, 10));
    body.bitmap.fontFace = $gameSystem.mainFontFace();
    body.bitmap.fontSize = 30;
    const lines = wrap(body.bitmap, T("body"), width - 20);
    const lineH = 46, titleH = 90, buttonsH = 64 + 24, gap = 50;
    const total = titleH + lines.length * lineH + gap + buttonsH;
    let y = Math.max(16, (Graphics.height - total) / 2);
    if (F && F.textSprite) this.addChild(F.textSprite(bidi(T("title")), y, 56, GOLD, width));
    y += titleH;
    body.bitmap = new Bitmap(width, lines.length * lineH + 12);
    const b = body.bitmap;
    b.fontFace = $gameSystem.mainFontFace();
    b.fontSize = 30;
    b.textColor = CREAM;
    b.outlineColor = "rgba(0, 0, 0, 0.8)";
    b.outlineWidth = 6;
    lines.forEach((line, i) => b.drawText(bidi(line), 0, i * lineH, width, lineH, "center"));
    body.x = (Graphics.width - width) / 2;
    body.y = y;
    this.addChild(body);
    y += lines.length * lineH + gap;

    this.createWindowLayer();
    const ww = STORE_URL ? Math.min(Graphics.boxWidth - 40, 860) : 420;
    const wh = 64 + $gameSystem.windowPadding() * 2 + 8;
    const win = new Window_BgpDemoCommand(new Rectangle((Graphics.boxWidth - ww) / 2, y - (Graphics.height - Graphics.boxHeight) / 2, ww, wh));
    win.setHandler("full", this.openStore.bind(this));
    win.setHandler("back", this.toTitle.bind(this));
    this.addWindow(win);
    this._commandWindow = win;
  };
  Scene_BgpDemoEnd.prototype.start = function() {
    Scene_Base.prototype.start.call(this);
    this.startFadeIn(this.fadeSpeed(), false);
  };
  Scene_BgpDemoEnd.prototype.openStore = function() {
    if (window.BGP_Creator) {
      BGP_Creator.openURL(STORE_URL);
    } else {
      // In the app the system opens the store; in a browser, a new tab.
      const native = window.BGP_Frontend && BGP_Frontend.isNative && BGP_Frontend.isNative();
      if (native) window.location.href = STORE_URL;
      else window.open(STORE_URL, "_blank", "noopener");
    }
    this._commandWindow.activate();
  };
  Scene_BgpDemoEnd.prototype.toTitle = function() {
    this.fadeOutAll();
    SceneManager.goto(Scene_Title);
  };

  window.BGP_Demo.Scene_BgpDemoEnd = Scene_BgpDemoEnd;
})();
