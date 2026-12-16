// How much wine at Cana? (John 2:1-11) — the wedding house of Cana in the game (Map039:
// its six stone jars by the wall, the bride and groom, Mary, the servants).
// Checked with scripts/i18n/bible.mjs (BSB): the wine ran out (2:3); six stone water jars,
// each holding twenty to thirty gallons (2:6); filled to the brim (2:7); the master of the
// banquet: "you have saved the fine wine until now" (2:10); the first of His signs (2:11).
// 6 x 20-30 gallons = 120-180 gallons (only the multiplication of the Bible's numbers).
export default {
  id: "cana-jars",
  title: "How much wine did Jesus really make at Cana? 🍷",
  kicker: "Do the math",
  accent: "#ff8fa3",
  pose: "v1",
  cta: "play",
  music: { file: "Secrets2.mp3", from: 10 },
  post: {
    summary: "At a wedding in Cana, the wine ran out. There were six stone water jars there, each holding twenty to thirty gallons. Jesus had them filled to the brim, and the water became wine: about 120 to 180 gallons. And the master of the banquet said the best wine had been saved until now. It was the first of His signs.",
    citation: "John 2:1-11",
    hashtags: ["#Jesus", "#Bible", "#Miracle", "#Cana", "#WaterIntoWine", "#BibleFacts", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "How much wine did Jesus make at Cana?", hook: "How much *wine* did Jesus make at Cana?", hold: 0.2 },
    { say: "At a wedding in Cana, the wine ran out.", shot: "ranout", cut: true, ref: "John 2:3",
      sfx: [[1.4, "Disappointment", 35]] },
    { say: "There were six stone water jars, each holding twenty to thirty gallons.", shot: "jars", cut: true, ref: "John 2:6",
      pop: [["*6*", 0.4], ["*20-30*", 2.3]],
      sfx: [[0.2, "Cursor2", 40], [0.35, "Cursor2", 40, 105], [0.5, "Cursor2", 40, 110], [0.65, "Cursor2", 40, 115], [0.8, "Cursor2", 40, 120], [0.95, "Cursor2", 40, 125]] },
    { say: "They filled them to the brim, and the water became wine.", shot: "fill", cut: true, ref: "John 2:7-9",
      sfx: [[0.4, "Water1", 45], [1.0, "Water2", 40], [2.4, "Saint5", 45], [2.5, "Liquid", 40]] },
    { say: "That's about one hundred twenty to one hundred eighty gallons!", shot: "lots", cut: true, pop: ["*120-180*", 0.5],
      sfx: [[0.5, "Item3", 45], [0.6, "Applause1", 25]] },
    { say: "And the master of the banquet said: you have saved the best for now!", shot: "best", cut: true, ref: "John 2:10",
      sfx: [[0.6, "Saint2", 35]] },
    { role: "ask", say: "Did you know it was that much? Tell us below!", ask: "Did you know it was *that* *much*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  prepare: F => {
    F.newGame(39, 19, 19, { size: [540, 960], dir: 4 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { image: ["1. Jesús", 0], x: 19, y: 19, dir: 4, visible: true, through: true });
      F.set(17, { dir: 8 });
      // the master of the banquet beside the bride and groom
      F.set(3, { x: 21, y: 13, dir: 6, through: true });
      F.cam(17.6, 20.4, 2.4);
      F.cam(17.6, 20.3, 2.6, 200);
      $gameTemp.requestBalloon($gamePlayer, 8);
    },
    ranout: F => {
      // the bride and groom: no more wine
      F.set(11, { dir: 2 });
      F.set(12, { dir: 2 });
      F.set(10, { x: 20, y: 14, dir: 6 });
      F.cam(21.5, 13, 3.0);
      F.cam(21.5, 13.2, 3.3, 150);
      $gameTemp.requestBalloon($gameMap.event(12), 6);
      $gameTemp.requestBalloon($gameMap.event(11), 8);
    },
    jars: F => {
      F.set(10, { x: 19, y: 11 });
      // the six jars light up one by one
      F.cam(17.3, 19.9, 2.9);
      F.cam(17.3, 20.0, 3.1, 200);
      const jars = [[16, 18], [16, 19], [16, 20], [16, 21], [17, 21], [18, 21]];
      jars.forEach(([x, y], i) => {
        Props.light("water" + i, x, y, { r: 34, color: "rgba(140,200,255,0.8)" });
        Props.lightTo("water" + i, 1, 8, 12 + i * 9);
        Props.light("wine" + i, x, y, { r: 38, color: "rgba(255,60,90,0.85)" });
      });
    },
    fill: F => {
      // the servants fill them, and the water becomes wine
      F.set(17, { x: 17, y: 20, dir: 4 });
      F.set(16, { x: 17, y: 19, dir: 4, through: true });
      F.cam(17, 19.8, 3.4);
      F.cam(17, 19.7, 3.8, 200);
      F.walk(17, [{ wait: 10 }, { turn: 2 }, { wait: 20 }, { turn: 4 }, { wait: 20 }, { turn: 2 }]);
      F.walk(16, [{ wait: 20 }, { turn: 4 }, { wait: 20 }, { turn: 8 }]);
      // at the word "wine": a flash, and every jar glows red
      for (let i = 0; i < 6; i++) {
        Props.lightTo("water" + i, 0, 20, 145);
        Props.lightTo("wine" + i, 1, 20, 145 + i * 3);
      }
      F.walk("player", [{ wait: 143 }, { jump: [0, 0] }]);
    },
    lots: F => {
      // all the room, and the jars full of wine
      F.cam(19, 17, 1.6);
      F.cam(19, 17.4, 1.9, 220);
      for (const id of [11, 12, 4, 5, 7, 9]) $gameTemp.requestBalloon($gameMap.event(id), 1);
    },
    best: F => {
      // the master of the banquet tastes it and calls the bridegroom
      F.set(3, { x: 21, y: 13, dir: 6 });
      F.set(12, { dir: 4 });
      F.cam(22, 13, 3.2);
      F.cam(22, 13.1, 3.5, 150);
      $gameTemp.requestBalloon($gameMap.event(3), 4);
      $gameTemp.requestBalloon($gameMap.event(12), 1);
    },
    end: F => {
      F.cam(17.5, 19.6, 2.4);
      F.cam(17.5, 19.4, 2.9, 240);
      F.set("player", { dir: 2 });
    },
  },
};
