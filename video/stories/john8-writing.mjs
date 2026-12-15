// What did Jesus write on the ground? (John 8:6-9) — the Temple courtyard of the game
// (Map041, the scene of the woman brought to Jesus). Checked with scripts/i18n/bible.mjs (BSB).
export default {
  id: "john8-writing",
  title: "What did Jesus write on the ground? ✍️",
  cta: "play",
  music: { track: "Scene5" },
  post: {
    summary: "In John 8, when they brought a woman to Jesus to test Him, He bent down and wrote on the ground with His finger. Then He said: \"Let him who is without sin among you be the first to cast a stone at her.\" One by one, they all went away. John never tells us what He wrote.",
    citation: "John 8:6-9",
    hashtags: ["#Jesus", "#Bible", "#Gospel", "#BibleStudy", "#Christian", "#Faith", "#JohnChapter8", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "What did Jesus write on the ground?", hook: "What did Jesus *write* on the ground?", hold: 0.2 },
    { say: "The Bible never tells us." },
    { say: "He just bent down and wrote with His finger.", shot: "close", cut: true, slow: 0.6,
      verse: ["“…Jesus bent down and began to write on the ground with His finger.”", "John 8:6"] },
    { say: "Then He said: “Let him who is without sin among you be the first to cast a stone at her.”",
      shot: "game", cut: true, layout: "landscape", tag: "John 8:7 · in the game", caption: true },
    { say: "He wrote again, and one by one, they walked away.", shot: "leave", cut: true,
      verse: ["“And again He bent down and wrote on the ground. … they began to go away one by one, beginning with the older ones.”", "John 8:8–9"], versePos: "top" },
    { role: "ask", say: "What do you think He wrote? Tell us below!", ask: "What do you think He *wrote*?", sub: "Tell us below!", shot: "end" },
  ],
  // Run in the game page (window.BGP_Film = F); no outside variables in them
  prepare: F => {
    F.newGame(41, 70, 77, { size: [540, 960], dir: 2, switches: { 562: true, 738: true, 739: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { image: ["1. Jesús", 0], dir: 2, visible: true });
      // the woman stands before Jesus, the soldiers who brought her a little behind
      F.set(244, { x: 70, y: 79, dir: 8 });
      F.set(242, { x: 66, y: 79, dir: 6 });
      F.set(243, { x: 74, y: 79, dir: 4 });
      for (const id of [234, 235, 236, 237, 238, 240, 241]) F.set(id, { dir: 8 });
      F.set(240, { dir: 4 });
      F.set(241, { dir: 6 });
      F.set(237, { dir: 6 });
      F.set(236, { dir: 4 });
      F.cam(70, 78.6, 1.5);
      F.cam(70, 78.3, 1.75, 270);
    },
    close: F => {
      F.set("player", { dir: 2 });
      F.cam(70, 77.4, 3.0);
      F.cam(70, 77.6, 3.4, 220);
    },
    game: F => {
      F.resize(1280, 720, 1.26); // drawn bigger than the screen's width: the message box fills it
      F.setClean("messages");
      F.cam(70, 78.6, 1.1);
      F.say("1. Jesús", 4, "Jesus", "Let him who is without sin among you be the\nfirst to cast a stone at her.");
    },
    leave: F => {
      $gameMessage.clear();
      F.resize(540, 960);
      F.setClean(true);
      F.cam(70, 78.5, 1.5);
      // the older ones first, the soldiers last
      const go = [[238, 4, 0], [240, 6, 20], [235, 4, 35], [241, 4, 50], [234, 6, 62], [237, 4, 74], [236, 6, 86], [242, 4, 100], [243, 6, 104]];
      for (const [id, d, wait] of go) {
        F.set(id, { through: true, speed: 3 });
        F.walk(id, [{ wait: wait + 1 }, { turn: d }, d, d, d, d, d, d, d, d, d]);
      }
    },
    end: F => {
      F.cam(70, 78.2, 2.1, 150);
    },
  },
};
