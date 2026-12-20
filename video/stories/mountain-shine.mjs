// Who did Jesus talk with on a high mountain? (Matthew 17:1-8) — the top of Mount Tabor in the
// game (Map097), where the game plays the Transfiguration with its own Moses and Elijah.
// Checked with scripts/i18n/bible.mjs (BSB): Jesus took Peter, James and John up a high mountain
// (17:1); His face shone like the sun, His clothes became as white as the light (17:2); Moses and
// Elijah appeared, talking with Jesus (17:3); Peter: "I will put up three shelters, one for You,
// one for Moses, and one for Elijah" (17:4); a bright cloud enveloped them and a voice from the
// cloud said "This is My beloved Son, in whom I am well pleased. Listen to Him!" (17:5); when they
// looked up, they saw no one except Jesus (17:8). (The Gospels do not name the mountain.)
export default {
  id: "mountain-shine",
  title: "Who did Jesus talk with on a high mountain? ✨",
  kicker: "Mountain secret",
  accent: "#e6e6ff",
  pose: "v3",
  cta: "donate",
  music: { file: "Ancient-Mystery-2.mp3", from: 30 },
  post: {
    summary: "Jesus took Peter, James and John up a high mountain. There His face shone like the sun and His clothes became as white as the light. Then Moses and Elijah appeared, talking with Him. Peter offered to put up three shelters, a bright cloud covered them and a voice said: This is My beloved Son. Listen to Him! When they looked up, they saw no one except Jesus.",
    citation: "Matthew 17:1-8",
    hashtags: ["#Jesus", "#Transfiguration", "#Moses", "#Elijah", "#Bible", "#BibleFacts", "#GospelOfMatthew", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "On a high mountain, Jesus talked with two men from long ago. Who were they?", hook: "Who did Jesus *meet* on the *mountain*?", hold: 0.2 },
    { say: "Jesus took Peter, James and John up a high mountain.", shot: "up", cut: true, ref: "Matthew 17:1",
      sfx: [[0.6, "Move1", 30]] },
    { say: "There, His face shone like the sun, and His clothes became white as the light.", shot: "shine", cut: true, ref: "Matthew 17:2",
      pop: ["*Like the sun*", 1.6], sfx: [[1.0, "Saint5", 45], [1.6, "Flash1", 30]] },
    { say: "Then Moses and Elijah appeared, talking with Jesus!", shot: "appear", cut: true, ref: "Matthew 17:3",
      pop: ["*Moses & Elijah*", 0.8], sfx: [[0.6, "Saint2", 40], [0.8, "Decision2", 40]] },
    { say: "Peter offered to put up three shelters, one for each of them.", shot: "shelters", cut: true, ref: "Matthew 17:4",
      pop: ["*3 shelters*", 1.8], sfx: [[0.6, "Decision1", 35]] },
    { say: "Then a bright cloud, and a voice: This is My beloved Son. Listen to Him!", shot: "cloud", cut: true, ref: "Matthew 17:5",
      sfx: [[0.5, "Wind1", 35], [1.6, "Saint5", 45]] },
    { say: "When they looked up, they saw no one, except Jesus.", shot: "only", cut: true, ref: "Matthew 17:8",
      sfx: [[1.8, "Saint2", 30]] },
    { role: "ask", say: "Why do you think Moses and Elijah were there? Tell us below!", ask: "Why *those* *two*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(97, 25, 13, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // Jesus on the top, the three in front of Him; Moses and Elijah not yet
      F.spawn("jesus", "1. Jesús", 0, 25, 8, 2, { speed: 3 });
      F.spawn("john", "5. Juan", 0, 24, 10, 8, { speed: 3 });
      F.spawn("peter", "2. Simón Pedro", 0, 25, 10, 8, { speed: 3 });
      F.spawn("james", "4. Santiago", 0, 26, 10, 8, { speed: 3 });
      F.spawn("elijah", "Elías", 0, 24, 8, 2, { visible: false });
      F.spawn("moses", "Moises", 0, 26, 8, 2, { visible: false });
      Props.light("sun", 25, 8.2, { r: 110 });
      Props.lightTo("sun", 0.35, 1);
      F.cam(23.6, 9.0, 1.9);
      F.cam(23.6, 8.9, 2.0, 240);
    },
    up: F => {
      // the climb: all four come up the path
      Props.lightTo("sun", 0, 1);
      F.set("jesus", { x: 25, y: 11, dir: 8 });
      F.set("john", { x: 24, y: 13, dir: 8 });
      F.set("peter", { x: 25, y: 13, dir: 8 });
      F.set("james", { x: 26, y: 13, dir: 8 });
      F.walk("jesus", [{ wait: 10 }, 8, 8, 8, { turn: 2 }]);
      for (const n of ["john", "peter", "james"]) F.walk(n, [{ wait: 26 }, 8, 8, 8]);
      F.cam(25, 11.4, 2.0);
      F.cam(25, 10.2, 2.2, 220);
    },
    shine: F => {
      // whoever has .glow shines white (kept on every frame)
      if (!Sprite_Character.prototype.bgpGlow) {
        const update = Sprite_Character.prototype.update;
        Sprite_Character.prototype.update = function() {
          update.call(this);
          if (this._character && this._character.glow != null) this.setBlendColor(this._character.glow ? [255, 250, 225, 170] : [0, 0, 0, 0]);
        };
        Sprite_Character.prototype.bgpGlow = true;
      }
      F.set("jesus", { x: 25, y: 8, dir: 2 });
      for (const [n, x] of [["john", 24], ["peter", 25], ["james", 26]]) F.set(n, { x, y: 10, dir: 8 });
      F.walk("jesus", [{ wait: 50 }, { script: "$gameTemp.requestAnimation([this], 96)" }, { wait: 10 },
        { script: "this.glow = true; $gameScreen.startFlash([255, 255, 255, 220], 40)" }]);
      Props.lightTo("sun", 1, 40, 60);
      for (const n of ["john", "peter", "james"]) F.walk(n, [{ wait: 80 }, { balloon: 1 }]);
      F.cam(25, 8.8, 2.6);
      F.cam(25, 8.6, 2.9, 220);
    },
    appear: F => {
      F.set("elijah", { visible: true, opacity: 0 });
      F.set("moses", { visible: true, opacity: 0 });
      for (const [n, d] of [["elijah", 6], ["moses", 4]]) F.walk(n, [{ wait: 20 }, { script: "$gameTemp.requestAnimation([this], 96)" }, { wait: 6 },
        { script: "this.setOpacity(120)" }, { wait: 6 }, { script: "this.setOpacity(255)" }, { wait: 40 }, { turn: d }]);
      F.walk("jesus", [{ wait: 70 }, { turn: 4 }, { wait: 50 }, { turn: 6 }]);
      F.cam(25, 8.6, 2.3);
      F.cam(25, 8.6, 2.5, 220);
    },
    shelters: F => {
      F.walk("jesus", [{ turn: 2 }]);
      F.walk("peter", [{ wait: 20 }, { balloon: 9 }, { wait: 30 }, { jump: [0, 0] }]);
      for (let i = 0; i < 3; i++) {
        Props.thing("t" + i, "star", 24 + i, 7.2, { scale: 1.1, visible: false });
        Props.show("t" + i, true, 10, 90 + i * 10);
      }
      F.cam(25, 9.2, 2.4);
      F.cam(25, 9.2, 2.6, 220);
    },
    cloud: F => {
      for (let i = 0; i < 3; i++) Props.show("t" + i, false, 8);
      // the bright cloud and the voice
      $gameScreen.startTint([90, 90, 90, 0], 60);
      Props.blur(4, 60);
      for (const n of ["john", "peter", "james"]) F.walk(n, [{ wait: 70 }, { balloon: 1 }, { turn: 2 }]);
      F.cam(25, 9, 2.2);
      F.cam(25, 9, 2.0, 240);
    },
    only: F => {
      // and then only Jesus
      $gameScreen.startTint([0, 0, 0, 0], 30);
      Props.blur(0, 30);
      Props.lightTo("sun", 0.3, 30);
      F.set("elijah", { visible: false });
      F.set("moses", { visible: false });
      F.who("jesus").glow = false;
      for (const n of ["john", "peter", "james"]) F.walk(n, [{ wait: 40 }, { turn: 8 }]);
      F.walk("jesus", [{ wait: 80 }, 2, { balloon: 4 }]);
      F.cam(25, 9.2, 2.6);
      F.cam(25, 9.2, 2.8, 220);
    },
    end: F => {
      F.cam(25, 9.2, 2.2);
      F.cam(25, 9.2, 2.5, 240);
    },
  },
};
