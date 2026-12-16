// Jesus at twelve, three days in the temple (Luke 2:41-51) — the temple courts of Jerusalem in
// the game (Map041), with Mary, Joseph, Jesus at twelve ("1. Jesús adolescent") and the
// teachers of the law of the game's own scene.
// Checked with scripts/i18n/bible.mjs (BSB): every year to Jerusalem for the Passover; He was
// twelve (2:41-42); assuming He was in their company, they traveled on for a day before they
// began to look for Him (2:44); after three days they found Him in the temple courts, sitting
// among the teachers, listening to them and asking them questions (2:46); "Did you not know
// that I had to be in My Father's house?" (2:49).
export default {
  id: "boy-jesus-lost",
  title: "Where was 12-year-old Jesus for three days? 🔍",
  kicker: "True story",
  accent: "#ffb26b",
  pose: "v3",
  cta: "follow",
  music: { file: "The-Discovery-2.mp3", from: 5 },
  post: {
    summary: "When Jesus was twelve, His family went up to Jerusalem for the Passover. On the way home, Mary and Joseph traveled for a whole day, thinking He was with the others, before they began to look for Him. After three days they found Him in the temple courts, sitting among the teachers, listening to them and asking them questions. \"Did you not know that I had to be in My Father's house?\"",
    citation: "Luke 2:41-51",
    hashtags: ["#Jesus", "#Bible", "#GospelOfLuke", "#BoyJesus", "#BibleFacts", "#Faith", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Where was twelve-year-old Jesus for three days?", hook: "Where was *12*-year-old Jesus for *three* *days*?", hold: 0.2 },
    { say: "When Jesus was twelve, His family went to Jerusalem for the Passover.", shot: "passover", cut: true, ref: "Luke 2:42",
      sfx: [[0.5, "Move1", 30]] },
    { say: "On the way home, they traveled for a day before they looked for Him!", shot: "day", cut: true, ref: "Luke 2:44",
      pop: ["*1 day*", 1.6], sfx: [[1.6, "Decision1", 45], [2.8, "Shock1", 35]] },
    { say: "And after three days, they found Him in the temple,", shot: "found", cut: true, ref: "Luke 2:46",
      pop: ["*3 days*", 0.5], sfx: [[0.5, "Decision2", 45], [2.0, "Item3", 35]] },
    { say: "sitting among the teachers, listening and asking them questions.", shot: "teachers", cut: true, ref: "Luke 2:46",
      sfx: [[0.6, "Cursor3", 35], [2.2, "Cursor3", 35, 110]] },
    { say: "He said: I had to be in My Father's house.", shot: "house", cut: true, ref: "Luke 2:49",
      sfx: [[0.8, "Saint2", 35]] },
    { role: "ask", say: "Where would you have looked for Him? Tell us below!", ask: "Where would *you* have looked?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  prepare: F => {
    F.newGame(41, 60, 62, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      $gameScreen.startTint([0, 0, 0, 0], 1);
      F.set("player", { visible: false });
      // Mary and Joseph in the courts, looking everywhere
      F.spawn("mary", "13. Maria Joven", 0, 59, 80, 4, { speed: 4 });
      F.spawn("joseph", "16. José", 0, 61, 80, 6, { speed: 4 });
      F.spawn("p1", "1.1 Mujeres Random E2", 0, 55, 82, 6, { speed: 3 });
      F.spawn("p2", "1.1 Hombres Random B3", 0, 66, 78, 4, { speed: 3 });
      F.spawn("p3", "1.1 Hombres Random C4", 0, 57, 78, 6, { speed: 3 });
      F.walk("p1", [6, 6, 6, 6, 6, 6]);
      F.walk("p2", [4, 4, 4, 4, 4]);
      F.walk("p3", [6, 6, 2, 6, 6]);
      // (their balloons after the first frame, the cover: they would cover the question)
      F.walk("mary", [{ wait: 30 }, { balloon: 2 }, { turn: 2 }, { wait: 30 }, { turn: 6 }, { wait: 30 }, { turn: 8 }]);
      F.walk("joseph", [{ wait: 40 }, { balloon: 6 }, { turn: 8 }, { wait: 30 }, { turn: 4 }, { wait: 30 }, { turn: 2 }]);
      F.cam(60, 80.6, 2.4);
      F.cam(60, 80.6, 2.7, 200);
    },
    passover: F => {
      // the three of them go up through the gate, with the crowd of the feast
      for (const p of ["p1", "p2", "p3"]) F.set(p, { visible: false });
      F.spawn("jesus", "1. Jesús adolescent", 0, 60, 62, 8, { speed: 3 });
      F.set("mary", { x: 59, y: 63, dir: 8, speed: 3 });
      F.set("joseph", { x: 61, y: 63, dir: 8, speed: 3 });
      F.walk("jesus", [8, 8, 8, 8, 8, 8]);
      F.walk("mary", [8, 8, 8, 8, 8, 8]);
      F.walk("joseph", [8, 8, 8, 8, 8, 8]);
      F.set("p1", { x: 58, y: 61, dir: 8, visible: true });
      F.set("p2", { x: 62, y: 61, dir: 8, visible: true });
      F.walk("p1", [8, 8, 8, 8, 8, 8]);
      F.walk("p2", [8, 8, 8, 8, 8, 8]);
      F.cam(60, 59, 2.2);
      F.cam(60, 56.5, 2.2, 260);
    },
    day: F => {
      // on the way home, without Him: then they notice
      F.set("jesus", { visible: false });
      for (const p of ["p1", "p2"]) F.set(p, { visible: false });
      F.set("mary", { x: 59, y: 76, dir: 2, speed: 3 });
      F.set("joseph", { x: 61, y: 76, dir: 2, speed: 3 });
      F.spawn("r1", "1.1 Mujeres Random B3", 0, 60, 75, 2, { speed: 3 });
      F.spawn("r2", "1.1 Hombres Random C4", 0, 60, 77, 2, { speed: 3 });
      F.walk("r1", [2, 2, 2, 2, 2]);
      F.walk("r2", [2, 2, 2, 2, 2]);
      F.walk("mary", [2, 2, 2, 2, { turn: 8 }, { balloon: 1 }, { turn: 4 }, { wait: 10 }, { turn: 6 }]);
      F.walk("joseph", [2, 2, 2, 2, { wait: 10 }, { turn: 8 }, { balloon: 1 }]);
      F.cam(60, 78, 2.4);
      F.cam(60, 80, 2.4, 240);
    },
    found: F => {
      // back to the temple: and there He is
      for (const r of ["r1", "r2"]) F.set(r, { visible: false });
      F.spawn("t1", "19. Maestro de la ley", 0, 59, 19, 6);
      F.spawn("t2", "19. Maestro de la ley", 0, 61, 19, 4);
      F.spawn("t3", "19. Maestro de la ley", 0, 60, 18, 2);
      F.spawn("t4", "19. Maestro de la ley", 0, 59, 20, 9);
      F.set("jesus", { x: 60, y: 19, dir: 8, visible: true });
      F.set("mary", { x: 59, y: 25, dir: 8, speed: 4 });
      F.set("joseph", { x: 61, y: 25, dir: 8, speed: 4 });
      F.walk("joseph", [8, 8, 8]);
      F.cam(60, 23, 2.0);
      F.cam(60, 20.5, 2.4, 160);
      F.walk("mary", [8, 8, 8, { balloon: 1 }]);
    },
    teachers: F => {
      // He listens and asks; they are amazed
      F.set("mary", { x: 59, y: 23, dir: 8 });
      F.set("joseph", { x: 61, y: 23, dir: 8 });
      F.cam(60, 19.3, 3.6);
      F.cam(60, 19.2, 4.0, 200);
      F.walk("jesus", [{ wait: 10 }, { turn: 4 }, { balloon: 2 }, { wait: 50 }, { turn: 6 }, { balloon: 2 }, { wait: 50 }, { turn: 8 }]);
      F.walk("t1", [{ wait: 40 }, { balloon: 1 }]);
      F.walk("t2", [{ wait: 100 }, { balloon: 1 }]);
      F.walk("t3", [{ wait: 150 }, { balloon: 9 }]);
    },
    house: F => {
      // Mary and Joseph reach Him; He turns to them
      F.set("mary", { x: 59, y: 22, dir: 8 });
      F.set("joseph", { x: 61, y: 22, dir: 8 });
      F.set("jesus", { x: 60, y: 20, dir: 2 });
      F.set("t4", { x: 58, y: 20, dir: 6 });
      F.cam(60, 20.6, 3.0);
      F.cam(60, 20.4, 3.3, 180);
      F.walk("jesus", [{ wait: 40 }, { turn: 2 }]);
      F.walk("mary", [{ wait: 20 }, { balloon: 2 }]);
    },
    end: F => {
      F.cam(60, 21.2, 2.4);
      F.cam(60, 21.0, 2.8, 240);
      F.walk("jesus", [{ wait: 20 }, 2, { turn: 2 }, { balloon: 4 }]);
    },
  },
};
