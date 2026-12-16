// The blind man of Bethsaida, healed in two steps (Mark 8:22-26) — Bethsaida in the game
// (Map023: the blind man and his companions of the game's own scene).
// Checked with scripts/i18n/bible.mjs (BSB): at Bethsaida, Jesus led him out of the village,
// spit on his eyes, laid hands on him and asked "Can you see anything?" (8:22-23); "I can see
// the people, but they look like trees walking around" (8:24); hands on his eyes again, and he
// saw everything clearly (8:25).
export default {
  id: "blind-two-steps",
  title: "Why did Jesus touch this blind man twice? 👀",
  kicker: "Look closer",
  accent: "#8fd0ff",
  pose: "v3",
  cta: "games",
  music: { file: "The-Discovery.mp3", from: 6 },
  post: {
    summary: "In Bethsaida, Jesus led a blind man out of the village, put spit on his eyes and asked him if he could see anything. The man said: \"I can see the people, but they look like trees walking around.\" Jesus placed His hands on his eyes once more, and then he saw everything clearly.",
    citation: "Mark 8:22-26",
    hashtags: ["#Jesus", "#Bible", "#Miracle", "#GospelOfMark", "#BibleFacts", "#Faith", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Why did Jesus touch this blind man twice?", hook: "Why did Jesus touch this blind man *twice*?", hold: 0.2 },
    { say: "In Bethsaida, Jesus took a blind man by the hand, out of the village.", shot: "lead", cut: true, ref: "Mark 8:23",
      sfx: [[0.6, "Move1", 30]] },
    { say: "He put spit on his eyes, and asked: can you see anything?", shot: "spit", cut: true, ref: "Mark 8:23",
      sfx: [[0.9, "Water1", 35], [1.2, "Heal1", 35]] },
    { say: "I see people, but they look like trees walking around.", shot: "blurry", cut: true, ref: "Mark 8:24", slow: 0.8,
      sfx: [[0.2, "Blind", 40]] },
    { say: "So Jesus placed His hands on his eyes again.", shot: "again", cut: true, ref: "Mark 8:25",
      sfx: [[0.8, "Heal3", 45]] },
    { say: "And he saw everything clearly!", shot: "clear", cut: true, sfx: [[0.2, "Saint5", 50], [0.4, "Item3", 40, 112]] },
    { role: "ask", say: "Why do you think He did it in two steps? Tell us below!", ask: "Why do you think it took *two* *steps*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  prepare: F => {
    F.newGame(23, 30, 15, { size: [540, 960], dir: 4, switches: { 445: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { image: ["1. Jesús", 0], x: 30, y: 15, dir: 4, visible: true, through: true });
      F.set(22, { dir: 6, through: true });
      F.set(23, { dir: 3 });
      F.set(24, { dir: 9 });
      // passers-by (seen blurred later)
      F.spawn("p1", "1.1 Mujeres Random E2", 0, 26, 18, 6, { speed: 3 });
      F.spawn("p2", "1.1 Hombres Random B3", 0, 34, 12, 4, { speed: 3 });
      F.spawn("p3", "1.1 Niños Random C3", 0, 24, 13, 6, { speed: 3 });
      F.spawn("p4", "1.1 Mujeres Random B3", 0, 22, 16, 6, { speed: 3 });
      F.spawn("p5", "1.1 Hombres Random C4", 0, 40, 17, 4, { speed: 3 });
      F.cam(29.5, 15.3, 2.8);
      F.cam(29.5, 15.1, 3.2, 200);
      $gameTemp.requestBalloon($gameMap.event(22), 2);
    },
    lead: F => {
      F.cam(30.5, 15.3, 2.6);
      F.cam(32.5, 15.3, 2.6, 200);
      F.set("player", { x: 30, y: 15, dir: 6, speed: 3 });
      F.set(22, { x: 29, y: 15, speed: 3 });
      F.walk("player", [{ wait: 10 }, 6, 6, 6, 6]);
      F.walk(22, [{ wait: 10 }, 6, 6, 6, 6]);
    },
    spit: F => {
      F.set("player", { x: 34, y: 15, dir: 4 });
      F.set(22, { x: 33, y: 15, dir: 6 });
      F.cam(33.5, 15.2, 3.8);
      F.cam(33.5, 15.1, 4.2, 200);
      Props.light("heal", 33, 15.1, { r: 50 });
      F.walk("player", [{ wait: 50 }, { jump: [0, 0] }]);
      Props.lightTo("heal", 0.9, 60);
      $gameTemp.requestBalloon($gameMap.event(22), 2);
    },
    blurry: F => {
      // what he sees: people like trees, walking about
      Props.lightTo("heal", 0, 10);
      F.set("p1", { x: 30, y: 17, dir: 6 });
      F.set("p2", { x: 36, y: 13, dir: 4 });
      F.set("p3", { x: 31, y: 13, dir: 6 });
      F.walk("p1", [6, 6, 6, 6, 6]);
      F.walk("p2", [4, 4, 4, 4, 4]);
      F.walk("p3", [6, 6, 6, 2]);
      F.set("p4", { x: 29, y: 14, dir: 6 });
      F.set("p5", { x: 38, y: 16, dir: 4 });
      F.walk("p4", [6, 6, 6, 6]);
      F.walk("p5", [4, 4, 4, 8]);
      F.cam(33, 15, 2.0);
      F.cam(33, 15, 2.3, 200);
      Props.blur(9, 1);
    },
    again: F => {
      Props.blur(0, 1);
      for (const p of ["p1", "p2", "p3", "p4", "p5"]) F.set(p, { visible: false });
      F.set("player", { x: 34, y: 15, dir: 4 });
      F.set(22, { x: 33, y: 15, dir: 6 });
      F.cam(33.5, 15.1, 4.0);
      F.cam(33.5, 15.1, 4.3, 160);
      Props.lightTo("heal", 1, 50);
    },
    clear: F => {
      // everything sharp at once
      Props.blur(14, 1);
      Props.blur(0, 40);
      Props.lightTo("heal", 0, 60);
      $gameScreen.startFlash([255, 255, 255, 200], 30);
      F.cam(33, 15, 2.2);
      F.cam(33, 15, 2.6, 160);
      // the people he sees now: people
      F.set("p1", { x: 29, y: 17, dir: 6, visible: true });
      F.set("p3", { x: 37, y: 13, dir: 4, visible: true });
      F.walk("p1", [6, 6, 6, 6, 6, 6]);
      F.walk("p3", [4, 4, 4, 4, 4, 4]);
      F.walk(22, [{ wait: 30 }, { turn: 2 }, { wait: 10 }, { turn: 4 }, { wait: 10 }, { turn: 6 }]);
      $gameTemp.requestBalloon($gameMap.event(22), 4);
    },
    end: F => {
      F.cam(33.5, 15.2, 2.6);
      F.cam(33.5, 15.0, 3.1, 240);
      $gameTemp.requestBalloon($gameMap.event(22), 3);
    },
  },
};
