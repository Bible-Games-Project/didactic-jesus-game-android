// One number twice on one day (Mark 5:25-42) — the crowd of Tiberias in the game (Map079, where the
// game's woman with the bleeding, EV024 "Dona Hemorragies", stands in the crowd) and the house of
// the little girl (Map080, "Casa Talita Kum": the girl EV001 lying, her parents, and Peter, James and
// John with switch 291).
// Checked with scripts/i18n/bible.mjs (BSB): a woman had suffered from bleeding for twelve years
// (5:25); she had spent all she had on many physicians, to no avail; her condition only grew worse
// (5:26); she came up through the crowd behind Him and touched His cloak: "If only I touch His
// garments, I will be healed" (5:27-28); immediately her bleeding stopped and she was healed (5:29);
// Jesus took the girl by the hand: "Talitha koum!", which means "Little girl, I say to you, get up!"
// (5:41); immediately the girl got up and began to walk around (she was twelve years old) (5:42).
export default {
  id: "talitha-twelve",
  title: "The same number shows up twice in one day. Did you spot it? 🔢",
  kicker: "Count them",
  accent: "#ff4d8d",
  pose: "v3",
  cta: "games",
  music: { file: "Secrets1.mp3", from: 50 },
  post: {
    summary: "In the crowd around Jesus was a woman who had been bleeding for twelve years. She had spent all she had on doctors and only grew worse. She touched His cloak and at once she was healed. Then, in a house, Jesus took a little girl by the hand: Talitha koum! Little girl, I say to you, get up! She got up and walked around. She was twelve years old.",
    citation: "Mark 5:25-42",
    hashtags: ["#Jesus", "#TalithaKoum", "#Healing", "#Miracle", "#Bible", "#BibleFacts", "#GospelOfMark", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "On one single day, the same number shows up twice. Can you spot it?", hook: "One number, *twice*, in one *day*", hold: 0.2 },
    { say: "In the crowd around Jesus was a woman who had been bleeding for twelve years.", shot: "crowd", cut: true, ref: "Mark 5:25",
      pop: ["*12 years*", 3.4], sfx: [[3.4, "Decision2", 40]] },
    { say: "She had spent all she had on doctors, and only grew worse.", shot: "worse", cut: true, ref: "Mark 5:26",
      sfx: [[0.8, "Coin", 30], [1.3, "Coin", 30], [1.8, "Coin", 30]] },
    { say: "She touched His cloak, and at once, she was healed!", shot: "touch", cut: true, ref: "Mark 5:27-29",
      sfx: [[1.4, "Saint5", 40]] },
    { say: "Then, in a house, Jesus took a little girl by the hand. Talitha koum! Little girl, get up!", shot: "girl", cut: true, ref: "Mark 5:41",
      sfx: [[3.6, "Saint2", 40]] },
    { say: "She got up and walked around. She was twelve years old!", shot: "up", cut: true, ref: "Mark 5:42",
      pop: ["*12 years old*", 2.2], sfx: [[0.6, "Jump1", 35], [2.2, "Decision2", 40]] },
    { role: "ask", say: "Twelve years of waiting, twelve years of life. Which moment moves you more? Tell us below!", ask: "Which one *moves* you?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(79, 45, 21, { size: [540, 960], dir: 8, switches: { 291: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // Jesus walking in the crowd; the woman just behind Him
      F.spawn("jesus", "1. Jesús", 0, 45, 15, 2, { speed: 3 });
      F.set(24, { x: 45, y: 17, dir: 8 });
      // the crowd pressing around Him
      const spots = { 9: [44, 16, 6], 10: [46, 16, 4], 11: [43, 15, 6], 12: [47, 15, 4], 13: [44, 14, 2], 14: [46, 14, 2], 15: [43, 17, 8], 16: [47, 17, 8] };
      for (const id in spots) F.set(+id, { x: spots[id][0], y: spots[id][1], dir: spots[id][2] });
      F.cam(44.5, 16.2, 2.2);
      F.cam(44.6, 16.2, 2.4, 240);
    },
    crowd: F => {
      F.walk("jesus", [{ wait: 20 }, { turn: 4 }, { wait: 60 }, { turn: 2 }]);
      Props.light("her", 45, 16.6, { r: 60 });
      Props.lightTo("her", 0.7, 30, 120);
      F.cam(45, 16, 2.0);
      F.cam(45, 16.4, 2.6, 240);
    },
    worse: F => {
      // her money going, coin after coin
      for (let i = 0; i < 5; i++) {
        Props.thing("c" + i, "coin", 44.6 + i * 0.2, 16.2, { scale: 1.2, visible: false });
        Props.show("c" + i, true, 6, 10 + i * 6);
        Props.move("c" + i, 44.6 + i * 0.2, 15.2, 30, 40 + i * 8);
        Props.show("c" + i, false, 10, 60 + i * 8);
      }
      F.walk(24, [{ wait: 120 }, { balloon: 6 }]);
      F.cam(45, 16.6, 3.0);
      F.cam(45, 16.6, 3.3, 220);
    },
    touch: F => {
      Props.lightTo("her", 0, 10);
      F.set("jesus", { x: 45, y: 15, dir: 2 });
      F.walk("jesus", [{ turn: 8 }]);
      F.walk(24, [{ wait: 10 }, 8, { wait: 20 }, { script: "$gameTemp.requestAnimation([this], 46)" }, { wait: 30 }, { balloon: 4 }]);
      F.walk("jesus", [{ wait: 70 }, { turn: 2 }, { balloon: 1 }]);
      F.cam(45, 16, 2.8);
      F.cam(45, 16, 3.1, 220);
    },
    girl: F => {
      // into the girl's house (the map is loaded during the cut)
      F.set("jesus", { x: 8, y: 9, dir: 6 });
      $gamePlayer.reserveTransfer(80, 14, 11, 2, 2);
      F.walk("jesus", [{ wait: 100 }, { balloon: 8 }]);
      F.cam(8.6, 8.2, 3.0);
      F.cam(8.6, 8.6, 3.4, 260);
    },
    up: F => {
      F.set("jesus", { x: 8, y: 9, dir: 6 });
      F.walk(1, [{ wait: 6 }, { script: "$gameTemp.requestAnimation([this], 46)" }, { wait: 24 },
        { script: "this.setImage('People1', 3); this._originalPattern = 1; this.setPattern(1); this.setDirection(4)" },
        { jump: [0, 0] }, { wait: 10 }, { turn: 2 }, { wait: 12 }, { turn: 6 }, { wait: 12 }, { turn: 8 }, { wait: 12 }, { turn: 4 }, { balloon: 4 }]);
      F.walk("jesus", [{ wait: 90 }, { balloon: 1 }]);
      F.cam(8.6, 8.6, 3.2);
      F.cam(8.6, 8.6, 3.5, 230);
    },
    end: F => {
      F.cam(8.6, 8.4, 2.9);
      F.cam(8.6, 8.4, 3.2, 240);
    },
  },
};
