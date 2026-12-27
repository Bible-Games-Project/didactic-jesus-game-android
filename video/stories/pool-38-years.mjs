// How long had the man at the pool been waiting? (John 5:2-9) — the pool of Bethesda in the game
// (Map068, "Piscina Betzatá"), with its sick people around the water and the man lying by his mat.
// Checked with scripts/i18n/bible.mjs (BSB): in Jerusalem near the Sheep Gate there is a pool with
// five covered colonnades, in Hebrew called Bethesda (5:2); on these walkways lay a great number of
// the sick, the blind, the lame and the paralyzed (5:3); one man there had been an invalid for
// thirty-eight years (5:5); Jesus asked him "Do you want to get well?" (5:6); "Sir, I have no one to
// help me into the pool" (5:7); "Get up, pick up your mat, and walk" (5:8); immediately the man was
// made well, picked up his mat and began to walk; it was the Sabbath (5:9).
export default {
  id: "pool-38-years",
  title: "How long did this man wait by the pool? ⏳",
  kicker: "Count the years",
  accent: "#2fe0c8",
  pose: "v1",
  cta: "play",
  music: { file: "Secrets2.mp3", from: 40 },
  post: {
    summary: "In Jerusalem, near the Sheep Gate, was a pool called Bethesda, with five covered colonnades. Many sick people lay there: the blind, the lame and the paralyzed. One man had been an invalid for thirty-eight years. Jesus asked him: Do you want to get well? He said he had no one to help him into the pool. Jesus told him: Get up, pick up your mat, and walk. And at once he did.",
    citation: "John 5:2-9",
    hashtags: ["#Jesus", "#Bethesda", "#Healing", "#Miracle", "#Bible", "#BibleFacts", "#GospelOfJohn", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "One man had been waiting by this pool for years. How many?", hook: "How long did he *wait* by the *pool*?", hold: 0.2 },
    { say: "In Jerusalem, near the Sheep Gate, was a pool called Bethesda.", shot: "pool", cut: true, ref: "John 5:2",
      sfx: [[0.8, "Water1", 30]] },
    { say: "Many sick people lay there: the blind, the lame, the paralyzed.", shot: "sick", cut: true, ref: "John 5:3",
      sfx: [[1.4, "Move1", 20]] },
    { say: "One man there had been an invalid for thirty-eight years!", shot: "man", cut: true, ref: "John 5:5",
      pop: ["*38 years*", 2.0], sfx: [[2.0, "Decision2", 40]] },
    { say: "Jesus asked him: Do you want to get well?", shot: "ask", cut: true, ref: "John 5:6",
      sfx: [[0.6, "Move1", 25]] },
    { say: "Sir, I have no one to help me into the pool.", shot: "noone", cut: true, ref: "John 5:7",
      pop: ["*No one*", 1.0], sfx: [[1.0, "Water1", 25]] },
    { say: "Get up, pick up your mat, and walk! And at once, he did.", shot: "walk", cut: true, ref: "John 5:8-9",
      sfx: [[1.6, "Saint5", 40], [2.4, "Jump1", 35]] },
    { role: "ask", say: "Thirty-eight years of waiting. What would you say to Jesus first? Tell us below!", ask: "What would *you* say?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(68, 11, 22, { size: [540, 960], dir: 8, switches: { 153: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      F.set(11, { visible: false });
      // the man lying by his mat below the pool; Jesus not yet
      F.spawn("man", "Damage1", 6, 13, 18, 2, { speed: 3 });
      // lying on the ground (the "collapsed" frame of his hurt picture)
      F.who("man")._originalPattern = 2;
      F.set("man", { pattern: 2 });
      F.spawn("jesus", "1. Jesús", 0, 11, 23, 8, { speed: 3, visible: false });
      F.cam(10.9, 17.4, 1.8);
      F.cam(10.9, 17.4, 1.9, 240);
    },
    pool: F => {
      F.cam(11.5, 12, 1.05);
      F.cam(11.5, 12.2, 1.2, 240);
    },
    sick: F => {
      // the sick lying along the walkway by the water
      const spots = { 5: [5, 17], 9: [7, 18], 7: [9, 17], 6: [16, 17], 8: [18, 18] };
      for (const id of [5, 6, 7, 8, 9]) {
        const e = $gameMap.event(id);
        e.locate(spots[id][0], spots[id][1]);
        e.setDirection(2);
        e._originalPattern = id % 2 ? 2 : 1;
        e.setPattern(e._originalPattern);
        F.walk(id, [{ wait: 10 + id * 10 }, { balloon: id % 2 ? 6 : 8 }]);
      }
      F.cam(7, 17.2, 2.2);
      F.cam(11.5, 17.4, 2.2, 230);
    },
    man: F => {
      F.walk("man", [{ wait: 40 }, { balloon: 8 }]);
      F.cam(13.3, 17.8, 3.0);
      F.cam(13.3, 17.8, 3.3, 220);
    },
    ask: F => {
      F.set("jesus", { x: 11, y: 22, dir: 8, visible: true });
      F.walk("jesus", [{ wait: 6 }, 8, 8, 8, 6, { turn: 6 }, { wait: 20 }, { balloon: 2 }]);
      F.cam(12.5, 18.8, 2.4);
      F.cam(12.8, 18.5, 2.6, 200);
    },
    noone: F => {
      F.set("jesus", { x: 12, y: 19, dir: 6 });
      F.walk("man", [{ wait: 20 }, { balloon: 6 }]);
      F.cam(12.8, 18.4, 3.0);
      F.cam(12.8, 18.4, 3.2, 220);
    },
    walk: F => {
      F.set("jesus", { x: 12, y: 19, dir: 6 });
      F.walk("man", [{ wait: 70 }, { script: "$gameTemp.requestAnimation([this], 46); this.setImage('Evil', 0); this._originalPattern = 1; this.setPattern(1); this.setDirection(2)" },
        { wait: 20 }, { jump: [0, 0] }, { wait: 10 }, 6, 2, 4, { turn: 4 }, { balloon: 4 }]);
      F.cam(12.8, 18.6, 2.6);
      F.cam(12.8, 18.6, 2.9, 220);
    },
    end: F => {
      F.cam(12.6, 18, 2.0);
      F.cam(12.6, 18, 2.3, 240);
    },
  },
};
