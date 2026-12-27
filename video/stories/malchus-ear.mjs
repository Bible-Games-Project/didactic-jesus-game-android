// Whose ear did Peter cut off? (John 18:10, Luke 22:50-51) — the garden of Gethsemane in the game
// (Map147), where the game plays the arrest with Judas, the soldiers and Malchus (EV23-EV27).
// Checked with scripts/i18n/bible.mjs (BSB): Judas brought a band of soldiers and officers from
// the chief priests and Pharisees to the garden, with lanterns, torches and weapons (John 18:3);
// Simon Peter drew his sword and struck the servant of the high priest, cutting off his right ear;
// the servant's name was Malchus (John 18:10); Luke also tells of the right ear (22:50) and that
// Jesus answered "No more of this!" and touched the man's ear and healed him (22:51). Only John
// gives both names; only Luke tells the healing.
export default {
  id: "malchus-ear",
  title: "Someone lost an ear the night Jesus was arrested. Who? ⚔️",
  kicker: "Read the names",
  accent: "#e8c39e",
  pose: "v3",
  cta: "follow",
  music: { file: "Ancient-Mystery-2.mp3", from: 50 },
  post: {
    summary: "When they came to arrest Jesus in the garden, Simon Peter drew his sword, struck the servant of the high priest and cut off his right ear. John even tells us the servant's name: Malchus. But Jesus said: No more of this! And He touched the man's ear and healed him. Only Luke tells us about the healing.",
    citation: "John 18:10; Luke 22:50-51",
    hashtags: ["#Jesus", "#Gethsemane", "#Peter", "#Malchus", "#Bible", "#BibleFacts", "#GospelOfJohn", "#GospelOfLuke", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "The night Jesus was arrested, someone lost an ear. Who was it?", hook: "Who *lost* an *ear* that night?", hold: 0.2 },
    { say: "When they came to arrest Jesus, Simon Peter drew his sword.", shot: "draw", cut: true, ref: "John 18:10",
      sfx: [[0.4, "Move1", 25], [2.2, "Sword4", 40]] },
    { say: "He struck the servant of the high priest, and cut off his right ear!", shot: "strike", cut: true, ref: "John 18:10",
      pop: ["*Right ear*", 2.6], sfx: [[1.0, "Slash1", 45]] },
    { say: "John even tells us the servant's name: Malchus.", shot: "name", cut: true, ref: "John 18:10",
      pop: ["*Malchus*", 2.0], sfx: [[2.0, "Decision2", 40]] },
    { say: "But Jesus said: No more of this!", shot: "stop", cut: true, ref: "Luke 22:51",
      sfx: [[0.6, "Decision1", 35]] },
    { say: "And He touched the man's ear, and healed him.", shot: "heal", cut: true, ref: "Luke 22:51",
      pop: ["*Healed*", 2.2], sfx: [[1.4, "Heal3", 45], [2.2, "Saint5", 35]] },
    { say: "Only Luke tells us about the healing.", shot: "only", cut: true, ref: "Luke 22:51",
      sfx: [[1.0, "Saint2", 30]] },
    { role: "ask", say: "Why would Jesus heal someone from the crowd that came to arrest Him? Tell us below!", ask: "Why heal *him*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(147, 27, 22, { size: [540, 960], dir: 8 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      F.hideEvents([]);
      // the crowd with torches comes to Jesus at night; Peter and John beside Him
      F.spawn("judas", "Judas Iscariote", 0, 25, 19, 6, { speed: 3 });
      F.spawn("malchus", "z. Personas - Soldados", 4, 25, 20, 6, { speed: 3 });
      F.spawn("s1", "z. Personas - Soldados", 4, 24, 18, 6, { speed: 3 });
      F.spawn("s2", "z. Personas - Soldados", 4, 23, 21, 6, { speed: 3 });
      F.spawn("s3", "z. Personas - Soldados", 4, 24, 19, 6, { speed: 3 });
      F.spawn("jesus", "1. Jesús", 0, 27, 19, 4, { speed: 3 });
      F.spawn("peter", "2. Simón Pedro", 0, 28, 20, 4, { speed: 4 });
      F.spawn("john", "5. Juan", 0, 28, 18, 4, { speed: 3 });
      Props.light("torch1", 24.2, 18.4, { r: 60, color: "rgba(255,170,80,0.6)" });
      Props.light("torch2", 23.4, 20.6, { r: 60, color: "rgba(255,170,80,0.6)" });
      Props.lightTo("torch1", 0.9, 1);
      Props.lightTo("torch2", 0.9, 1);
      F.walk("john", [{ wait: 60 }, { balloon: 1 }]);
      F.cam(26, 19.5, 2.0);
      F.cam(26, 19.5, 2.15, 240);
    },
    draw: F => {
      F.walk("peter", [{ wait: 30 }, { balloon: 5 }, { wait: 40 }, 4, { jump: [0, 0] }]);
      F.walk("judas", [{ wait: 20 }, { turn: 6 }]);
      F.cam(26.6, 19.6, 2.6);
      F.cam(26.6, 19.6, 2.8, 200);
    },
    strike: F => {
      F.set("peter", { x: 27, y: 20, dir: 4 });
      F.walk("peter", [{ wait: 20 }, 4, { script: "$gameTemp.requestAnimation([BGP_Film.who('malchus')], 6)" }]);
      F.walk("malchus", [{ wait: 50 }, { script: "$gameScreen.startFlash([255, 60, 40, 120], 12)" }, { jump: [-1, 0] }, { balloon: 1 }]);
      for (const n of ["s1", "s3", "judas"]) F.walk(n, [{ wait: 70 }, { balloon: 1 }]);
      F.cam(25.6, 19.8, 2.7);
      F.cam(25.6, 19.8, 2.9, 200);
    },
    name: F => {
      F.set("peter", { x: 26, y: 20, dir: 4 });
      F.set("malchus", { x: 24, y: 20, dir: 6 });
      F.walk("malchus", [{ wait: 40 }, { balloon: 6 }, { wait: 50 }, { balloon: 6 }]);
      Props.light("spot", 24, 20, { r: 50 });
      Props.lightTo("spot", 0.7, 30, 30);
      F.cam(24.4, 19.9, 3.4);
      F.cam(24.4, 19.9, 3.7, 200);
    },
    stop: F => {
      Props.lightTo("spot", 0, 20);
      F.walk("jesus", [{ wait: 10 }, { turn: 2 }, { balloon: 1 }]);
      F.walk("peter", [{ wait: 40 }, { turn: 8 }, { balloon: 6 }, { wait: 20 }, 6, { turn: 4 }]);
      F.cam(26.4, 19.6, 2.6);
      F.cam(26.4, 19.6, 2.8, 200);
    },
    heal: F => {
      F.set("peter", { x: 27, y: 20, dir: 4 });
      F.set("jesus", { x: 26, y: 19, dir: 4 });
      F.walk("jesus", [{ wait: 10 }, 1, { turn: 4 }, { wait: 20 },
        { script: "$gameTemp.requestAnimation([BGP_Film.who('malchus')], 41)" }]);
      F.walk("malchus", [{ wait: 110 }, { script: "$gameScreen.startFlash([255, 255, 220, 120], 20)" }, { wait: 20 }, { balloon: 1 }]);
      Props.light("glow", 24.5, 20, { r: 70 });
      Props.lightTo("glow", 0.8, 30, 80);
      F.cam(24.9, 19.9, 3.0);
      F.cam(24.9, 19.9, 3.3, 200);
    },
    only: F => {
      F.set("jesus", { x: 25, y: 20, dir: 4 });
      Props.lightTo("glow", 0.3, 40);
      [["s1", 30], ["s2", 45], ["s3", 38], ["judas", 55]].forEach(([n, w]) => F.walk(n, [{ wait: w }, { balloon: 8 }]));
      F.walk("peter", [{ wait: 60 }, { balloon: 1 }]);
      F.cam(25.8, 19.6, 2.3);
      F.cam(25.8, 19.6, 2.1, 220);
    },
    end: F => {
      F.cam(25.6, 19.6, 2.2);
      F.cam(25.6, 19.6, 2.4, 240);
    },
  },
};
