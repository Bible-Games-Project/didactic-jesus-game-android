// How long was Lazarus in the tomb? (John 11) — Bethany in the game (Map153), at the cave with
// its stone (EV79 "Stone", EV83 "Cueva") where the game raises Lazarus.
// Checked with scripts/i18n/bible.mjs (BSB): when Jesus arrived, He found that Lazarus had
// already spent four days in the tomb (11:17); "Jesus wept." (11:35); "Take away the stone,"
// Jesus said; Martha: "Lord, by now he stinks… It has already been four days." (11:39); He
// called out in a loud voice, "Lazarus, come out!" (11:43); the man came out with his hands and
// feet bound in strips of linen and his face wrapped in a cloth; "Unwrap him and let him go"
// (11:44).
export default {
  id: "lazarus-four-days",
  title: "How long was Lazarus in the tomb before Jesus came? ⏳",
  kicker: "Count the days",
  accent: "#b0b8ff",
  pose: "v2",
  cta: "community",
  music: { file: "Ancient-Mystery.mp3", from: 20 },
  post: {
    summary: "When Jesus arrived in Bethany, Lazarus had already been in the tomb for four days. Jesus wept. He said: Take away the stone. Martha answered that it had already been four days. Then Jesus called out in a loud voice: Lazarus, come out! And the man who had been dead came out, his hands and feet bound in strips of linen. Unwrap him, Jesus said, and let him go.",
    citation: "John 11:17-44",
    hashtags: ["#Jesus", "#Lazarus", "#Bethany", "#Bible", "#BibleFacts", "#GospelOfJohn", "#Christian", "#Faith", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Lazarus had died. How long was he in the tomb before Jesus came?", hook: "How long was *Lazarus* in the *tomb*?", hold: 0.2 },
    { say: "When Jesus arrived, Lazarus had already been in the tomb four days.", shot: "arrive", cut: true, ref: "John 11:17",
      pop: ["*4 days*", 2.6], sfx: [[0.6, "Move1", 25], [2.6, "Decision2", 40]] },
    { say: "And Jesus wept.", shot: "wept", cut: true, ref: "John 11:35", slow: true,
      sfx: [[0.4, "Wind1", 15]] },
    { say: "Take away the stone, He said. But Martha said: Lord, it has already been four days!", shot: "stone", cut: true, ref: "John 11:39",
      sfx: [[0.8, "Earth1", 35]] },
    { say: "Then Jesus called out in a loud voice: Lazarus, come out!", shot: "call", cut: true, ref: "John 11:43",
      pop: ["*Come out!*", 2.4], sfx: [[2.4, "Saint5", 45], [2.5, "Flash1", 25]] },
    { say: "And he came out, still wrapped in strips of linen!", shot: "out", cut: true, ref: "John 11:44",
      sfx: [[0.8, "Move1", 25], [1.6, "Decision1", 35]] },
    { say: "Unwrap him, Jesus said, and let him go.", shot: "free", cut: true, ref: "John 11:44",
      sfx: [[1.4, "Saint2", 35]] },
    { role: "ask", say: "What would you have said to Lazarus first? Tell us below!", ask: "What would *you* say?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(153, 13, 19, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      F.hideEvents([79]);
      // whoever has .wrap looks wrapped in white linen (kept on every frame)
      if (!Sprite_Character.prototype.bgpWrap) {
        const update = Sprite_Character.prototype.update;
        Sprite_Character.prototype.update = function() {
          update.call(this);
          if (this._character && this._character.wrap != null) this.setBlendColor(this._character.wrap ? [240, 236, 222, 200] : [0, 0, 0, 0]);
        };
        Sprite_Character.prototype.bgpWrap = true;
      }
      // the closed tomb; Martha and Mary weeping beside it, people around; Jesus not yet
      F.spawn("martha", "Marta-Maria-Llatzer 1", 0, 10, 15, 8, { speed: 3 });
      F.spawn("mary", "Marta-Maria-Llatzer 2", 0, 12, 15, 8, { speed: 3 });
      F.spawn("jew1", "1.1 Hombres (Jerusalen) Random D7", 0, 9, 16, 8, { speed: 3 });
      F.spawn("jew2", "1.1 Hombres (Jerusalen) Random D6", 0, 13, 17, 8, { speed: 3 });
      F.spawn("jesus", "1. Jesús", 0, 15, 16, 4, { speed: 3, visible: false });
      F.spawn("lazarus", "Marta-Maria-Llatzer 3", 0, 11, 13, 2, { speed: 2, visible: false });
      F.who("lazarus").wrap = true;
      F.walk("martha", [{ wait: 30 }, { balloon: 6 }]);
      F.walk("mary", [{ wait: 80 }, { balloon: 6 }]);
      F.cam(11, 14.6, 2.3);
      F.cam(11, 14.6, 2.45, 240);
    },
    arrive: F => {
      F.set("jesus", { visible: true, x: 15, y: 16, dir: 4 });
      F.walk("jesus", [{ wait: 10 }, 4, 4, 4, { wait: 10 }]);
      F.walk("martha", [{ wait: 40 }, 2, { turn: 6 }, { balloon: 1 }]);
      F.walk("mary", [{ wait: 70 }, { turn: 6 }]);
      F.cam(12, 15.6, 2.1);
      F.cam(12, 15.6, 2.3, 220);
    },
    wept: F => {
      F.set("jesus", { x: 11, y: 16, dir: 8 });
      F.set("martha", { x: 10, y: 16, dir: 6 });
      F.set("mary", { x: 12, y: 16, dir: 4 });
      F.walk("jesus", [{ wait: 30 }, { turn: 8 }, { balloon: 6 }, { wait: 60 }, { balloon: 6 }]);
      $gameScreen.startTint([-30, -30, 0, 40], 40);
      F.cam(11, 15.6, 3.0);
      F.cam(11, 15.6, 3.3, 200);
    },
    stone: F => {
      $gameScreen.startTint([0, 0, 0, 0], 30);
      F.set("jesus", { x: 11, y: 16, dir: 8 });
      F.set("martha", { x: 10, y: 16, dir: 6 });
      F.set("mary", { x: 12, y: 16, dir: 8 });
      F.walk("jesus", [{ wait: 20 }, { turn: 8 }]);
      F.walk("martha", [{ wait: 110 }, { balloon: 1 }, { wait: 30 }, { balloon: 6 }]);
      // two men roll the stone away
      F.set("jew1", { x: 10, y: 15, dir: 6 });
      F.set("jew2", { x: 12, y: 15, dir: 4 });
      F.walk(79, [{ wait: 60 }, { script: "this.setThrough(true); this.setMoveSpeed(2)" }, { wait: 8 }, 6]);
      F.walk("jew2", [{ wait: 60 }, 6, { turn: 4 }]);
      F.cam(11, 15.0, 2.6);
      F.cam(11, 15.0, 2.8, 220);
    },
    call: F => {
      F.set(79, { x: 12, y: 14 });
      F.set("jew1", { x: 9, y: 16, dir: 6 });
      F.set("jew2", { x: 13, y: 16, dir: 4 });
      F.set("mary", { x: 12, y: 16, dir: 8 });
      F.walk("jesus", [{ wait: 40 }, { jump: [0, 0] }, { script: "$gameScreen.startShake(4, 6, 20)" }]);
      F.walk("martha", [{ wait: 90 }, { balloon: 1 }]);
      F.walk("mary", [{ wait: 100 }, { balloon: 1 }]);
      Props.light("glow", 11, 13.2, { r: 70 });
      Props.lightTo("glow", 0.6, 40, 80);
      F.cam(11, 15.2, 2.4);
      F.cam(11, 14.8, 2.8, 220);
    },
    out: F => {
      F.set("lazarus", { visible: true, x: 11, y: 13, dir: 2 });
      F.walk("lazarus", [{ wait: 20 }, 2, { wait: 30 }]);
      for (const n of ["martha", "mary", "jew1", "jew2"]) F.walk(n, [{ wait: 50 }, { balloon: 1 }]);
      F.cam(11, 14.6, 3.0);
      F.cam(11, 14.8, 3.2, 200);
    },
    free: F => {
      Props.lightTo("glow", 0, 40);
      F.set("lazarus", { x: 11, y: 14, dir: 2 });
      F.walk("jesus", [{ wait: 30 }, { turn: 4 }]);
      F.walk("lazarus", [{ wait: 50 }, { script: "this.wrap = false; $gameScreen.startFlash([255, 255, 255, 120], 20)" }, { wait: 20 }, { balloon: 4 }]);
      F.walk("martha", [{ wait: 90 }, { to: [10, 14] }, { turn: 6 }, { balloon: 4 }]);
      F.walk("mary", [{ wait: 100 }, { to: [12, 15] }, { turn: 8 }, { balloon: 4 }]);
      F.cam(11, 15.2, 2.4);
      F.cam(11, 15.2, 2.6, 220);
    },
    end: F => {
      F.cam(11, 15.3, 2.2);
      F.cam(11, 15.3, 2.4, 240);
    },
  },
};
