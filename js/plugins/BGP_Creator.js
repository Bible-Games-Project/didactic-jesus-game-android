//=============================================================================
// BGP_Creator.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc Joan Sabé (the creator, met in many places): one short talk that asks to rate the game, donate or join Discord.
 * @author Bible Games Project
 *
 * @param platform
 * @text Platform
 * @type select
 * @option (detect)
 * @value
 * @option android
 * @option ios
 * @option steam
 * @default
 * @desc Where the game runs, for "Rate the game". Empty: found out (the app on Android / iOS; NW.js = Steam). Build: BGP_PLATFORM.
 *
 * @param rateAndroid
 * @text Rate: Android
 * @default https://play.google.com/store/apps/details?id=com.biblegamesproject.pro
 * @desc Build: BGP_RATE_ANDROID (the demo app has its own page).
 *
 * @param rateIos
 * @text Rate: iOS
 * @default https://apps.apple.com/app/id6740145520?action=write-review
 *
 * @param rateSteam
 * @text Rate: Steam
 * @default https://store.steampowered.com/recommended/recommendgame/2138140
 *
 * @param donate
 * @text Donate
 * @default https://www.paypal.com/donate?campaign_id=5MYZAE9BRQXQ2
 * @desc The Donate button of biblegamesproject.com.
 *
 * @param discord
 * @text Discord
 * @default https://discord.gg/fY465r2kDx
 *
 * @help
 * Needs BGP_Translate (above it in the plugin list).
 *
 * Every event named "Joan Sabé" says the same, in the player's language, instead of
 * the long talk of its first page: hello and thanks, then a choice:
 * - Rate the game: the store page of the platform the game runs on (Google Play,
 *   App Store, Steam; in a browser, Google Play, or the App Store on iPhone / iPad).
 * - Donate: the donation page of the website.
 * - Join us on Discord.
 * - Maybe later.
 * At the end the event's self switch A goes ON, as the old talk did (its second page
 * waits a little and turns it OFF again). No game switch is touched.
 *
 * BGP_Creator.openURL(url) opens a link outside the game (system browser / store).
 */

(() => {
  "use strict";

  const params = PluginManager.parameters("BGP_Creator");
  const LINKS = {
    android: params.rateAndroid, ios: params.rateIos, steam: params.rateSteam,
    donate: params.donate, discord: params.discord,
  };
  const NAME = "Joan Sabé";
  const FACE = ["Actor3", 0];

  //---------------------------------------------------------------------------
  // Texts
  //---------------------------------------------------------------------------
  const KEYS = ["hello", "ask", "rate", "donate", "discord", "later", "rateThanks", "donateThanks", "discordThanks", "laterThanks"];
  const TEXTS = {
    en: ["Hello! I'm Joan Sabé, the creator of Bible Games Project. Thank you so much for playing this game!",
      "I make games so that more people can come to know Jesus. Would you like to help me?",
      "Rate the game", "Donate", "Join us on Discord", "Maybe later",
      "Thank you! A few stars and a short review help other people find the game.",
      "Thank you! Every donation, big or small, helps me make new games to make Jesus known.",
      "In our Discord you can talk with other players, share ideas and hear about new games first. See you there!",
      "No problem! God bless you, and enjoy the game."],
    es: ["¡Hola! Soy Joan Sabé, el creador de Bible Games Project. ¡Muchas gracias por jugar a este juego!",
      "Hago juegos para que más personas puedan conocer a Jesús. ¿Quieres ayudarme?",
      "Valorar el juego", "Donar", "Únete a Discord", "Quizá más tarde",
      "¡Gracias! Unas estrellas y una breve reseña ayudan a que otras personas encuentren el juego.",
      "¡Gracias! Cada donativo, grande o pequeño, me ayuda a hacer nuevos juegos para dar a conocer a Jesús.",
      "En nuestro Discord puedes hablar con otros jugadores, compartir ideas y enterarte antes que nadie de los nuevos juegos. ¡Nos vemos allí!",
      "¡No pasa nada! Que Dios te bendiga, y disfruta del juego."],
    ca: ["Hola! Sóc en Joan Sabé, el creador de Bible Games Project. Moltes gràcies per jugar a aquest joc!",
      "Faig jocs perquè més persones puguin conèixer Jesús. Vols ajudar-me?",
      "Valorar el joc", "Fer un donatiu", "Uneix-te al Discord", "Potser més tard",
      "Gràcies! Unes quantes estrelles i una ressenya breu ajuden altres persones a trobar el joc.",
      "Gràcies! Cada donatiu, gran o petit, m'ajuda a fer jocs nous per donar a conèixer Jesús.",
      "Al nostre Discord pots parlar amb altres jugadors, compartir idees i assabentar-te abans que ningú dels jocs nous. Ens hi veiem!",
      "Cap problema! Que Déu et beneeixi, i gaudeix del joc."],
    fr: ["Bonjour ! Je suis Joan Sabé, le créateur de Bible Games Project. Merci beaucoup de jouer à ce jeu !",
      "Je crée des jeux pour que davantage de personnes puissent connaître Jésus. Veux-tu m'aider ?",
      "Noter le jeu", "Faire un don", "Rejoindre le Discord", "Peut-être plus tard",
      "Merci ! Quelques étoiles et un petit avis aident d'autres personnes à trouver le jeu.",
      "Merci ! Chaque don, petit ou grand, m'aide à créer de nouveaux jeux pour faire connaître Jésus.",
      "Sur notre Discord, tu peux parler avec d'autres joueurs, partager tes idées et découvrir les nouveaux jeux en premier. À bientôt là-bas !",
      "Pas de souci ! Que Dieu te bénisse, et profite bien du jeu."],
    de: ["Hallo! Ich bin Joan Sabé, der Gründer von Bible Games Project. Vielen Dank, dass du dieses Spiel spielst!",
      "Ich mache Spiele, damit mehr Menschen Jesus kennenlernen können. Möchtest du mir helfen?",
      "Spiel bewerten", "Spenden", "Zum Discord", "Vielleicht später",
      "Danke! Ein paar Sterne und eine kurze Bewertung helfen anderen, das Spiel zu finden.",
      "Danke! Jede Spende, ob groß oder klein, hilft mir, neue Spiele zu machen, um Jesus bekannt zu machen.",
      "In unserem Discord kannst du mit anderen Spielern reden, Ideen teilen und als Erster von neuen Spielen erfahren. Bis bald dort!",
      "Kein Problem! Gott segne dich, und viel Freude mit dem Spiel."],
    it: ["Ciao! Sono Joan Sabé, il creatore di Bible Games Project. Grazie mille per giocare a questo gioco!",
      "Creo giochi perché più persone possano conoscere Gesù. Vuoi aiutarmi?",
      "Valuta il gioco", "Fai una donazione", "Unisciti al Discord", "Forse più tardi",
      "Grazie! Qualche stella e una breve recensione aiutano altre persone a trovare il gioco.",
      "Grazie! Ogni donazione, grande o piccola, mi aiuta a creare nuovi giochi per far conoscere Gesù.",
      "Nel nostro Discord puoi parlare con altri giocatori, condividere idee e scoprire per primo i nuovi giochi. Ci vediamo lì!",
      "Nessun problema! Dio ti benedica, e buon divertimento con il gioco."],
    "pt-BR": ["Olá! Eu sou Joan Sabé, o criador do Bible Games Project. Muito obrigado por jogar este jogo!",
      "Eu faço jogos para que mais pessoas possam conhecer Jesus. Você quer me ajudar?",
      "Avaliar o jogo", "Fazer uma doação", "Entrar no Discord", "Talvez mais tarde",
      "Obrigado! Algumas estrelas e uma avaliação curta ajudam outras pessoas a encontrar o jogo.",
      "Obrigado! Cada doação, grande ou pequena, me ajuda a fazer novos jogos para tornar Jesus conhecido.",
      "No nosso Discord você pode conversar com outros jogadores, compartilhar ideias e saber dos novos jogos antes de todo mundo. Até lá!",
      "Sem problema! Deus te abençoe, e aproveite o jogo."],
    pl: ["Cześć! Jestem Joan Sabé, twórca Bible Games Project. Bardzo dziękuję, że grasz w tę grę!",
      "Tworzę gry, aby więcej osób mogło poznać Jezusa. Chcesz mi pomóc?",
      "Oceń grę", "Wesprzyj", "Dołącz do Discorda", "Może później",
      "Dziękuję! Kilka gwiazdek i krótka recenzja pomagają innym znaleźć tę grę.",
      "Dziękuję! Każdy datek, duży czy mały, pomaga mi tworzyć nowe gry, aby ludzie poznawali Jezusa.",
      "Na naszym Discordzie możesz rozmawiać z innymi graczami, dzielić się pomysłami i jako pierwszy dowiadywać się o nowych grach. Do zobaczenia!",
      "Nie ma sprawy! Niech Bóg ci błogosławi, miłej gry."],
    ru: ["Привет! Я Жоан Сабе, создатель Bible Games Project. Большое спасибо, что играешь в эту игру!",
      "Я делаю игры, чтобы больше людей могли узнать Иисуса. Хочешь мне помочь?",
      "Оценить игру", "Поддержать", "Наш Discord", "Может, позже",
      "Спасибо! Несколько звёзд и короткий отзыв помогают другим людям найти игру.",
      "Спасибо! Каждое пожертвование, большое или маленькое, помогает мне делать новые игры, чтобы люди узнавали Иисуса.",
      "В нашем Discord можно общаться с другими игроками, делиться идеями и первым узнавать о новых играх. До встречи там!",
      "Ничего страшного! Да благословит тебя Бог, приятной игры."],
    ja: ["こんにちは！私はジョアン・サベ、Bible Games Projectの制作者です。このゲームを遊んでくれて本当にありがとう！",
      "もっと多くの人にイエスを知ってもらうために、ゲームを作っています。手伝ってくれますか？",
      "ゲームを評価する", "寄付する", "Discordに参加", "また今度",
      "ありがとう！星とひとことレビューが、ほかの人がこのゲームを見つける助けになります。",
      "ありがとう！寄付は大きくても小さくても、イエスを伝える新しいゲーム作りの助けになります。",
      "Discordでは、ほかのプレイヤーと話したり、アイデアを伝えたり、新作の情報をいち早く知ったりできます。そこで会いましょう！",
      "大丈夫ですよ！神さまの祝福がありますように。ゲームを楽しんでね。"],
    ko: ["안녕하세요! 저는 Bible Games Project를 만든 조안 사베예요. 이 게임을 해 줘서 정말 고마워요!",
      "더 많은 사람이 예수님을 알 수 있도록 게임을 만들고 있어요. 저를 도와주시겠어요?",
      "게임 평가하기", "후원하기", "Discord 참여하기", "다음에 할게요",
      "고마워요! 별점과 짧은 리뷰는 다른 사람들이 이 게임을 찾는 데 도움이 돼요.",
      "고마워요! 크든 작든 모든 후원은 예수님을 알리는 새 게임을 만드는 데 큰 도움이 돼요.",
      "우리 Discord에서는 다른 플레이어와 이야기하고, 아이디어를 나누고, 새 게임 소식을 가장 먼저 들을 수 있어요. 거기서 만나요!",
      "괜찮아요! 하느님께서 축복해 주시길 바라요. 게임 즐겁게 하세요."],
    tr: ["Merhaba! Ben Joan Sabé, Bible Games Project'in yaratıcısıyım. Bu oyunu oynadığın için çok teşekkür ederim!",
      "Daha fazla insan İsa'yı tanıyabilsin diye oyunlar yapıyorum. Bana yardım etmek ister misin?",
      "Oyunu değerlendir", "Bağış yap", "Discord'a katıl", "Belki sonra",
      "Teşekkürler! Birkaç yıldız ve kısa bir yorum, başkalarının oyunu bulmasına yardım eder.",
      "Teşekkürler! Büyük ya da küçük her bağış, İsa'yı tanıtmak için yeni oyunlar yapmama yardım ediyor.",
      "Discord sunucumuzda diğer oyuncularla konuşabilir, fikirlerini paylaşabilir ve yeni oyunları herkesten önce duyabilirsin. Orada görüşürüz!",
      "Sorun değil! Tanrı seni kutsasın, oyunun tadını çıkar."],
    ar: ["مرحبًا! أنا جوان سابيه، صانع Bible Games Project. شكرًا جزيلًا لأنك {تلعب|تلعبين} هذه اللعبة!",
      "أصنع الألعاب لكي يتعرّف المزيد من الناس على يسوع. هل {تريد|تريدين} أن {تساعدني|تساعديني}؟",
      "تقييم اللعبة", "التبرّع", "الانضمام إلى Discord", "ربما لاحقًا",
      "شكرًا! بعض النجوم ومراجعة قصيرة تساعد الآخرين على اكتشاف اللعبة.",
      "شكرًا! كل تبرّع، كبيرًا كان أو صغيرًا، يساعدني على صنع ألعاب جديدة للتعريف بيسوع.",
      "في Discord يمكنك التحدث مع لاعبين آخرين ومشاركة أفكارك ومعرفة الألعاب الجديدة قبل الجميع. نلقاك هناك!",
      "لا بأس! باركك الله، {واستمتع|واستمتعي} باللعبة."],
    "zh-Hans": ["你好！我是霍安·萨贝，Bible Games Project 的创作者。非常感谢你玩这款游戏！",
      "我制作游戏，是为了让更多人认识耶稣。你愿意帮助我吗？",
      "给游戏评分", "捐款支持", "加入 Discord", "以后再说",
      "谢谢！几颗星和一句简短的评价，能帮助更多人找到这款游戏。",
      "谢谢！每一笔捐款，无论多少，都能帮助我制作新的游戏，让更多人认识耶稣。",
      "在我们的 Discord 里，你可以和其他玩家聊天、分享想法，并第一时间了解新游戏。到时见！",
      "没关系！愿天主祝福你，祝你玩得开心。"],
  };
  const current = () => (window.BGP_Translate ? BGP_Translate.currentLanguage() : "en");
  const T = key => {
    const t = TEXTS[current()] || TEXTS.en;
    return t[KEYS.indexOf(key)] || TEXTS.en[KEYS.indexOf(key)];
  };

  //---------------------------------------------------------------------------
  // Links
  //---------------------------------------------------------------------------
  const isNative = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  function platform() {
    const cap = window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform();
    if (cap === "android" || cap === "ios") return cap;
    if (params.platform) return params.platform;
    if (Utils.isNwjs()) return "steam";
    const ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    return "android";
  }

  // Outside the game: the app hands the address to the system (browser, store app);
  // NW.js (desktop, Steam) to Steam's browser; a browser opens a new tab.
  function openURL(url) {
    if (!url) return;
    // NW.js = the Steam version: Steam's own browser (steam://openurl/), which is always
    // running. The system browser, when closed, opened on its home page the first time
    // and lost the address (owner, 21 Dec 2026).
    if (Utils.isNwjs() && window.nw && nw.Shell) {
      nw.Shell.openExternal(/^https?:/.test(url) ? "steam://openurl/" + url : url);
    }
    else if (isNative()) window.location.href = url;
    else window.open(url, "_blank", "noopener");
  }

  //---------------------------------------------------------------------------
  // The talk, as event commands (so it looks and works as every other talk)
  //---------------------------------------------------------------------------
  function message(out, indent, text) {
    const layout = window.BGP_Translate && BGP_Translate.layout;
    const boxes = layout ? layout(text, true) : [[text]];
    for (const box of boxes) {
      out.push({ code: 101, indent, parameters: [FACE[0], FACE[1], 0, 2, NAME] });
      for (const line of box) out.push({ code: 401, indent, parameters: [line] });
    }
  }

  function talk() {
    const out = [];
    message(out, 0, T("hello"));
    message(out, 0, T("ask"));
    const options = [
      ["rate", "rateThanks", `BGP_Creator.open("rate")`],
      ["donate", "donateThanks", `BGP_Creator.open("donate")`],
      ["discord", "discordThanks", `BGP_Creator.open("discord")`],
      ["later", "laterThanks", null],
    ];
    const names = options.map(o => T(o[0]));
    out.push({ code: 102, indent: 0, parameters: [names, names.length - 1, 0, 2, 0] });
    options.forEach(([key, thanks, script], i) => {
      out.push({ code: 402, indent: 0, parameters: [i, names[i]] });
      message(out, 1, T(thanks));
      if (script) out.push({ code: 355, indent: 1, parameters: [script] });
      out.push({ code: 0, indent: 1, parameters: [] });
    });
    out.push({ code: 404, indent: 0, parameters: [] });
    out.push({ code: 123, indent: 0, parameters: ["A", 0] }); // as the old talk ended
    out.push({ code: 0, indent: 0, parameters: [] });
    return out;
  }

  // One list per language (the same list object each time: the translation plugin
  // keeps its work per list).
  const talks = {};
  function talkList() {
    const key = current();
    if (!talks[key]) talks[key] = talk();
    return talks[key];
  }

  const isCreator = event => {
    const data = event.event && event.event();
    return !!data && data.name === NAME;
  };
  const _Game_Event_list = Game_Event.prototype.list;
  Game_Event.prototype.list = function() {
    if (this._pageIndex === 0 && isCreator(this)) return talkList();
    return _Game_Event_list.call(this);
  };

  window.BGP_Creator = {
    platform,
    openURL,
    open(what) {
      openURL(what === "rate" ? LINKS[platform()] || LINKS.android : LINKS[what]);
    },
  };
})();
