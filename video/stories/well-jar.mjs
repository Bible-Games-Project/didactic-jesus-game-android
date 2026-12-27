// What did she leave at the well? (John 4:6-30) — Sychar in the game (Map052, "20. SICAR (Samaria)"),
// with the game's Samaritan woman (EV005, "Samaritana") and its villagers; the well and her jar are
// drawn by the studio (Props "well", "jar"), as the map has none.
// Checked with scripts/i18n/bible.mjs (BSB): since Jacob's well was there, Jesus, weary from His
// journey, sat down by the well; it was about the sixth hour (4:6); when a Samaritan woman came to draw
// water, Jesus said to her, "Give Me a drink" (4:7); then the woman left her water jar, went back into
// the town, and said to the people (4:28), "Come, see a man who told me everything I ever did. Could
// this be the Christ?" (4:29); so they left the town and made their way toward Jesus (4:30).
export default {
  id: "well-jar",
  title: "She came for water. What did she leave behind? 🏺",
  kicker: "Look closely",
  accent: "#ff9f1c",
  pose: "v1",
  cta: "play",
  music: { file: "The-Discovery-2.mp3", from: 40 },
  post: {
    summary: "At Jacob's well, Jesus, weary from His journey, sat down by the well. It was about the sixth hour. A Samaritan woman came to draw water, and Jesus said to her: Give Me a drink. After their talk, the woman left her water jar and went back into the town: Come, see a man who told me everything I ever did. Could this be the Christ? And the people left the town and made their way toward Jesus.",
    citation: "John 4:6-30",
    hashtags: ["#Jesus", "#SamaritanWoman", "#JacobsWell", "#LivingWater", "#Bible", "#BibleFacts", "#GospelOfJohn", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "She came to the well for water, but she went home without something. What?", hook: "What did she *leave* at the *well*?", hold: 0.2 },
    { say: "At Jacob's well, Jesus, weary from His journey, sat down. It was about the sixth hour.", shot: "well", cut: true, ref: "John 4:6",
      sfx: [[1.0, "Move1", 25]] },
    { say: "A Samaritan woman came to draw water. Jesus said to her: Give Me a drink.", shot: "drink", cut: true, ref: "John 4:7",
      sfx: [[1.6, "Water1", 30]] },
    { say: "Then the woman left her water jar, and went back into the town!", shot: "left", cut: true, ref: "John 4:28",
      pop: ["*Her jar*", 1.6], sfx: [[1.6, "Decision2", 40]] },
    { say: "Come, see a man who told me everything I ever did! Could this be the Christ?", shot: "town", cut: true, ref: "John 4:29",
      sfx: [[0.4, "Saint5", 30]] },
    { role: "ask", say: "She dropped everything to tell her town. Who would you run to tell? Tell us below!", ask: "Who would *you* tell?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(52, 14, 13, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // the well beside the road; Jesus resting by it; the woman coming, her jar not yet shown
      Props.thing("well", "well", 15.5, 8.8, { scale: 3 });
      Props.thing("jar", "jar", 14.4, 9.5, { scale: 2.2, visible: false });
      F.spawn("jesus", "1. Jesús", 0, 17, 9, 4, { speed: 3 });
      for (const w of ["jesus", 5, 6, 7]) F.set(w, { through: true });
      F.set(5, { x: 14, y: 9, dir: 6 });
      F.set(6, { x: 10, y: 34, dir: 8 });
      F.set(7, { x: 12, y: 34, dir: 8 });
      F.cam(15.3, 9.6, 2.4);
      F.cam(15.3, 9.6, 2.6, 240);
    },
    well: F => {
      // Jesus comes along the road, tired, and sits by the well
      F.set(5, { x: 14, y: 3, dir: 2 });
      F.set("jesus", { x: 14, y: 13, dir: 8 });
      F.walk("jesus", [{ wait: 10 }, 8, 8, 8, 6, 6, 6, 8, { turn: 4 }, { wait: 10 }, { balloon: 6 }]);
      Props.light("sun", 15.5, 8, { r: 120 });
      Props.lightTo("sun", 0.6, 40, 60);
      F.cam(15.2, 10.4, 2.2);
      F.cam(15.4, 9.8, 2.5, 240);
    },
    drink: F => {
      F.set("jesus", { x: 17, y: 9, dir: 8 });
      F.walk(5, [{ wait: 6 }, 2, 2, 2, 2, 2, { turn: 6 }]);
      Props.show("jar", true, 12, 80);
      F.walk("jesus", [{ wait: 70 }, { turn: 4 }, { wait: 30 }, { balloon: 8 }]);
      F.cam(15.4, 8.6, 2.5);
      F.cam(15.4, 9.2, 2.8, 220);
    },
    left: F => {
      F.set(5, { x: 14, y: 8, dir: 6 });
      F.walk(5, [{ wait: 10 }, { balloon: 1 }, { wait: 20 }, 8, 8, 8, 8, 8]);
      Props.lightTo("sun", 0, 20);
      Props.light("jarlight", 14.4, 9.4, { r: 40 });
      Props.lightTo("jarlight", 0.9, 30, 50);
      F.cam(15, 8.4, 2.5);
      F.cam(14.6, 9.2, 3.4, 220);
    },
    town: F => {
      // in the town, among the houses: the people turn to her
      Props.lightTo("jarlight", 0, 10);
      F.set(5, { x: 11, y: 32, dir: 2 });
      F.walk(5, [{ wait: 20 }, { balloon: 1 }]);
      F.walk(6, [{ wait: 70 }, { balloon: 2 }]);
      F.walk(7, [{ wait: 90 }, { balloon: 1 }]);
      F.cam(11.2, 32, 2.6);
      F.cam(11.2, 32.2, 2.9, 220);
    },
    end: F => {
      // the jar still by the well, and Jesus; the people of the town on their way
      F.set(5, { x: 14, y: 4, dir: 2 });
      F.set(6, { x: 13, y: 3, dir: 2 });
      F.set(7, { x: 15, y: 3, dir: 2 });
      for (const id of [5, 6, 7]) F.walk(id, [{ wait: 10 }, 2, 2, 2]);
      F.set("jesus", { x: 17, y: 9, dir: 8 });
      F.cam(15.3, 8.4, 2.3);
      F.cam(15.3, 8.4, 2.5, 240);
    },
  },
};
