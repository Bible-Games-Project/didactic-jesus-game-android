// What opened their eyes on the road to Emmaus? (Luke 24) — Emmaus in the game (Map184, the
// road and the house door, EV4) and the house inside (Map185: the table, Cleopas and the other
// disciple at its ends, the food EV4).
// Checked with scripts/i18n/bible.mjs (BSB): that same day two of them were going to a village
// called Emmaus, about seven miles from Jerusalem (24:13); Jesus Himself came up and walked along
// with them (24:15), but their eyes were kept from recognizing Him (24:16); one was named Cleopas
// (24:18); they pleaded "Stay with us, for it is nearly evening" (24:29); reclining at the table
// He took bread, spoke a blessing and broke it, and gave it to them (24:30); then their eyes were
// opened and they recognized Jesus, and He disappeared from their sight (24:31).
export default {
  id: "emmaus-seven-miles",
  title: "Jesus walked beside them, and they didn't know Him. What opened their eyes? 👀",
  kicker: "Watch closely",
  accent: "#d0ff3a",
  pose: "v1",
  cta: "donate",
  music: { file: "Secrets2.mp3", from: 60 },
  post: {
    summary: "Two disciples were walking to Emmaus, about seven miles from Jerusalem. Jesus Himself walked along with them, but their eyes were kept from recognizing Him. At the table He took bread, blessed it, broke it and gave it to them. Then their eyes were opened, they recognized Jesus, and He disappeared from their sight.",
    citation: "Luke 24:13-31",
    hashtags: ["#Jesus", "#Emmaus", "#Easter", "#Resurrection", "#Bible", "#BibleFacts", "#GospelOfLuke", "#Christian", "#Faith", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Jesus walked beside two disciples, and they didn't know Him. What opened their eyes?", hook: "What opened their *eyes*?", hold: 0.2 },
    { say: "They were going to a village called Emmaus, about seven miles from Jerusalem.", shot: "road", cut: true, ref: "Luke 24:13",
      pop: ["*7 miles*", 2.9], sfx: [[0.4, "Move1", 25], [2.9, "Decision2", 40]] },
    { say: "Jesus Himself came up and walked along with them, but their eyes were kept from recognizing Him.", shot: "join", cut: true, ref: "Luke 24:15-16",
      sfx: [[0.6, "Move1", 25], [3.6, "Decision1", 30]] },
    { say: "Stay with us, they pleaded. It is nearly evening.", shot: "stay", cut: true, ref: "Luke 24:29",
      sfx: [[0.3, "Wind1", 15]] },
    { say: "At the table, He took bread, spoke a blessing, broke it, and gave it to them.", shot: "table", cut: true, ref: "Luke 24:30",
      also: [{ after: 0.02, shot: "bread" }],
      pop: ["*Broke it*", 3.1], sfx: [[1.6, "Saint2", 30], [3.1, "Item3", 40]] },
    { say: "Then their eyes were opened, and they recognized Jesus!", shot: "open", cut: true, ref: "Luke 24:31",
      pop: ["*Eyes opened*", 1.0], sfx: [[0.5, "Flash1", 25], [1.0, "Saint5", 45]] },
    { say: "And He disappeared from their sight.", shot: "gone", cut: true, ref: "Luke 24:31",
      pop: ["*Gone!*", 0.9], sfx: [[0.5, "Wind1", 20], [0.9, "Decision2", 35]] },
    { role: "ask", say: "What would you have asked Him on the road? Tell us below!", ask: "What would *you* ask?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(184, 12, 15, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      F.hideEvents([4]);
      // the three on the road to Emmaus, Jesus beside the two
      F.spawn("jesus", "1. Jesús", 0, 12, 6, 4, { speed: 2 });
      F.spawn("cleo", "1.1 Hombres Random C5", 0, 12, 7, 4, { speed: 2 });
      F.spawn("disc", "1.1 Hombres Random B5", 0, 12, 8, 4, { speed: 2 });
      F.walk("jesus", [{ wait: 20 }, 4, 4, { wait: 30 }, { turn: 2 }]);
      F.walk("cleo", [{ wait: 20 }, 4, 4, { wait: 40 }, { turn: 8 }, { balloon: 8 }]);
      F.walk("disc", [{ wait: 20 }, 4, 4, { wait: 70 }, { turn: 8 }, { balloon: 2 }]);
      F.cam(10.3, 7.6, 2.2);
      F.cam(9.7, 7.6, 2.3, 330);
    },
    road: F => {
      // the two alone on the road, the lake beside them
      F.set("jesus", { visible: false });
      F.set("cleo", { x: 12, y: 10, dir: 8, speed: 3 });
      F.set("disc", { x: 12, y: 11, dir: 8, speed: 3 });
      F.walk("cleo", [{ wait: 10 }, 8, { wait: 20 }, 8, { wait: 20 }, 8]);
      F.walk("disc", [{ wait: 10 }, 8, { wait: 20 }, 8, { wait: 20 }, 8, { wait: 40 }, { balloon: 8 }]);
      F.cam(12, 9.4, 2.1);
      F.cam(12, 8.4, 2.2, 300);
    },
    join: F => {
      F.set("cleo", { x: 11, y: 7, dir: 4, speed: 2 });
      F.set("disc", { x: 11, y: 8, dir: 4, speed: 2 });
      F.set("jesus", { visible: true, x: 12, y: 10, dir: 8, speed: 3 });
      F.walk("cleo", [{ wait: 20 }, 4, { wait: 150 }, { turn: 6 }, { balloon: 2 }]);
      F.walk("disc", [{ wait: 20 }, 4, { wait: 175 }, { turn: 6 }, { balloon: 8 }]);
      F.walk("jesus", [{ wait: 30 }, 8, 8, 7, { turn: 4 }]);
      F.cam(11.2, 7.6, 2.4);
      F.cam(11.0, 7.6, 2.6, 300);
    },
    stay: F => {
      // evening at the house in Emmaus
      $gameScreen.startTint([40, 0, -40, 30], 1);
      F.set("jesus", { x: 6, y: 6, dir: 6, speed: 3 });
      F.set("cleo", { x: 5, y: 6, dir: 6 });
      F.set("disc", { x: 4, y: 6, dir: 6 });
      F.walk("cleo", [{ wait: 10 }, { balloon: 1 }, { wait: 50 }, { balloon: 6 }]);
      F.walk("disc", [{ wait: 50 }, { balloon: 4 }]);
      F.walk("jesus", [{ wait: 120 }, { turn: 4 }]);
      F.cam(5.3, 5.4, 2.4);
      F.cam(5.3, 5.4, 2.6, 220);
    },
    table: F => {
      F.newGame(185, 10, 10, { size: [540, 960], dir: 8 });
    },
    bread: F => {
      F.set("player", { visible: false });
      F.hideEvents([4]);
      $gameScreen.startTint([40, 0, -40, 30], 1);
      F.spawn("jesus", "1. Jesús", 0, 10, 4, 2, { speed: 3 });
      F.spawn("cleo", "1.1 Hombres Random C5", 0, 12, 5, 4, { speed: 3 });
      F.spawn("disc", "1.1 Hombres Random B5", 0, 8, 5, 6, { speed: 3 });
      Props.light("glow", 10, 4.2, { r: 80 });
      Props.lightTo("glow", 0.5, 40, 60);
      // the bread in His hands, blessed, broken in two and given to them
      Props.thing("b0", "bread", 10, 5.0, { scale: 2, visible: false });
      Props.thing("b1", "bread", 9.8, 4.6, { scale: 1.6, visible: false });
      Props.thing("b2", "bread", 10.2, 4.6, { scale: 1.6, visible: false });
      Props.show("b0", true, 14, 60);
      Props.move("b0", 10, 4.6, 24, 60);
      Props.show("b0", false, 6, 180);
      Props.show("b1", true, 6, 180);
      Props.show("b2", true, 6, 180);
      Props.move("b1", 9.4, 4.7, 16, 182);
      Props.move("b2", 10.6, 4.7, 16, 182);
      Props.move("b1", 8.6, 5.0, 40, 220);
      Props.move("b2", 11.4, 5.0, 40, 220);
      F.walk("jesus", [{ wait: 90 }, { balloon: 9 }]);
      F.cam(10, 5.0, 2.2);
      F.cam(10, 5.0, 2.4, 300);
    },
    open: F => {
      Props.move("b1", 8.6, 5.0, 1);
      Props.move("b2", 11.4, 5.0, 1);
      Props.lightTo("glow", 0.9, 30, 20);
      F.walk("cleo", [{ wait: 25 }, { script: "$gameScreen.startFlash([255, 255, 230, 150], 24)" }, { wait: 20 }, { balloon: 1 }, { jump: [0, 0] }]);
      F.walk("disc", [{ wait: 55 }, { balloon: 1 }, { jump: [0, 0] }]);
      F.cam(10, 4.9, 2.2);
      F.cam(10, 4.9, 2.35, 220);
    },
    gone: F => {
      // He fades away in a light: only the bread is left with them
      const steps = [{ wait: 25 }, { script: "$gameTemp.requestAnimation([this], 96); $gameScreen.startFlash([255, 255, 255, 140], 30)" }, { wait: 10 }];
      for (let o = 230; o >= 0; o -= 23) steps.push({ script: "this.setOpacity(" + Math.max(0, o) + ")" }, { wait: 3 });
      F.walk("jesus", steps);
      Props.lightTo("glow", 0, 40, 40);
      F.walk("cleo", [{ wait: 90 }, { balloon: 1 }]);
      F.walk("disc", [{ wait: 100 }, { balloon: 2 }]);
      F.cam(10, 4.9, 2.3);
      F.cam(10, 4.9, 2.2, 160);
    },
    end: F => {
      F.set("jesus", { opacity: 0 });
      F.walk("cleo", [{ wait: 30 }, { turn: 4 }, { balloon: 4 }]);
      F.walk("disc", [{ wait: 50 }, { turn: 6 }, { balloon: 4 }]);
      F.cam(10, 5.0, 2.3);
      F.cam(10, 5.0, 2.1, 240);
    },
  },
};
