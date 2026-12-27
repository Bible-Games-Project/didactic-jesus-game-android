// How old was Jesus when He began? (Luke 3:21-23) — the place of baptism in the game (Map001,
// "Betania de Transjordània"), where John the Baptist baptizes the people by the river and the
// game's dove of the Holy Spirit (EV008, "8. Espiritu Santo") comes down.
// Checked with scripts/i18n/bible.mjs (BSB): when all the people were being baptized, Jesus was
// baptized too; and as He was praying, heaven was opened (3:21); the Holy Spirit descended on Him
// in a bodily form like a dove, and a voice came from heaven: "You are My beloved Son; in You I
// am well pleased" (3:22); Jesus Himself was about thirty years old when He began His ministry
// (3:23).
export default {
  id: "baptism-thirty",
  title: "How old was Jesus when He began His work? 🕊️",
  kicker: "Only in Luke",
  accent: "#fff3a0",
  pose: "v2",
  cta: "follow",
  music: { file: "The-Discovery.mp3", from: 20 },
  post: {
    summary: "When all the people were being baptized, Jesus was baptized too. As He was praying, heaven was opened, and the Holy Spirit came down on Him in bodily form like a dove. A voice came from heaven: You are My beloved Son; in You I am well pleased. And Luke tells us one more detail: Jesus was about thirty years old when He began His ministry.",
    citation: "Luke 3:21-23",
    hashtags: ["#Jesus", "#Baptism", "#BaptismOfJesus", "#HolySpirit", "#Bible", "#BibleFacts", "#GospelOfLuke", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Jesus did not begin His work as a young man. How old was He?", hook: "How *old* was Jesus when He *began*?", hold: 0.2 },
    { say: "When all the people were being baptized, Jesus was baptized too.", shot: "line", cut: true, ref: "Luke 3:21",
      sfx: [[1.2, "Water1", 30]] },
    { say: "And as He was praying, heaven was opened.", shot: "open", cut: true, ref: "Luke 3:21",
      sfx: [[1.4, "Saint5", 45], [1.6, "Flash1", 30]] },
    { say: "The Holy Spirit came down on Him, in bodily form, like a dove.", shot: "dove", cut: true, ref: "Luke 3:22",
      pop: ["*Like a dove*", 2.4], sfx: [[0.8, "Wind1", 25], [2.6, "Saint2", 40]] },
    { say: "And a voice from heaven: You are My beloved Son. In You I am well pleased.", shot: "voice", cut: true, ref: "Luke 3:22",
      sfx: [[0.6, "Saint5", 35]] },
    { say: "Luke adds one detail: Jesus was about thirty years old when He began!", shot: "thirty", cut: true, ref: "Luke 3:23",
      pop: ["*About 30*", 2.4], sfx: [[2.4, "Decision2", 45]] },
    { role: "ask", say: "Why do you think He waited until about thirty? Tell us below!", ask: "Why *wait* so *long*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(1, 25, 15, { size: [540, 960], dir: 4 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // John baptizing; Jesus in front of him; the people waiting behind
      F.set(1, { x: 20, y: 14, dir: 4 });
      F.spawn("jesus", "1. Jesús", 0, 19, 14, 6, { speed: 3 });
      F.spawn("dove", "8. Espiritu Santo", 0, 19, 13, 2, { speed: 4 });
      // (below the map the river picture goes on, so the camera may look lower)
      F.cam(18.5, 14.7, 2.4);
      F.cam(18.5, 14.6, 2.6, 240);
    },
    line: F => {
      // Jesus comes along the bank, after the others
      F.set("dove", { visible: false });
      F.set("jesus", { x: 15, y: 14, dir: 6 });
      F.walk("jesus", [{ wait: 20 }, 6, 6, 6, 6, { wait: 10 }, { turn: 6 }]);
      F.walk(1, [{ wait: 80 }, { balloon: 1 }]);
      F.cam(15.5, 12.4, 2.2);
      F.cam(18, 12.4, 2.4, 230);
    },
    open: F => {
      F.set("jesus", { x: 19, y: 14, dir: 8 });
      F.walk("jesus", [{ wait: 10 }, { balloon: 8 }]);
      // heaven opened: a light from above and a flash
      Props.light("sky", 19, 9, { r: 160 });
      Props.lightTo("sky", 0.9, 40, 20);
      F.walk("jesus", [{ wait: 70 }, { script: "$gameTemp.requestAnimation([this], 117); $gameScreen.startFlash([255, 255, 230, 200], 40)" }]);
      F.cam(19.2, 12.6, 2.4);
      F.cam(19.2, 12.2, 2.2, 220);
    },
    dove: F => {
      F.set("jesus", { x: 19, y: 14, dir: 2 });
      F.set("dove", { x: 19, y: 9, dir: 2, visible: true });
      F.walk("dove", [{ wait: 10 }, 2, 2, 2, 2, { wait: 10 }, { script: "$gameTemp.requestAnimation([this], 96)" }]);
      F.cam(19.2, 11.6, 2.4);
      F.cam(19.2, 12.4, 2.6, 220);
    },
    voice: F => {
      F.set("dove", { x: 19, y: 13, visible: true });
      $gameScreen.startTint([40, 40, 20, 0], 40);
      F.walk(1, [{ wait: 40 }, { balloon: 1 }]);
      for (const id of [2, 3, 4, 5]) F.walk(id, [{ wait: 50 + id * 8 }, { balloon: 1 }]);
      F.cam(17.5, 12.4, 2.0);
      F.cam(17.5, 12.4, 2.2, 230);
    },
    thirty: F => {
      $gameScreen.startTint([0, 0, 0, 0], 30);
      Props.lightTo("sky", 0, 30);
      F.set("dove", { visible: false });
      F.walk("jesus", [{ wait: 30 }, 4, 4, { turn: 2 }, { balloon: 4 }]);
      F.cam(18.5, 13, 3.0);
      F.cam(18, 13, 3.2, 230);
    },
    end: F => {
      F.cam(18, 12.8, 2.4);
      F.cam(18, 12.8, 2.7, 240);
    },
  },
};
