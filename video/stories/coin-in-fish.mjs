// The coin in the fish's mouth (Matthew 17:24-27) — Capernaum in the game (Map043: the
// collectors of the two-drachma tax of the game's own scene, and the shore of the lake).
// Checked with scripts/i18n/bible.mjs (BSB): the collectors ask Peter in Capernaum (17:24);
// Jesus: go to the sea, cast a hook, take the first fish, in its mouth a four-drachma coin,
// give it to them "for My tax and yours" (17:27).
export default {
  id: "coin-in-fish",
  title: "Jesus paid His taxes in the strangest way 🐟",
  kicker: "Strange but true",
  accent: "#7ee0a0",
  pose: "v2",
  cta: "follow",
  music: { file: "Secrets1.mp3", from: 12 },
  post: {
    summary: "In Capernaum, the collectors of the temple tax came to Peter. Jesus told him to go to the sea, cast a hook and open the mouth of the first fish he caught: inside he would find a four-drachma coin, enough to pay for Jesus and for Peter.",
    citation: "Matthew 17:24-27",
    hashtags: ["#Jesus", "#Bible", "#Miracle", "#Peter", "#BibleFacts", "#Gospel", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "How did Jesus pay His taxes?", hook: "How did Jesus pay His *taxes*?", hold: 0.2 },
    { say: "In Capernaum, the tax collectors came to Peter.", shot: "collectors", cut: true, ref: "Matthew 17:24",
      sfx: [[0.8, "Coin", 40], [1.3, "Coin", 35, 110]] },
    { say: "Jesus told him: go to the sea and cast a hook.", shot: "sea", cut: true, ref: "Matthew 17:27",
      sfx: [[1.9, "Water1", 45]] },
    { say: "Take the first fish you catch, and open its mouth.", shot: "fish", cut: true,
      sfx: [[0.6, "Water2", 50], [1.0, "Jump1", 45]] },
    { say: "Inside, a coin!", shot: "coin", cut: true, slow: 0.8,
      sfx: [[0.5, "Coin", 60], [0.6, "Item3", 45, 115]] },
    { say: "Enough to pay for Jesus, and for Peter.", shot: "pay", cut: true, ref: "Matthew 17:27",
      sfx: [[0.9, "Coin", 45], [1.6, "Shop1", 40]] },
    { role: "ask", say: "Would you have cast that hook? Tell us below!", ask: "Would you have cast that *hook*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  prepare: F => {
    F.newGame(43, 22, 53, { size: [540, 960], dir: 2, switches: { 756: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      // Peter on the shore, looking at the water; Jesus beside him
      F.set("player", { image: ["1. Jesús", 0], x: 21, y: 53, dir: 6, visible: true });
      F.spawn("peter", "2. Simón Pedro", 0, 22, 53, 2);
      // (the fire of the game's other scene on this shore is not in this story)
      F.set(282, { visible: false });
      // a fish in the water: what will it have to do with taxes?
      F.spawn("fish", "z. Animales - pez", 0, 22.6, 54.6, 4, { step: true });
      Props.thing("coin", "coin", 22, 54.4, { scale: 1.6, visible: false });
      F.cam(21.5, 53.6, 2.6);
      F.cam(21.5, 53.9, 3.0, 200);
      $gameTemp.requestBalloon($gamePlayer, 2);
    },
    collectors: F => {
      F.set("player", { visible: false });
      F.set("fish", { visible: false });
      F.set("peter", { x: 44, y: 26, dir: 8 });
      for (const id of [240, 241, 242]) F.set(id, { dir: 2 });
      F.cam(44, 25, 3.0);
      F.cam(44, 25.2, 3.3, 150);
      $gameTemp.requestBalloon($gameMap.event(241), 1);
    },
    sea: F => {
      F.set("player", { x: 21, y: 53, dir: 6, visible: true });
      F.set("peter", { x: 22, y: 53, dir: 4 });
      F.cam(21.5, 53.3, 3.2);
      F.cam(21.8, 53.8, 3.0, 160);
      F.walk("peter", [{ wait: 40 }, { turn: 2 }]);
      $gameTemp.requestBalloon($gamePlayer, 9);
    },
    fish: F => {
      // the first fish jumps out of the water
      F.set("peter", { dir: 2 });
      F.set("fish", { x: 22, y: 54.6, visible: true, dir: 8 });
      F.cam(22, 54.2, 3.6);
      F.walk("fish", [{ wait: 30 }, { jump: [0, -1] }, { turn: 4 }]);
      $gameTemp.requestBalloon(BGP_Film.who("peter"), 1);
    },
    coin: F => {
      F.cam(22, 54, 4.4);
      Props.show("coin", true, 20);
      Props.move("coin", 22, 53.4, 40);
      Props.light("shine", 22, 54, { r: 60 });
      Props.lightTo("shine", 1, 20);
      $gameScreen.startFlash([255, 230, 140, 120], 24);
      $gameTemp.requestBalloon(BGP_Film.who("peter"), 3);
    },
    pay: F => {
      // the coin goes to the collectors
      F.set("fish", { visible: false });
      Props.show("coin", false, 1);
      Props.lightTo("shine", 0, 1);
      F.set("player", { visible: false });
      F.set("peter", { x: 44, y: 26, dir: 8 });
      F.cam(44, 25, 3.0);
      F.cam(44, 25.1, 3.3, 150);
      for (const id of [240, 241, 242]) F.set(id, { dir: 2 });
      Props.thing("paid", "coin", 44, 25.4, { scale: 1.4, visible: false });
      Props.show("paid", true, 16);
      Props.move("paid", 44, 24.6, 50);
      $gameTemp.requestBalloon($gameMap.event(240), 1);
      $gameTemp.requestBalloon($gameMap.event(242), 1);
    },
    end: F => {
      F.set("player", { x: 21, y: 53, dir: 6, visible: true });
      F.set("peter", { x: 22, y: 53, dir: 4 });
      F.cam(21.5, 53.4, 2.4);
      F.cam(21.5, 53.6, 2.9, 240);
      $gameTemp.requestBalloon($gamePlayer, 4);
    },
  },
};
