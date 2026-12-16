// How many wise men were there? (Matthew 2:1-11) — the stable of Bethlehem in the game
// (Map038: Mary, Joseph, the Child, the three Magi of the game with their chests).
// Checked with scripts/i18n/bible.mjs (BSB): Matthew says "Magi from the east" (2:1) and
// never how many, nor "kings"; they followed the star (2:2, 2:9) and opened their
// treasures: gold, frankincense and myrrh (2:11).
export default {
  id: "magi-how-many",
  title: "How many wise men really came to Jesus? 🌟",
  kicker: "Bible mystery",
  accent: "#c9a4ff",
  pose: "v1",
  cta: "play",
  music: { file: "Ancient-Mystery.mp3", from: 8 },
  post: {
    summary: "We always picture three wise men. But Matthew never says how many Magi came, and he never calls them kings. He says Magi came from the east, following a star, and that they opened their treasures: gold, frankincense and myrrh. Three gifts, but the number of men is never given.",
    citation: "Matthew 2:1-11",
    hashtags: ["#Jesus", "#Bible", "#Christmas", "#WiseMen", "#Magi", "#BibleFacts", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "How many wise men came to see Jesus?", hook: "How many *wise* *men* came to see Jesus?", hold: 0.2 },
    { say: "We always picture three.", shot: "three", cut: true, pop: ["*3*?", 0.5], sfx: [[0.5, "Decision1", 50]] },
    { say: "But the Bible never gives a number.", shot: "unknown", cut: true, ref: "Matthew 2:1", pop: ["*?*", 0.6],
      sfx: [[0.6, "Decision2", 45]] },
    { say: "Matthew only says: Magi from the east, who followed a star.", shot: "star", cut: true, ref: "Matthew 2:2",
      sfx: [[0.5, "Saint5", 40], [1.6, "Starlight", 40]] },
    { say: "And he never calls them kings.", shot: "kings", cut: true, sfx: [[0.3, "Cursor3", 40]] },
    { say: "What we do know is three gifts: gold, frankincense and myrrh.", shot: "gifts", cut: true, ref: "Matthew 2:11",
      sfx: [[1.4, "Chest1", 45], [2.2, "Item3", 40], [3.0, "Item3", 40, 112], [3.7, "Item3", 40, 124]] },
    { role: "ask", say: "How many did you always imagine? Tell us below!", ask: "How many did you *imagine*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(38, 64, 38, { size: [540, 960], dir: 8, switches: { 25: true, 32: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // the angels and the other visitors of the game's scene are not in Matthew 2: away
      for (const id of [38, 39, 46, 47, 48]) F.set(id, { visible: false });
      // the Magi before the Child, their chests beside them
      F.set(40, { dir: 6 });
      F.set(41, { dir: 6 });
      F.set(42, { dir: 6 });
      for (const id of [43, 44, 45]) F.set(id, { dir: 2, fixed: false });
      Props.thing("star", "star", 64, 29.6, { scale: 2.2 });
      Props.light("glow", 64, 32.6, { r: 90 });
      Props.lightTo("glow", 0.8, 1);
      F.cam(63, 33.4, 2.4);
      F.cam(63, 33.2, 2.7, 200);
    },
    three: F => {
      // three of them, as everybody pictures it
      F.cam(61, 35, 3.4);
      F.cam(61.2, 35, 3.8, 150);
      for (const [id, wait] of [[40, 0], [41, 14], [42, 28]]) F.walk(id, [{ wait: wait + 1 }, { turn: 8 }, { wait: 6 }, { turn: 6 }]);
      $gameTemp.requestBalloon($gameMap.event(41), 1);
    },
    unknown: F => {
      // were they three? the Bible doesn't say: they all wonder
      F.cam(62, 34.6, 2.6);
      F.cam(62, 34.6, 2.9, 150);
      for (const [id, wait] of [[40, 0], [41, 10], [42, 20]]) F.walk(id, [{ wait: wait + 1 }, { turn: 4 }]);
      for (const id of [40, 41, 42]) $gameTemp.requestBalloon($gameMap.event(id), 2);
      $gameTemp.requestBalloon($gameMap.event(14), 2);
    },
    star: F => {
      // the star over the place where the Child was
      for (const id of [40, 41, 42]) F.set(id, { dir: 8 });
      F.cam(64, 30.5, 3.2);
      F.cam(64, 31.6, 2.6, 220);
      Props.lightTo("glow", 1, 40);
      $gameScreen.startFlash([255, 250, 220, 90], 30);
    },
    kings: F => {
      // Magi, not kings: no crowns in the Bible's words
      F.cam(61, 35, 3.0);
      F.cam(61, 35.1, 3.3, 120);
      for (const id of [40, 41, 42]) F.set(id, { dir: 6 });
      for (const id of [40, 42]) $gameTemp.requestBalloon($gameMap.event(id), 8);
    },
    gifts: F => {
      // they open their treasures
      F.cam(62, 35, 3.6);
      F.cam(62.4, 35, 3.9, 200);
      for (const [id, wait] of [[45, 50], [44, 74], [43, 98]]) F.walk(id, [{ wait }, { turn: 4 }, { wait: 4 }, { turn: 6 }, { wait: 4 }, { turn: 8 }]);
      $gameScreen.startFlash([255, 230, 140, 60], 20);
    },
    end: F => {
      // the stable, the Child under the star
      Props.lightTo("glow", 0.7, 30);
      F.cam(63.5, 33.2, 2.2);
      F.cam(63.5, 32.8, 2.8, 240);
    },
  },
};
