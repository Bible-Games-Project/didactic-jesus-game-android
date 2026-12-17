// Who was promised he would see the Christ before he died? (Luke 2:25-30) — the temple courts
// in the game (Map041) with the game's own Simeon, Mary, Joseph and the Baby.
// Checked with scripts/i18n/bible.mjs (BSB): a man in Jerusalem named Simeon, righteous and
// devout, waiting for the consolation of Israel, the Holy Spirit upon him (2:25); the Holy Spirit
// had revealed to him that he would not see death before he had seen the Lord's Christ (2:26);
// led by the Spirit he went into the temple courts, and when the parents brought in the child
// Jesus (2:27), Simeon took Him in his arms and blessed God (2:28): "my eyes have seen Your
// salvation" (2:30).
export default {
  id: "simeon-promise",
  title: "Who was promised he'd see Jesus before he died? 🕊️",
  kicker: "A promise kept",
  accent: "#f2a7ff",
  pose: "v1",
  cta: "games",
  music: { file: "The-Discovery.mp3", from: 0 },
  post: {
    summary: "Simeon was a righteous and devout man in Jerusalem, waiting for the consolation of Israel. The Holy Spirit had revealed to him that he would not die before he had seen the Lord's Christ. Led by the Spirit, he went into the temple courts just as Mary and Joseph brought in the child Jesus. Simeon took Him in his arms and blessed God: my eyes have seen Your salvation.",
    citation: "Luke 2:25-30",
    hashtags: ["#Christmas", "#Jesus", "#Simeon", "#Nativity", "#Bible", "#BibleFacts", "#MerryChristmas", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Who was promised he would see Jesus before he died?", hook: "Who was promised he'd *see* *Jesus* before he died?", hold: 0.2 },
    { say: "His name was Simeon, a righteous and devout man in Jerusalem.", shot: "simeon", cut: true, ref: "Luke 2:25",
      pop: ["*Simeon*", 1.0], sfx: [[1.0, "Decision1", 45]] },
    { say: "The Holy Spirit had told him he would not die before seeing the Christ.", shot: "spirit", cut: true, ref: "Luke 2:26",
      sfx: [[0.3, "Saint5", 40]] },
    { say: "One day, the Spirit led him into the temple courts...", shot: "led", cut: true, ref: "Luke 2:27",
      sfx: [[0.6, "Move1", 30]] },
    { say: "just as Mary and Joseph brought in the baby Jesus!", shot: "baby", cut: true, ref: "Luke 2:27",
      sfx: [[0.8, "Item3", 35]] },
    { say: "He took Him in his arms and said: my eyes have seen Your salvation!", shot: "arms", cut: true, ref: "Luke 2:28-30",
      pop: ["*Promise kept!*", 2.4], sfx: [[2.4, "Decision2", 45], [2.8, "Saint2", 35]] },
    { role: "ask", say: "What would you have said, holding baby Jesus? Tell us below!", ask: "What would *you* have said?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(41, 60, 62, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      $gameScreen.startTint([0, 0, 0, 0], 1);
      F.set("player", { visible: false });
      for (const id of [183, 184]) F.set(id, { visible: false });
      // the old man waiting in the courts, people passing by
      F.spawn("simeon", "19. Simeón (ara doncs...)", 0, 60, 81, 2, { speed: 3 });
      F.spawn("mary", "13. Maria Joven", 0, 59, 90, 8, { speed: 3, visible: false, through: true });
      F.spawn("baby", "z. Character - Baby yeah", 0, 59, 90, 2, { speed: 3, visible: false, through: true });
      F.spawn("joseph", "16. José", 0, 61, 90, 8, { speed: 3, visible: false, through: true });
      F.spawn("p1", "1.1 Mujeres Random E2", 0, 55, 84, 6, { speed: 3 });
      F.spawn("p2", "1.1 Hombres Random B3", 0, 65, 82, 4, { speed: 3 });
      F.walk("p1", [6, 6, 6, 6, 6, 6, 6, 6, 6, 6]);
      F.walk("p2", [4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
      F.cam(60, 81.4, 2.4);
      F.cam(60, 81.2, 2.7, 220);
    },
    simeon: F => {
      for (const p of ["p1", "p2"]) F.set(p, { visible: false });
      F.walk("simeon", [{ wait: 30 }, { turn: 4 }, { wait: 30 }, { turn: 6 }, { wait: 20 }, { turn: 2 }, { balloon: 8 }]);
      F.cam(60, 81, 3.0);
      F.cam(60, 80.9, 3.3, 200);
    },
    spirit: F => {
      // the Spirit's light upon him
      Props.light("spirit", 60, 80.4, { r: 90 });
      Props.lightTo("spirit", 0.9, 40);
      $gameScreen.startTint([-30, -30, 0, 20], 20);
      F.walk("simeon", [{ wait: 10 }, { script: "$gameTemp.requestAnimation([this], 96)" }, { wait: 40 }, { balloon: 1 }]);
      F.cam(60, 80.8, 2.8);
      F.cam(60, 80.6, 3.2, 220);
    },
    led: F => {
      // he goes into the courts
      $gameScreen.startTint([0, 0, 0, 0], 30);
      Props.lightTo("spirit", 0, 30);
      F.set("simeon", { x: 60, y: 79, dir: 2, through: true });
      F.walk("simeon", [2, 2, 2, 2]);
      F.cam(60, 81.6, 2.4);
      F.cam(60, 82.4, 2.4, 220);
    },
    baby: F => {
      // the parents come in through the gate with the Child
      F.set("simeon", { x: 60, y: 83, dir: 2 });
      F.set("mary", { x: 59, y: 89, dir: 8, visible: true });
      F.set("baby", { x: 59, y: 89, dir: 2, visible: true });
      F.set("joseph", { x: 61, y: 89, dir: 8, visible: true });
      F.walk("mary", [8, 8, 8, 8]);
      F.walk("baby", [8, 8, 8, 8, { turn: 2 }]);
      F.walk("joseph", [8, 8, 8, 8]);
      F.walk("simeon", [{ wait: 70 }, { balloon: 1 }]);
      F.cam(60, 85, 2.4);
      F.cam(60, 84.4, 2.7, 220);
    },
    arms: F => {
      // Simeon holds Him and blesses God
      F.set("mary", { x: 59, y: 85, dir: 8 });
      F.set("joseph", { x: 61, y: 85, dir: 8 });
      F.set("simeon", { x: 60, y: 84, dir: 2 });
      F.set("baby", { x: 60, y: 84, dir: 2 });
      Props.light("salvation", 60, 83.6, { r: 80 });
      Props.lightTo("salvation", 0.8, 40);
      F.walk("simeon", [{ wait: 60 }, { balloon: 4 }]);
      F.walk("mary", [{ wait: 90 }, { balloon: 3 }]);
      F.cam(60, 84.4, 3.0);
      F.cam(60, 84.2, 3.4, 240);
    },
    end: F => {
      F.cam(60, 84.4, 2.4);
      F.cam(60, 84.2, 2.8, 240);
    },
  },
};
