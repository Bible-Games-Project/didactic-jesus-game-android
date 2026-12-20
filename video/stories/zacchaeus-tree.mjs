// Why did a rich man climb a tree to see Jesus? (Luke 19:1-10) — Jericho in the game (Map024),
// with the game's own Zacchaeus (EV105) behind the crowd of the scene (EV100-104, switch 894).
// Checked with scripts/i18n/bible.mjs (BSB): Zacchaeus, a chief tax collector, very wealthy
// (19:2); he could not see over the crowd because he was small in stature (19:3); he ran on
// ahead and climbed a sycamore tree (19:4); Jesus looked up and said "Zacchaeus, hurry down, for
// I must stay at your house today" (19:5); he hurried down and welcomed Him joyfully (19:6); all
// who saw it grumbled: "He has gone to be the guest of a sinful man!" (19:7); "half of my
// possessions I give to the poor, and if I have cheated anyone, I will repay it fourfold" (19:8);
// "the Son of Man came to seek and to save the lost" (19:10). Only Luke tells it.
export default {
  id: "zacchaeus-tree",
  title: "Why did a rich man climb a tree to see Jesus? 🌳",
  kicker: "Only in Luke",
  accent: "#ff7a59",
  pose: "v2",
  cta: "play",
  music: { file: "Secrets2.mp3", from: 24 },
  post: {
    summary: "Zacchaeus was a chief tax collector in Jericho, and very rich. He wanted to see Jesus, but he was short and the crowd was in the way, so he ran ahead and climbed a sycamore tree. Jesus stopped under it, called him by name and invited Himself to his house. Zacchaeus came down full of joy, gave half of his possessions to the poor and paid back four times anyone he had cheated.",
    citation: "Luke 19:1-10",
    hashtags: ["#Jesus", "#Zacchaeus", "#Bible", "#BibleFacts", "#BibleStory", "#GospelOfLuke", "#Christian", "#Faith", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Why did a rich man climb a tree, just to see Jesus?", hook: "Why did a *rich* *man* climb a *tree*?", hold: 0.2 },
    { say: "Zacchaeus was a chief tax collector in Jericho, and very rich.", shot: "rich", cut: true, ref: "Luke 19:2",
      pop: ["*Very rich*", 1.6], sfx: [[1.6, "Coin", 45]] },
    { say: "But he was short, and the crowd was in the way.", shot: "short", cut: true, ref: "Luke 19:3",
      sfx: [[0.8, "Jump1", 35], [1.6, "Jump1", 35]] },
    { say: "So he ran ahead, and climbed a sycamore tree!", shot: "climb", cut: true, ref: "Luke 19:4",
      pop: ["*Up!*", 1.4], sfx: [[0.3, "Move1", 35], [1.4, "Jump2", 40]] },
    { say: "Jesus stopped, looked up, and said: hurry down, I'm staying at your house today!", shot: "called", cut: true, ref: "Luke 19:5",
      sfx: [[1.4, "Decision1", 40]] },
    { say: "He gave half of what he had to the poor, and paid back four times over.", shot: "gave", cut: true, ref: "Luke 19:8",
      pop: ["*4x*", 2.4], sfx: [[0.6, "Coin", 40], [2.4, "Decision2", 45]] },
    { say: "People grumbled. But Jesus came to seek and to save the lost.", shot: "lost", cut: true, ref: "Luke 19:10",
      sfx: [[2.0, "Saint5", 35]] },
    { role: "ask", say: "If Jesus came to your house today, what would you change? Tell us below!", ask: "What would *you* change?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(24, 22, 56, { size: [540, 960], dir: 8, switches: { 894: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // Zacchaeus (EV105) behind the crowd; Jesus coming along the road
      F.set(105, { x: 22, y: 50, dir: 2, through: true, speed: 4 });
      F.spawn("jesus", "1. Jesús", 0, 25, 53, 4, { speed: 3 });
      F.cam(20.6, 50.6, 1.9);
      F.cam(20.6, 50.4, 2.1, 240);
    },
    rich: F => {
      F.set("jesus", { visible: false });
      for (let i = 0; i < 5; i++) Props.thing("c" + i, "coin", 21.2 + i * 0.4, 49.6, { scale: 1.1, visible: false });
      for (let i = 0; i < 5; i++) Props.show("c" + i, true, 12, 70 + i * 6);
      F.walk(105, [{ wait: 20 }, { turn: 4 }, { wait: 20 }, { turn: 6 }, { wait: 20 }, { turn: 2 }]);
      F.cam(22, 50.2, 2.8);
      F.cam(22, 50, 3.1, 200);
    },
    short: F => {
      for (let i = 0; i < 5; i++) Props.show("c" + i, false, 1);
      // he jumps behind the crowd and cannot see
      F.walk(105, [{ wait: 30 }, { jump: [0, 0] }, { wait: 14 }, { jump: [0, 0] }, { wait: 10 }, { balloon: 6 }]);
      F.cam(22, 50.8, 2.5);
      F.cam(22, 50.6, 2.7, 200);
    },
    climb: F => {
      F.walk(105, [{ wait: 8 }, 8, 6, { jump: [0, -1] }, { turn: 2 }, { wait: 20 }, { balloon: 1 }]);
      F.cam(22.8, 49.6, 2.2);
      F.cam(23, 48.8, 2.4, 120);
    },
    called: F => {
      F.set(105, { x: 23, y: 48, dir: 2 });
      F.set("jesus", { x: 23, y: 53, dir: 8, visible: true });
      F.walk("jesus", [{ wait: 10 }, 8, 8, 8, { turn: 8 }, { wait: 20 }, { balloon: 1 }]);
      F.walk(105, [{ wait: 120 }, { balloon: 1 }]);
      F.cam(23.2, 49.4, 2.5);
      F.cam(23.2, 49.2, 2.8, 220);
    },
    gave: F => {
      // down, full of joy, and his money goes to the poor
      F.set("jesus", { x: 23, y: 50, dir: 8 });
      F.set(105, { x: 23, y: 48, dir: 2 });
      F.walk(105, [{ jump: [0, 1] }, { balloon: 4 }, { wait: 20 }, { turn: 2 }]);
      for (let i = 0; i < 5; i++) {
        Props.thing("g" + i, "coin", 23, 49.4, { scale: 1.1, visible: false });
        Props.show("g" + i, true, 8, 40 + i * 12);
        Props.move("g" + i, 20 + i, 50.8, 50, 40 + i * 12);
      }
      F.cam(22.4, 49.8, 2.4);
      F.cam(22.4, 49.8, 2.6, 220);
    },
    lost: F => {
      for (let i = 0; i < 5; i++) Props.show("g" + i, false, 10);
      // the crowd grumbles; Jesus turns to Zacchaeus
      for (const id of [100, 101, 102, 103, 104]) F.walk(id, [{ wait: 10 + id % 5 * 6 }, { turn: 8 }, { balloon: 6 + (id % 2) * 2 }]);
      F.set(105, { x: 22, y: 50, dir: 6 });
      F.walk("jesus", [{ wait: 60 }, { turn: 4 }, { wait: 30 }, { balloon: 4 }]);
      Props.light("joy", 22.5, 50, { r: 80 });
      Props.lightTo("joy", 0.7, 60, 80);
      F.cam(22.4, 50.2, 2.2);
      F.cam(22.4, 49.8, 2.5, 240);
    },
    end: F => {
      F.cam(22.4, 50, 2.0);
      F.cam(22.4, 49.8, 2.3, 240);
    },
  },
};
