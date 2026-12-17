// What did Joseph say at the first Christmas? (Matthew 1-2) — Joseph's house in Nazareth in the
// game (Map037), with Joseph, Mary, the Child and the angel of the game's own dream scene.
// Checked with scripts/i18n/bible.mjs (BSB): no word spoken by Joseph, Mary's husband, is quoted
// anywhere in the Gospels (searched: only others speak to him or about him). An angel of the Lord
// appeared to him in a dream (Matthew 1:20); when Joseph woke up, he did as the angel had
// commanded him (1:24); again in a dream: "Get up! Take the Child and His mother and flee to
// Egypt" (2:13), and he got up, took them by night and withdrew to Egypt (2:14); a third dream
// in Egypt (2:19-21) and a fourth warning in a dream (2:22): four dreams, and each time he did it.
export default {
  id: "joseph-silent",
  title: "What did Joseph say at the first Christmas? 🤫",
  kicker: "Read it again",
  accent: "#b5e655",
  pose: "v3",
  cta: "follow",
  music: { file: "Ancient-Mystery-2.mp3", from: 10 },
  post: {
    summary: "Joseph is at the heart of the Christmas story, yet the Bible does not record a single word he said. What it records is what he did: an angel spoke to him in a dream, and when he woke up he did what the angel told him. It happened four times, and each time Joseph got up and obeyed, even taking the Child and His mother to Egypt by night.",
    citation: "Matthew 1:20-24; 2:13-23",
    hashtags: ["#Christmas", "#Jesus", "#SaintJoseph", "#Nativity", "#Bible", "#BibleFacts", "#MerryChristmas", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "What did Joseph say at the very first Christmas?", hook: "What did *Joseph* *say* at the first Christmas?", hold: 0.2 },
    { say: "Nothing. The Bible doesn't record a single word from him.", shot: "quiet", cut: true,
      pop: ["*0 words*", 0.4], sfx: [[0.4, "Decision1", 45]] },
    { say: "But God spoke to him, in a dream.", shot: "dream", cut: true, ref: "Matthew 1:20",
      sfx: [[0.6, "Saint5", 40]] },
    { say: "And when he woke up, he did what the angel had told him.", shot: "woke", cut: true, ref: "Matthew 1:24",
      sfx: [[0.3, "Flash1", 25], [1.4, "Move1", 30]] },
    { say: "It happened four times. Once, he left for Egypt that very night!", shot: "night", cut: true, ref: "Matthew 2:14",
      pop: ["*4*", 0.9], sfx: [[0.9, "Decision2", 45], [2.6, "Move1", 30]] },
    { say: "Joseph didn't talk. He obeyed.", shot: "home", cut: true,
      sfx: [[0.8, "Saint2", 35]] },
    { role: "ask", say: "What do you think Joseph was thinking? Tell us below!", ask: "What was *Joseph* thinking?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(37, 14, 17, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      F.set(1, { visible: false });
      // Joseph at his carpenter's bench, Mary near him
      F.spawn("joseph", "16. José", 0, 17, 11, 8, { speed: 3 });
      F.spawn("mary", "13. Maria Joven", 0, 19, 12, 4, { speed: 3 });
      F.spawn("angel", "9. Àngel Gabriel", 0, 16, 5, 6, { visible: false });
      F.spawn("donkey", "z. character - horse", 0, 20, 17, 4, { visible: false, speed: 3 });
      Props.light("lamp", 17.5, 10.6, { r: 60 });
      Props.lightTo("lamp", 0.5, 1);
      F.cam(17.6, 11.4, 2.0);
      F.cam(17.6, 11.2, 2.3, 220);
    },
    quiet: F => {
      // he works on, without a word
      F.cam(17.4, 11, 2.8);
      F.cam(17.4, 11, 3.1, 160);
      F.walk("joseph", [{ wait: 20 }, { balloon: 8 }, { wait: 40 }, { turn: 4 }, { wait: 20 }, { turn: 8 }]);
    },
    dream: F => {
      // asleep, and the angel comes in the dream
      $gameScreen.startTint([-110, -100, -30, 40], 1);
      F.set("mary", { visible: false });
      F.set("joseph", { x: 18, y: 4, dir: 2, step: false });
      F.walk("joseph", [{ wait: 6 }, { balloon: 10 }]);
      F.set("angel", { visible: true, opacity: 0 });
      F.walk("angel", [{ wait: 30 }, { script: "this.setOpacity(255); $gameTemp.requestAnimation([this], 96)" }]);
      Props.lightTo("lamp", 0, 1);
      Props.light("dream", 16.6, 4.6, { r: 90 });
      Props.lightTo("dream", 0.9, 40);
      F.cam(17.2, 4.8, 2.4);
      F.cam(17.2, 4.6, 2.7, 200);
    },
    woke: F => {
      // he wakes up and gets going
      $gameScreen.startTint([0, 0, 0, 0], 20);
      Props.lightTo("dream", 0, 10);
      F.set("angel", { visible: false });
      F.walk("joseph", [{ balloon: 1 }, { wait: 30 }, { jump: [0, 1] }, { wait: 10 }, 2, 2, 4]);
      F.cam(17.6, 5.4, 2.4);
      F.cam(17.4, 5.6, 2.6, 200);
    },
    night: F => {
      // the night they left for Egypt: Joseph, Mary and the donkey out of the door
      $gameScreen.startTint([-75, -65, -10, 30], 1);
      F.set("joseph", { x: 15, y: 17, dir: 6, speed: 4 });
      F.set("mary", { x: 14, y: 17, dir: 6, visible: true, speed: 4 });
      F.set("donkey", { x: 16, y: 17, dir: 6, visible: true, speed: 4 });
      F.walk("donkey", [{ wait: 20 }, 6, 6, 6, 6, 6]);
      F.walk("joseph", [{ wait: 20 }, 6, 6, 6, 6, 6]);
      F.walk("mary", [{ wait: 20 }, 6, 6, 6, 6, 6]);
      Props.light("torch", 16, 16.6, { r: 70 });
      Props.lightTo("torch", 0.7, 10);
      F.cam(17, 16.4, 2.3);
      F.cam(18.4, 16.4, 2.5, 220);
    },
    home: F => {
      // back at his bench: no words, only what he did
      $gameScreen.startTint([0, 0, 0, 0], 1);
      Props.lightTo("torch", 0, 1);
      F.set("donkey", { visible: false });
      F.set("joseph", { x: 17, y: 11, dir: 8 });
      F.set("mary", { x: 19, y: 12, dir: 4 });
      Props.lightTo("lamp", 0.8, 30);
      F.walk("joseph", [{ wait: 50 }, { turn: 6 }, { balloon: 4 }]);
      F.cam(17.8, 11.4, 2.6);
      F.cam(17.8, 11.2, 2.9, 200);
    },
    end: F => {
      F.cam(17.8, 11.2, 2.2);
      F.cam(17.8, 11, 2.6, 240);
    },
  },
};
