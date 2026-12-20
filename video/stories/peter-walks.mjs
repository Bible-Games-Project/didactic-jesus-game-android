// Who else walked on water? (Matthew 14:24-33) — the lake of the game's "Jesus walks on the
// water" scene (Map013), at night, with the game's Peter, Andrew, John, Matthew and James.
// Checked with scripts/i18n/bible.mjs (BSB): the boat far from land, the wind against it
// (14:24); in the fourth watch of the night Jesus went out to them walking on the sea (14:25);
// they were terrified: "It's a ghost!" (14:26); "Take courage! It is I" (14:27); Peter: "Lord,
// if it is You, command me to come to You on the water" (14:28); "Come"; Peter got down out of
// the boat, walked on the water and came toward Jesus (14:29); he saw the strength of the wind,
// was afraid and, beginning to sink, cried out "Lord, save me!" (14:30); immediately Jesus
// reached out His hand and took hold of him (14:31). Only Matthew tells Peter's walk.
export default {
  id: "peter-walks",
  title: "Jesus walked on water. Who else did? 🌊",
  kicker: "Only in Matthew",
  accent: "#6fa8ff",
  pose: "v1",
  cta: "community",
  music: { file: "Ancient-Mystery.mp3", from: 70 },
  post: {
    summary: "Everyone remembers that Jesus walked on the sea, but Matthew tells us someone else did too. In the night, Peter said: Lord, if it is You, command me to come to You on the water. Jesus said: Come. Peter got out of the boat and walked on the water toward Jesus. When he saw the wind he was afraid and began to sink, and Jesus at once reached out His hand and caught him.",
    citation: "Matthew 14:24-33",
    hashtags: ["#Jesus", "#SaintPeter", "#WalkOnWater", "#Bible", "#BibleFacts", "#GospelOfMatthew", "#Faith", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Jesus walked on water. But did you know someone else did too?", hook: "Who *else* walked on *water*?", hold: 0.2 },
    { say: "It was night, and the disciples' boat was fighting the wind.", shot: "night", cut: true, ref: "Matthew 14:24",
      sfx: [[0.4, "Wind1", 40]] },
    { say: "Then Jesus came to them, walking on the sea. They cried out: a ghost!", shot: "ghost", cut: true, ref: "Matthew 14:26",
      pop: ["*Ghost?!*", 3.2], sfx: [[3.2, "Scream", 30]] },
    { say: "Peter said: Lord, if it's You, tell me to come. And Jesus said: Come.", shot: "come", cut: true, ref: "Matthew 14:28-29",
      sfx: [[3.4, "Decision1", 35]] },
    { say: "Peter got out of the boat, and walked on the water!", shot: "walk", cut: true, ref: "Matthew 14:29",
      pop: ["*Peter!*", 1.6], sfx: [[0.4, "Jump1", 35], [1.6, "Decision2", 45]] },
    { say: "But he saw the wind, got scared, and began to sink. Jesus caught his hand at once.", shot: "sink", cut: true, ref: "Matthew 14:30-31",
      sfx: [[1.6, "Water1", 40], [3.6, "Saint5", 35]] },
    { role: "ask", say: "Would you have stepped out of the boat? Tell us below!", ask: "Would *you* step out?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(13, 20, 24, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      $gameScreen.startTint([-55, -45, 0, 40], 1);
      // the disciples on deck, by the rail
      F.set(4, { x: 20, y: 18, dir: 8, speed: 3 });
      F.set(1, { x: 18, y: 18, dir: 8 });
      F.set(2, { x: 22, y: 18, dir: 8 });
      F.set(3, { x: 21, y: 19, dir: 8 });
      F.set(5, { x: 19, y: 19, dir: 8 });
      F.spawn("jesus", "1. Jesús", 0, 20, 14, 2, { speed: 3 });
      F.spawn("peter", "2. Simón Pedro", 0, 20, 18, 8, { visible: false, speed: 3 });
      Props.light("moon", 20, 14.4, { r: 100 });
      Props.lightTo("moon", 0.6, 1);
      F.cam(19.2, 15.8, 2.0);
      F.cam(19.2, 15.7, 2.15, 240);
    },
    night: F => {
      $gameScreen.startShake(2, 3, 240);
      F.set("jesus", { visible: false });
      Props.lightTo("moon", 0, 1);
      for (const id of [1, 2, 3, 4, 5]) F.walk(id, [{ wait: 20 + id * 8 }, { balloon: 6 }]);
      F.cam(20.6, 18.6, 2.4);
      F.cam(20.6, 18.4, 2.6, 220);
    },
    ghost: F => {
      F.set("jesus", { x: 20, y: 10, dir: 2, visible: true });
      F.walk("jesus", [{ wait: 20 }, 2, 2, 2, 2]);
      Props.lightTo("moon", 0.6, 40);
      for (const id of [1, 2, 3, 4, 5]) F.walk(id, [{ wait: 130 + id * 4 }, { balloon: 1 }, { jump: [0, 0] }]);
      F.cam(20.4, 14.4, 1.9);
      F.cam(20.4, 15.4, 2.1, 240);
    },
    come: F => {
      $gameScreen.startShake(0, 0, 1);
      F.walk(4, [{ wait: 30 }, { balloon: 8 }]);
      F.walk("jesus", [{ wait: 160 }, { balloon: 4 }]);
      F.cam(20.2, 15.6, 2.6);
      F.cam(20.2, 15.6, 2.8, 220);
    },
    walk: F => {
      // over the rail and onto the water
      F.set(4, { visible: false });
      F.set("peter", { x: 20, y: 18, dir: 8, visible: true });
      F.walk("peter", [{ wait: 10 }, { jump: [0, -2] }, { wait: 16 }, { balloon: 1 }]);
      F.cam(20.2, 16, 2.4);
      F.cam(20.2, 15.2, 2.6, 200);
    },
    sink: F => {
      // the wind, the fear, and the hand
      $gameScreen.startShake(3, 5, 80);
      const p = F.who("peter");
      p.bushDepth = () => (p.sink || 0);
      p.shiftY = () => 6 - (p.sink || 0) / 2;
      F.walk("peter", [{ wait: 30 }, { balloon: 6 }, { script: "this.sink = 0; this.sinking = true" }]);
      F.walk("jesus", [{ wait: 170 }, 2, { script: "this._sinkStop = true" }]);
      // (the sinking grows every frame until Jesus is there)
      const tick = () => {
        if (!p.sinking) return;
        if (F.who("jesus")._sinkStop) { p.sink = Math.max(0, p.sink - 1); p.setDirection(8); }
        else p.sink = Math.min(30, p.sink + 0.4);
      };
      const up = p.update.bind(p);
      p.update = () => { up(); tick(); };
      Props.lightTo("moon", 0.9, 40, 170);
      F.cam(20, 15.4, 2.9);
      F.cam(20, 15.2, 3.2, 240);
    },
    end: F => {
      F.walk("jesus", [{ wait: 20 }, { balloon: 4 }]);
      F.cam(20.2, 15.6, 2.2);
      F.cam(20.2, 15.6, 2.5, 240);
    },
  },
};
