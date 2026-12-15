// What did Jesus write on the ground? (John 8:6-9) — the Temple courtyard of the game
// (Map041, the scene of the woman brought to Jesus): He writes in a patch of earth
// (video/studio/props.js), the accusers go away. Checked with scripts/i18n/bible.mjs (BSB).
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
    { say: "The Bible never tells us.", shot: "puzzled", cut: true },
    { say: "He bent down and wrote on the ground with His finger.", shot: "write", cut: true, slow: 0.75, ref: "John 8:6",
      sfx: [[0.5, "Sand", 55], [1.6, "Sand", 45], [2.6, "Sand", 40]] },
    { say: "Then He stood up and said: let the one without sin throw the first stone.", shot: "stand", cut: true, ref: "John 8:7",
      sfx: [[0.3, "Saint4", 45]], also: [{ after: 2.3, shot: "silence" }] },
    { say: "He wrote again, and one by one, they went away.", shot: "leave", cut: true, ref: "John 8:8-9",
      sfx: [[0.4, "Sand", 45], [1.5, "Sand", 35]] },
    { role: "ask", say: "What do you think He wrote? Tell us below!", ask: "What do you think He *wrote*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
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
      // the earth at His feet, and a soft light that comes later
      Props.dirt("ground", 70, 77.85, { w: 84, h: 40 });
      Props.light("glow", 70, 77.9, { r: 80 });
      F.cam(70, 78.6, 1.5);
      F.cam(70, 78.3, 1.8, 200);
    },
    puzzled: F => {
      // the accusers wait for an answer
      F.cam(70, 79.3, 2.6);
      F.cam(70, 79.2, 2.8, 120);
      // they look at each other
      for (const [id, dir] of [[238, 6], [235, 4], [234, 4], [236, 4], [237, 6]]) F.set(id, { dir });
      for (const id of [235, 234, 237]) $gameTemp.requestBalloon($gameMap.event(id), 2);
    },
    write: F => {
      F.set("player", { dir: 2 });
      F.cam(70, 77.75, 3.4);
      F.cam(70, 77.85, 4.0, 200);
      Props.bend("player", true, 12);
      Props.write("ground", 0.5, 170);
    },
    stand: F => {
      for (const id of [238, 235, 234, 236, 237]) F.set(id, { dir: 8 });
      Props.bend("player", false, 16);
      F.cam(70, 78.0, 2.0);
      F.cam(70, 78.1, 2.4, 160);
      Props.lightTo("glow", 0.9, 25);
      $gameScreen.startFlash([255, 240, 200, 110], 24);
    },
    silence: F => {
      // they have nothing to say
      F.cam(70, 79.4, 2.5);
      F.cam(70, 79.5, 2.7, 90);
      for (const id of [235, 238, 234]) $gameTemp.requestBalloon($gameMap.event(id), 8);
      $gameTemp.requestBalloon($gameMap.event(236), 6);
    },
    leave: F => {
      Props.lightTo("glow", 0, 20);
      Props.bend("player", true, 12);
      Props.write("ground", 1, 220);
      F.cam(70, 79.0, 1.9);
      F.cam(70, 78.85, 2.1, 220);
      // the older ones first, the soldiers last
      const go = [[238, 4, 0], [240, 6, 16], [235, 4, 28], [241, 4, 40], [234, 6, 50], [237, 4, 60], [236, 6, 70], [242, 4, 84], [243, 6, 88]];
      for (const [id, d, wait] of go) {
        F.set(id, { through: true, speed: 4 });
        F.walk(id, [{ wait: wait + 1 }, { turn: d }, d, d, d, d, d, d, d, d, d]);
      }
    },
    end: F => {
      // what He wrote, in the earth: nobody knows
      Props.bend("player", false, 20);
      Props.lightTo("glow", 0.7, 40);
      F.cam(70, 77.75, 2.6);
      F.cam(70, 77.65, 3.4, 220);
    },
  },
};
