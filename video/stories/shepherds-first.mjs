// Who heard first that Jesus was born? (Luke 2:8-20) — Bethlehem in the game (Map038): the
// shepherds' field at the top of the map with its sheep, the angel Gabriel and the angels of the
// game's own scene, and the stable with Mary, Joseph and the Baby.
// Checked with scripts/i18n/bible.mjs (BSB): shepherds living in the fields nearby, keeping watch
// over their flocks by night (2:8); an angel of the Lord stood before them and the glory of the
// Lord shone around them (2:9); the sign: a baby wrapped in swaddling cloths and lying in a
// manger (2:12); suddenly a great multitude of the heavenly host, praising God (2:13); they
// hurried off and found Mary and Joseph and the Baby lying in the manger (2:16); after they had
// seen the Child they spread the message (2:17); all who heard it were amazed (2:18).
export default {
  id: "shepherds-first",
  title: "Who were the first to hear that Jesus was born? 🐑",
  kicker: "Not who you think",
  accent: "#ffd166",
  pose: "v2",
  cta: "community",
  music: { file: "Secrets1.mp3", from: 20 },
  post: {
    summary: "The first people told that Jesus was born were not kings or priests. They were shepherds, out in the fields at night, keeping watch over their flocks. An angel stood before them, the glory of the Lord shone around them, and then a great multitude of angels praised God. They hurried to Bethlehem, found the Baby lying in a manger, and then spread the news to everyone.",
    citation: "Luke 2:8-18",
    hashtags: ["#Christmas", "#Jesus", "#Nativity", "#Shepherds", "#Bible", "#BibleFacts", "#MerryChristmas", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Who were the first people to hear that Jesus was born?", hook: "Who heard *first* that Jesus was *born*?", hold: 0.2 },
    { say: "Not kings. Not priests. Shepherds, out in the fields at night.", shot: "field", cut: true, ref: "Luke 2:8",
      pop: ["*Shepherds*", 1.6], sfx: [[1.6, "Decision1", 45], [2.6, "Sheep", 30]] },
    { say: "An angel stood before them, and the glory of the Lord shone around them.", shot: "angel", cut: true, ref: "Luke 2:9",
      sfx: [[0.2, "Saint5", 45], [0.4, "Flash2", 30]] },
    { say: "Then a great multitude of angels appeared, praising God.", shot: "host", cut: true, ref: "Luke 2:13",
      sfx: [[0.3, "Starlight", 40], [1.4, "Saint2", 35]] },
    { say: "They hurried to Bethlehem, and found the Baby lying in a manger.", shot: "stable", cut: true, ref: "Luke 2:16",
      sfx: [[0.4, "Move1", 30], [2.6, "Item3", 35]] },
    { say: "And they were the first to spread the news!", shot: "news", cut: true, ref: "Luke 2:17",
      pop: ["*First!*", 1.2], sfx: [[1.2, "Decision2", 45], [1.8, "Cursor3", 35]] },
    { role: "ask", say: "Who was the first to tell you about Jesus? Tell us below!", ask: "Who told *you* about Jesus?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(38, 66, 12, { size: [540, 960], dir: 8, switches: { 25: true, 26: true, 27: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // night in the field: the three shepherds of the game among the sheep, the angels not yet there
      $gameScreen.startTint([-90, -80, -20, 60], 1);
      F.set(15, { x: 65, y: 9, dir: 6 });
      F.set(16, { x: 66, y: 10, dir: 8 });
      F.set(17, { x: 67, y: 9, dir: 4 });
      F.set(13, { x: 66, y: 7, dir: 2, visible: false });
      for (const id of [22, 28, 29, 30, 31, 32, 33, 34]) F.set(id, { visible: false });
      // the stable's people stay where they are (below); the Magi are not here yet
      F.cam(65.3, 9.9, 2.6);
      F.cam(65.3, 9.8, 2.8, 220);
    },
    field: F => {
      F.cam(66, 9.6, 2.6);
      F.cam(66, 9.4, 2.9, 200);
      F.walk(16, [{ wait: 30 }, { turn: 4 }, { wait: 40 }, { turn: 8 }]);
      F.walk(15, [{ wait: 60 }, { balloon: 10 }]);
    },
    angel: F => {
      // the angel stands before them, light all around
      F.set(13, { visible: true });
      Props.light("glory", 66, 7.4, { r: 110 });
      Props.lightTo("glory", 1, 20);
      $gameScreen.startTint([-20, -20, 10, 0], 30);
      $gameScreen.startFlash([255, 250, 220, 160], 40);
      for (const id of [15, 16, 17]) { F.set(id, { dir: 8 }); $gameTemp.requestBalloon($gameMap.event(id), 1); }
      F.cam(66, 8.6, 2.4);
      F.cam(66, 8.4, 2.8, 220);
    },
    host: F => {
      // suddenly, many angels
      const spots = { 32: [64, 6], 33: [68, 6], 29: [63, 7], 28: [69, 7], 22: [65, 5], 31: [67, 5], 30: [63, 5], 34: [69, 5] };
      for (const [id, wait] of [[32, 0], [33, 6], [29, 12], [28, 18], [22, 24], [31, 30], [30, 36], [34, 42]]) {
        F.set(id, { x: spots[id][0], y: spots[id][1], dir: 2, visible: false });
        F.walk(id, [{ wait: wait + 1 }, { script: "this.setTransparent(false); $gameTemp.requestAnimation([this], 96)" }]);
      }
      $gameScreen.startFlash([255, 255, 230, 120], 30);
      F.cam(66, 7.4, 1.9);
      F.cam(66, 7.2, 2.1, 200);
    },
    stable: F => {
      // the shepherds come to the stable and find the Baby
      $gameScreen.startTint([-50, -50, -10, 30], 1);
      Props.lightTo("glory", 0, 1);
      for (const id of [13, 22, 28, 29, 30, 31, 32, 33, 34]) F.set(id, { visible: false });
      F.set(15, { x: 62, y: 39, dir: 8, speed: 4 });
      F.set(16, { x: 64, y: 40, dir: 8, speed: 4 });
      F.set(17, { x: 66, y: 39, dir: 8, speed: 4 });
      for (const id of [15, 16, 17]) F.set(id, { through: true });
      F.walk(15, [8, 8, 8]);
      F.walk(16, [8, 8, 8, 8, { balloon: 4 }]);
      F.walk(17, [8, 8, 8]);
      Props.light("baby", 64, 32.4, { r: 70 });
      Props.lightTo("baby", 0.8, 30);
      F.cam(64, 34.4, 2.2);
      F.cam(64, 33.8, 2.6, 240);
    },
    news: F => {
      // morning: off they go, telling everyone: amazed faces
      $gameScreen.startTint([0, 0, 0, 0], 1);
      F.set(15, { x: 63, y: 36, dir: 2 });
      F.set(16, { x: 64, y: 36, dir: 2 });
      F.set(17, { x: 65, y: 36, dir: 2 });
      F.spawn("t1", "1.1 Mujeres Random E2", 0, 62, 40, 8, {});
      F.spawn("t2", "1.1 Hombres Random B3", 0, 64, 41, 8, {});
      F.spawn("t3", "1.1 Niños Random C3", 0, 66, 40, 8, {});
      F.walk(16, [2, { balloon: 3 }]);
      F.walk(15, [2]);
      F.walk(17, [2]);
      F.walk("t1", [{ wait: 50 }, { balloon: 1 }]);
      F.walk("t2", [{ wait: 60 }, { balloon: 1 }]);
      F.walk("t3", [{ wait: 70 }, { balloon: 4 }]);
      F.cam(64, 38.4, 2.4);
      F.cam(64, 38.6, 2.6, 200);
    },
    end: F => {
      $gameScreen.startTint([-50, -50, -10, 30], 1);
      for (const n of ["t1", "t2", "t3"]) F.remove(n);
      for (const id of [15, 16, 17]) F.set(id, { visible: false });
      Props.lightTo("baby", 1, 30);
      F.cam(64, 33.4, 2.2);
      F.cam(64, 33, 2.8, 240);
    },
  },
};
