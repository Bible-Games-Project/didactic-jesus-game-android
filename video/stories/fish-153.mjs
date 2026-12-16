// The 153 fish (John 21:1-14) — the shore of Capernaum in the game (Map043: the boats, Peter
// and John of the game's own scene by the lake, switch 1036 only in the recording).
// Checked with scripts/i18n/bible.mjs (BSB): they caught nothing that night (21:3); early in
// the morning Jesus stood on the shore (21:4); "Cast the net on the right side of the boat"; they
// could not haul it in because of the great number of fish (21:6); about a hundred yards from
// land (21:8); full of large fish, 153, and the net was not torn (21:11); the third time He
// appeared to the disciples after He was raised (21:14).
// (The game sets this scene at its Capernaum shore; John says the Sea of Tiberias, the same
// lake: the video names no place.)
export default {
  id: "fish-153",
  title: "How many fish were in the net? The Bible gives the exact number 🐟",
  kicker: "Count them",
  accent: "#9ecbff",
  pose: "v1",
  cta: "donate",
  music: { file: "Ancient-Mystery.mp3", from: 40 },
  post: {
    summary: "After Jesus rose, the disciples fished all night and caught nothing. Early in the morning Jesus stood on the shore and told them to cast the net on the right side of the boat. The net was so full they could not haul it in. It was full of large fish, 153, and even with so many, the net was not torn.",
    citation: "John 21:1-14",
    hashtags: ["#Jesus", "#Bible", "#Miracle", "#GospelOfJohn", "#BibleFacts", "#Faith", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "How many fish were in the net that morning?", hook: "How many *fish* were in the net that morning?", hold: 0.2 },
    { say: "After Jesus rose, the disciples fished all night and caught nothing.", shot: "nothing", cut: true, ref: "John 21:3",
      sfx: [[0.6, "Water1", 30], [2.6, "Decision2", 25]] },
    { say: "At dawn, Jesus called from the shore: cast the net on the right side!", shot: "right", cut: true, ref: "John 21:6",
      sfx: [[2.2, "Water2", 40]] },
    { say: "And the net was so full, they couldn't haul it in!", shot: "full", cut: true, ref: "John 21:6",
      sfx: [[0.3, "Water5", 40], [0.7, "Jump1", 35], [1.1, "Jump1", 35, 110], [1.5, "Jump1", 35, 120], [1.9, "Jump1", 35, 105]] },
    { say: "They counted them: one hundred fifty-three large fish!", shot: "count", cut: true, ref: "John 21:11",
      pop: ["*153*", 0.9], sfx: [[0.9, "Item3", 45], [1.0, "Applause1", 25]] },
    { say: "And even with so many, the net was not torn.", shot: "torn", cut: true, ref: "John 21:11",
      sfx: [[1.4, "Saint5", 35]] },
    { role: "ask", say: "Why do you think they counted every fish? Tell us below!", ask: "Why count *every* *fish*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  prepare: F => {
    F.newGame(43, 21, 52, { size: [540, 960], dir: 2, switches: { 1036: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      // dawn on the lake: Jesus on the shore, the boats out on the water
      F.set("player", { image: ["1. Jesús", 0], x: 21, y: 52, dir: 2, visible: true, through: true });
      F.set(282, { visible: false });
      // sea behind the map, so no black shows past its bottom edge
      $gameMap.changeParallax("Ocean", true, true, 0, 0);
      // the two boats a little nearer the shore, Peter and John in them
      F.set(280, { x: 22, y: 54 });
      F.set(284, { x: 20, y: 54 });
      F.set(281, { x: 22, y: 54, dir: 8, through: true });
      F.set(283, { x: 20, y: 54, dir: 8, through: true });
      // fish under the water, to the right of the boat (shown later)
      const spots = [[23, 54], [24, 55], [23, 56], [24, 54], [25, 55], [23, 55], [24, 56], [25, 54]];
      spots.forEach(([x, y], i) => F.spawn("f" + i, "z. Animales - pez", 0, x, y, i % 2 ? 4 : 6, { step: true }));
      // the cover: the full net (how many? the answer comes later)
      Props.thing("net", "net", 24, 55, { scale: 1.6 });
      for (let i = 0; i < 8; i++) F.walk("f" + i, [{ wait: 8 + i * 9 }, { jump: [0, 0] }]);
      $gameScreen.startTint([-20, -10, 20, 0], 1);
      F.cam(22.6, 54.9, 2.4);
      F.cam(22.6, 54.9, 2.7, 200);
      F.walk(281, [{ wait: 30 }, { balloon: 2 }]);
    },
    nothing: F => {
      // an empty night on the water
      Props.show("net", false, 1);
      for (let i = 0; i < 8; i++) F.set("f" + i, { visible: false });
      F.cam(21, 54.0, 3.4);
      F.cam(21, 54.2, 3.7, 200);
      $gameScreen.startTint([-80, -70, -10, 40], 1);
      F.set(281, { dir: 2 });
      F.set(283, { dir: 2 });
      F.walk(281, [{ wait: 40 }, { turn: 6 }, { balloon: 8 }]);
      F.walk(283, [{ wait: 60 }, { turn: 4 }, { balloon: 6 }]);
    },
    right: F => {
      // dawn: He calls out, and they throw the net to the right
      $gameScreen.startTint([-20, -10, 20, 0], 1);
      $gameScreen.startTint([0, 0, 0, 0], 120);
      F.set(281, { dir: 8 });
      F.set(283, { dir: 8 });
      F.cam(21.5, 53.2, 2.6);
      F.cam(22.4, 53.8, 2.6, 200);
      F.walk("player", [{ wait: 10 }, { balloon: 1 }]);
      F.walk(281, [{ wait: 120 }, { turn: 6 }]);
      Props.show("net", true, 24, 140);
    },
    full: F => {
      // fish everywhere in the net
      F.cam(23.4, 54.5, 3.4);
      F.cam(23.4, 54.5, 3.7, 200);
      for (let i = 0; i < 8; i++) {
        F.set("f" + i, { visible: true });
        F.walk("f" + i, [{ wait: 10 + i * 12 }, { jump: [0, 0] }, { wait: 20 }, { jump: [0, 0] }]);
      }
      F.walk(281, [{ wait: 10 }, { turn: 6 }, { balloon: 1 }]);
      F.walk(283, [{ wait: 40 }, { balloon: 1 }]);
    },
    count: F => {
      // they count them on the shore
      F.cam(23, 53.8, 2.4);
      F.cam(23, 53.8, 2.8, 200);
      for (let i = 0; i < 8; i++) F.walk("f" + i, [{ wait: 50 + i * 6 }, { jump: [0, 0] }]);
      $gameScreen.startFlash([255, 255, 255, 90], 20);
      F.walk("player", [{ wait: 50 }, { balloon: 4 }]);
    },
    torn: F => {
      // the net holds
      F.cam(24, 54.6, 4.2);
      F.cam(24, 54.6, 4.6, 200);
      Props.light("hold", 24, 55, { r: 70, color: "rgba(255,240,190,0.7)" });
      Props.lightTo("hold", 0, 1);
      Props.lightTo("hold", 1, 30, 50);
    },
    end: F => {
      Props.lightTo("hold", 0.4, 30);
      F.cam(22.6, 54.6, 2.4);
      F.cam(22.6, 54.8, 2.8, 240);
      F.walk("player", [{ wait: 20 }, { balloon: 4 }]);
    },
  },
};
